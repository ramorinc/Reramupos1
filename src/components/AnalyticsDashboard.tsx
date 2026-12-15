'use client';

import React, { useMemo, useState } from 'react';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  ShoppingCart,
  Receipt,
  PieChart as PieIcon,
  Award,
  Plus,
  Trash2,
  Calendar,
  Download,
  Wallet,
} from 'lucide-react';
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  buildDailyTrend,
  buildHourlyTrend,
  computeCategoryBreakdown,
  computePnlSummary,
  computeTopSellingProducts,
} from '@/lib/analytics';
import { formatCompactIDR, formatDateShort, formatIDR, toLocalDateKey } from '@/lib/format';
import { ExpenseCategory, PosClientState } from '@/lib/types';

interface AnalyticsDashboardProps {
  state: PosClientState;
  onAddExpense: (payload: {
    title: string;
    category: ExpenseCategory;
    amount: number;
    paidFromDrawer: boolean;
    expenseDate: string;
    notes?: string;
  }) => Promise<void>;
  onDeleteExpense: (id: string) => Promise<void>;
}

type RangePreset = '7d' | '30d' | 'custom';
type PnlScope = 'today' | 'range';
type ChartGranularity = 'daily' | 'hourly';

const PIE_COLORS = ['#601923', '#89895D', '#D49A5A', '#1F7A54'];

const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Es Batu & Kemasan',
  'Bahan Baku Darurat',
  'Utilitas (Listrik/Air/Gas)',
  'Gaji Harian',
  'Operasional Lainnya',
];

function getOffsetDateKey(daysOffset: number): string {
  const now = new Date();
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + daysOffset);
  return toLocalDateKey(d);
}

export function AnalyticsDashboard({
  state,
  onAddExpense,
  onDeleteExpense,
}: AnalyticsDashboardProps) {
  const todayKey = useMemo(() => getOffsetDateKey(0), []);
  const yesterdayKey = useMemo(() => getOffsetDateKey(-1), []);

  const [rangePreset, setRangePreset] = useState<RangePreset>('7d');
  const [customStart, setCustomStart] = useState<string>(getOffsetDateKey(-6));
  const [customEnd, setCustomEnd] = useState<string>(todayKey);
  const [pnlScope, setPnlScope] = useState<PnlScope>('range');
  const [chartGranularity, setChartGranularity] = useState<ChartGranularity>('daily');
  const [hourlyDate, setHourlyDate] = useState<string>(todayKey);

  // Expense Form Modal
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [expTitle, setExpTitle] = useState('');
  const [expCategory, setExpCategory] = useState<ExpenseCategory>('Es Batu & Kemasan');
  const [expAmount, setExpAmount] = useState('');
  const [expDate, setExpDate] = useState(todayKey);
  const [expDrawer, setExpDrawer] = useState(true);
  const [expNotes, setExpNotes] = useState('');
  const [savingExp, setSavingExp] = useState(false);

  const { startDate, endDate } = useMemo(() => {
    if (rangePreset === '7d') {
      return { startDate: getOffsetDateKey(-6), endDate: todayKey };
    }
    if (rangePreset === '30d') {
      return { startDate: getOffsetDateKey(-29), endDate: todayKey };
    }
    return {
      startDate: customStart <= customEnd ? customStart : customEnd,
      endDate: customEnd >= customStart ? customEnd : customStart,
    };
  }, [rangePreset, customStart, customEnd, todayKey]);

  // Today vs Yesterday KPIs
  const todayPnl = useMemo(() => {
    const txs = state.transactions.filter((t) => toLocalDateKey(t.createdAt) === todayKey);
    const exps = state.expenses.filter((e) => e.expenseDate === todayKey);
    return computePnlSummary(txs, exps);
  }, [state.transactions, state.expenses, todayKey]);

  const yesterdayPnl = useMemo(() => {
    const txs = state.transactions.filter((t) => toLocalDateKey(t.createdAt) === yesterdayKey);
    const exps = state.expenses.filter((e) => e.expenseDate === yesterdayKey);
    return computePnlSummary(txs, exps);
  }, [state.transactions, state.expenses, yesterdayKey]);

  // Range filtered data
  const rangeTransactions = useMemo(
    () =>
      state.transactions.filter((t) => {
        const k = toLocalDateKey(t.createdAt);
        return k >= startDate && k <= endDate;
      }),
    [state.transactions, startDate, endDate]
  );

  const rangeExpenses = useMemo(
    () =>
      state.expenses.filter(
        (e) => e.expenseDate >= startDate && e.expenseDate <= endDate
      ),
    [state.expenses, startDate, endDate]
  );

  const rangePnl = useMemo(
    () => computePnlSummary(rangeTransactions, rangeExpenses),
    [rangeTransactions, rangeExpenses]
  );

  const activePnl = pnlScope === 'today' ? todayPnl : rangePnl;
  const activeExpenses =
    pnlScope === 'today'
      ? state.expenses.filter((e) => e.expenseDate === todayKey)
      : rangeExpenses;

  const dailyTrend = useMemo(
    () => buildDailyTrend(state, startDate, endDate),
    [state, startDate, endDate]
  );

  const hourlyTrend = useMemo(
    () => buildHourlyTrend(state, hourlyDate),
    [state, hourlyDate]
  );

  const activeChartData = chartGranularity === 'hourly' ? hourlyTrend : dailyTrend;
  const peakHourPoint = useMemo(() => {
    if (hourlyTrend.length === 0) return null;
    return hourlyTrend.reduce((best, cur) =>
      cur.grossRevenue > best.grossRevenue ? cur : best
    );
  }, [hourlyTrend]);

  const categorySlices = useMemo(
    () => computeCategoryBreakdown(rangeTransactions),
    [rangeTransactions]
  );

  const topProducts = useMemo(
    () => computeTopSellingProducts(rangeTransactions, 5),
    [rangeTransactions]
  );

  const pctDelta = (curr: number, prev: number) => {
    if (prev === 0) return curr > 0 ? 100 : 0;
    return ((curr - prev) / Math.abs(prev)) * 100;
  };

  const omsetDelta = pctDelta(todayPnl.netSales, yesterdayPnl.netSales);
  const profitDelta = pctDelta(todayPnl.netProfit, yesterdayPnl.netProfit);
  const txDelta = pctDelta(todayPnl.completedTxCount, yesterdayPnl.completedTxCount);
  const aovDelta = pctDelta(todayPnl.avgOrderValue, yesterdayPnl.avgOrderValue);

  const handleSaveExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(expAmount);
    if (!expTitle.trim() || !numeric || numeric <= 0) return;
    setSavingExp(true);
    try {
      await onAddExpense({
        title: expTitle.trim(),
        category: expCategory,
        amount: numeric,
        paidFromDrawer: expDrawer,
        expenseDate: expDate,
        notes: expNotes.trim() || undefined,
      });
      setExpTitle('');
      setExpAmount('');
      setExpNotes('');
      setShowExpenseModal(false);
    } finally {
      setSavingExp(false);
    }
  };

  const handleExportCsv = () => {
    const header = [
      'Tanggal',
      'Transaksi',
      'Omset Kotor',
      'Diskon & Refund',
      'Pendapatan Bersih',
      'Total HPP',
      'Laba Kotor',
      'Pengeluaran Operasional',
      'Laba Bersih',
    ];
    const rows = dailyTrend.map((d) => [
      d.dateKey,
      d.txCount,
      d.grossRevenue,
      d.discountsAndRefunds,
      d.netRevenue,
      d.totalHpp,
      d.grossProfit,
      d.expenses,
      d.netProfit,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `laporan-laba-rugi-${startDate}-sd-${endDate}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 pb-20 lg:pb-8">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-2xl border border-[#E5DBBF] p-4 shadow-xs">
        <div>
          <h2 className="text-lg font-extrabold text-[#3D190B]">
            Dashboard Analitik & Laba Rugi
          </h2>
          <p className="text-xs text-[#6B5344]">
            Pantau omset kotor, HPP resep, pengeluaran operasional, dan laba bersih secara real-time.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-xl bg-[#EFEBDA] border border-[#E5DBBF] p-1">
            {(
              [
                { id: '7d', label: '7 Hari' },
                { id: '30d', label: '30 Hari' },
                { id: 'custom', label: 'Tanggal Khusus' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setRangePreset(opt.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  rangePreset === opt.id
                    ? 'bg-[#601923] text-white shadow-xs'
                    : 'text-[#6B5344] hover:text-[#3D190B]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {rangePreset === 'custom' && (
            <div className="flex items-center gap-1.5 bg-[#EFEBDA] border border-[#E5DBBF] rounded-xl px-2.5 py-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#89895D]" />
              <input
                type="date"
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
                className="text-xs font-semibold bg-transparent text-[#3D190B] focus:outline-none"
              />
              <span className="text-xs text-[#89895D]">s/d</span>
              <input
                type="date"
                value={customEnd}
                onChange={(e) => setCustomEnd(e.target.value)}
                className="text-xs font-semibold bg-transparent text-[#3D190B] focus:outline-none"
              />
            </div>
          )}

          <button
            type="button"
            onClick={() => setShowExpenseModal(true)}
            className="px-3.5 py-2 rounded-xl bg-[#89895D] hover:bg-[#824F24] text-white text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Catat Pengeluaran
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            className="px-3 py-2 rounded-xl border border-[#E5DBBF] bg-white hover:bg-[#EFEBDA] text-[#601923] text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      {/* 4 KPI Cards (Today) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <KpiCard
          title="Total Omset Hari Ini"
          value={formatIDR(todayPnl.netSales)}
          subtitle={`Penjualan Kotor ${formatIDR(todayPnl.grossSales)}`}
          delta={omsetDelta}
          icon={<DollarSign className="w-5 h-5" />}
          accent="espresso"
        />
        <KpiCard
          title="Total Laba Bersih Hari Ini"
          value={formatIDR(todayPnl.netProfit)}
          subtitle={`Margin Bersih ${todayPnl.netMarginPct.toFixed(1)}% · HPP ${formatCompactIDR(todayPnl.totalCogs)}`}
          delta={profitDelta}
          icon={<Wallet className="w-5 h-5" />}
          accent="emerald"
        />
        <KpiCard
          title="Jumlah Transaksi Hari Ini"
          value={`${todayPnl.completedTxCount} Order`}
          subtitle={
            todayPnl.refundedTxCount > 0
              ? `${todayPnl.refundedTxCount} transaksi di-refund`
              : 'Semua transaksi sukses'
          }
          delta={txDelta}
          icon={<ShoppingCart className="w-5 h-5" />}
          accent="caramel"
        />
        <KpiCard
          title="Rata-rata Transaksi (AOV)"
          value={formatIDR(todayPnl.avgOrderValue)}
          subtitle="Rata-rata nilai per order"
          delta={aovDelta}
          icon={<Receipt className="w-5 h-5" />}
          accent="latte"
        />
      </div>

      {/* Main Chart: Omset Kotor vs Total HPP vs Laba Bersih */}
      <div className="bg-white rounded-2xl border border-[#E5DBBF] p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-base font-extrabold text-[#3D190B]">
              {chartGranularity === 'hourly'
                ? 'Grafik Omset, HPP & Laba Per Jam'
                : 'Grafik Tren Omset, HPP & Laba Bersih Harian'}
            </h3>
            <p className="text-xs text-[#6B5344]">
              {chartGranularity === 'hourly'
                ? `Tanggal ${formatDateShort(hourlyDate)}${
                    peakHourPoint && peakHourPoint.grossRevenue > 0
                      ? ` · Jam tersibuk: ${peakHourPoint.label} (${formatIDR(peakHourPoint.grossRevenue)})`
                      : ' · Belum ada transaksi pada tanggal ini'
                  }`
                : `Periode ${formatDateShort(startDate)} – ${formatDateShort(endDate)} (${dailyTrend.length} hari)`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl bg-[#EFEBDA] border border-[#E5DBBF] p-0.5">
              {(
                [
                  { id: 'daily', label: 'Harian' },
                  { id: 'hourly', label: 'Per Jam' },
                ] as const
              ).map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setChartGranularity(g.id)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                    chartGranularity === g.id
                      ? 'bg-[#601923] text-white shadow-xs'
                      : 'text-[#6B5344] hover:text-[#3D190B]'
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>

            {chartGranularity === 'hourly' && (
              <input
                type="date"
                value={hourlyDate}
                onChange={(e) => setHourlyDate(e.target.value)}
                className="rounded-xl border border-[#E5DBBF] bg-[#EFEBDA] px-2.5 py-1 text-xs font-bold text-[#3D190B] focus:outline-none"
              />
            )}
          </div>

          <div className="flex items-center gap-4 text-xs font-semibold text-[#543A2C]">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-[#8B5A2B]" />
              Omset Kotor
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-[#DFB484]" />
              Total HPP (COGS)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-0.5 bg-[#1F7A54]" />
              Laba Bersih
            </span>
          </div>
        </div>

        <div className="h-[320px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={activeChartData} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EFE6DC" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: '#6B5344' }}
                axisLine={{ stroke: '#E5DBBF' }}
                tickLine={false}
              />
              <YAxis
                tickFormatter={(v) => formatCompactIDR(Number(v))}
                tick={{ fontSize: 11, fill: '#6B5344' }}
                axisLine={false}
                tickLine={false}
                width={66}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#FFFFFF',
                  borderColor: '#E5DBBF',
                  borderRadius: '14px',
                  boxShadow: '0 10px 25px -5px rgba(44,26,18,0.12)',
                  fontSize: '12px',
                }}
                formatter={(value, name) => [
                  formatIDR(Number(value ?? 0)),
                  String(name),
                ]}
              />
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
              <Bar
                dataKey="grossRevenue"
                name="Omset Kotor"
                fill="#8B5A2B"
                radius={[6, 6, 0, 0]}
                maxBarSize={32}
              />
              <Bar
                dataKey="totalHpp"
                name="Total HPP (COGS)"
                fill="#DFB484"
                radius={[6, 6, 0, 0]}
                maxBarSize={32}
              />
              <Line
                type="monotone"
                dataKey="netProfit"
                name="Laba Bersih"
                stroke="#1F7A54"
                strokeWidth={3}
                dot={{ r: 3.5, fill: '#1F7A54', strokeWidth: 2, stroke: '#FFFFFF' }}
                activeDot={{ r: 5 }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Profit & Loss Statement + Product Analytics */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Left 7 cols: Profit & Loss Statement */}
        <div className="xl:col-span-7 bg-white rounded-2xl border border-[#E5DBBF] overflow-hidden shadow-xs flex flex-col">
          <div className="px-5 py-4 bg-[#EFEBDA] border-b border-[#E5DBBF] flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-extrabold text-[#3D190B]">
                Laporan Laba Rugi (Profit & Loss Statement)
              </h3>
              <p className="text-xs text-[#6B5344]">
                Otomatis menghitung margin kotor & bersih setelah HPP & beban operasional.
              </p>
            </div>
            <div className="flex rounded-xl bg-white border border-[#E5DBBF] p-0.5 text-xs font-bold">
              <button
                type="button"
                onClick={() => setPnlScope('today')}
                className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                  pnlScope === 'today'
                    ? 'bg-[#601923] text-white'
                    : 'text-[#6B5344] hover:text-[#3D190B]'
                }`}
              >
                Hari Ini
              </button>
              <button
                type="button"
                onClick={() => setPnlScope('range')}
                className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                  pnlScope === 'range'
                    ? 'bg-[#601923] text-white'
                    : 'text-[#6B5344] hover:text-[#3D190B]'
                }`}
              >
                Periode Terpilih
              </button>
            </div>
          </div>

          <div className="p-5 space-y-1 text-sm">
            <PnlRow
              label="Pendapatan Kotor (Penjualan Menu)"
              value={activePnl.grossSales}
              bold
            />
            <PnlRow
              label={`Potongan Diskon (${formatIDR(activePnl.discountsTotal)}) & Refund (${formatIDR(activePnl.refundsTotal)})`}
              value={-activePnl.discountsAndRefunds}
              muted
              negativeHighlight
            />
            <PnlRow
              label="Pendapatan Bersih (Net Sales)"
              value={activePnl.netSales}
              bold
              dividerTop
            />
            <PnlRow
              label="Beban Pokok Penjualan (Total HPP Produk Terjual)"
              value={-activePnl.totalCogs}
              muted
              negativeHighlight
            />
            <PnlRow
              label={`Laba Kotor (Gross Profit · Margin ${activePnl.grossMarginPct.toFixed(1)}%)`}
              value={activePnl.grossProfit}
              bold
              highlight="amber"
              dividerTop
            />
            <PnlRow
              label={`Pengeluaran Operasional (${activeExpenses.length} catatan biaya)`}
              value={-activePnl.operationalExpenses}
              muted
              negativeHighlight
            />
            <div
              className={`mt-3 rounded-xl px-4 py-3.5 flex items-center justify-between border ${
                activePnl.netProfit >= 0
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                  : 'bg-rose-50 border-rose-200 text-rose-950'
              }`}
            >
              <div>
                <p className="text-xs font-bold uppercase tracking-wider opacity-80">
                  Laba Bersih (Net Profit)
                </p>
                <p className="text-xs opacity-75">
                  Net Margin {activePnl.netMarginPct.toFixed(1)}% · Tanpa PB1
                </p>
              </div>
              <span className="text-xl font-mono font-extrabold">
                {formatIDR(activePnl.netProfit)}
              </span>
            </div>
          </div>

          {/* Recent Operational Expenses List */}
          <div className="px-5 pb-5 pt-2 border-t border-[#E5DBBF]/70">
            <div className="flex items-center justify-between mb-2.5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#6B5344]">
                Rincian Pengeluaran Operasional ({activeExpenses.length})
              </h4>
              <button
                type="button"
                onClick={() => setShowExpenseModal(true)}
                className="text-xs font-bold text-[#89895D] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Input Biaya
              </button>
            </div>
            <div className="max-h-52 overflow-y-auto space-y-1.5 pr-1">
              {activeExpenses.length === 0 ? (
                <p className="text-xs text-[#89895D] py-3 text-center">
                  Belum ada catatan pengeluaran pada periode ini.
                </p>
              ) : (
                activeExpenses.map((exp) => (
                  <div
                    key={exp.id}
                    className="flex items-center justify-between gap-2 rounded-xl bg-[#EFEBDA] border border-[#E5DBBF] px-3 py-2 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-bold text-[#3D190B] truncate">{exp.title}</p>
                      <p className="text-[11px] text-[#6B5344]">
                        {exp.expenseDate} · {exp.category}
                        {exp.paidFromDrawer ? ' · Dari Laci Kasir' : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-mono font-bold text-rose-700">
                        -{formatIDR(exp.amount)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onDeleteExpense(exp.id)}
                        className="p-1 rounded-lg text-[#89895D] hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                        title="Hapus pengeluaran"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right 5 cols: Category Pie + Top 5 Best Sellers */}
        <div className="xl:col-span-5 space-y-5">
          {/* Category Pie Chart */}
          <div className="bg-white rounded-2xl border border-[#E5DBBF] p-5 shadow-xs">
            <div className="flex items-center gap-2 mb-3">
              <PieIcon className="w-4 h-4 text-[#89895D]" />
              <h3 className="text-base font-extrabold text-[#3D190B]">
                Kontribusi Penjualan per Kategori
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 items-center gap-2">
              <div className="h-[190px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categorySlices}
                      dataKey="revenue"
                      nameKey="category"
                      innerRadius={48}
                      outerRadius={76}
                      paddingAngle={3}
                    >
                      {categorySlices.map((entry, idx) => (
                        <Cell
                          key={entry.category}
                          fill={PIE_COLORS[idx % PIE_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(val) => formatIDR(Number(val ?? 0))}
                      contentStyle={{
                        borderRadius: '12px',
                        borderColor: '#E5DBBF',
                        fontSize: '12px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-2.5">
                {categorySlices.map((slice, idx) => (
                  <div key={slice.category} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-3 h-3 rounded-full shrink-0"
                        style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                      />
                      <div>
                        <p className="font-bold text-[#3D190B]">{slice.category}</p>
                        <p className="text-[10px] text-[#6B5344]">{slice.qty} item terjual</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-mono font-bold text-[#3D190B]">
                        {slice.percentage.toFixed(1)}%
                      </p>
                      <p className="font-mono text-[10px] text-[#6B5344]">
                        {formatCompactIDR(slice.revenue)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Top 5 Selling Products */}
          <div className="bg-white rounded-2xl border border-[#E5DBBF] p-5 shadow-xs">
            <div className="flex items-center gap-2 mb-3">
              <Award className="w-4 h-4 text-[#89895D]" />
              <h3 className="text-base font-extrabold text-[#3D190B]">
                5 Menu Terlaris (Top Selling)
              </h3>
            </div>

            <div className="space-y-2.5">
              {topProducts.length === 0 ? (
                <p className="text-xs text-[#89895D] py-4 text-center">
                  Belum ada penjualan pada periode ini.
                </p>
              ) : (
                topProducts.map((item, idx) => (
                  <div
                    key={item.productName}
                    className="flex items-center justify-between gap-3 rounded-xl bg-[#EFEBDA] border border-[#E5DBBF] px-3.5 py-2.5"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-extrabold shrink-0 ${
                          idx === 0
                            ? 'bg-[#601923] text-white'
                            : idx === 1
                              ? 'bg-[#89895D] text-white'
                              : 'bg-[#E5DBBF] text-[#601923]'
                        }`}
                      >
                        #{idx + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#3D190B] truncate">
                          {item.productName}
                        </p>
                        <p className="text-[11px] text-[#6B5344]">
                          {item.qtySold} terjual · Laba Kotor {formatCompactIDR(item.grossProfit)}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-mono font-extrabold text-[#601923] shrink-0">
                      {formatIDR(item.revenue)}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Expense Modal */}
      {showExpenseModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#3D190B]/50 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl bg-white border border-[#E5DBBF] shadow-2xl overflow-hidden">
            <div className="px-6 py-4 bg-[#EFEBDA] border-b border-[#E5DBBF] flex items-center justify-between">
              <h3 className="text-base font-bold text-[#3D190B]">
                Catat Pengeluaran Operasional
              </h3>
              <button
                type="button"
                onClick={() => setShowExpenseModal(false)}
                className="text-xs font-bold text-[#6B5344] hover:text-[#3D190B]"
              >
                Tutup
              </button>
            </div>
            <form onSubmit={handleSaveExpense} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#6B5344] mb-1">
                  Nama Pengeluaran
                </label>
                <input
                  type="text"
                  required
                  value={expTitle}
                  onChange={(e) => setExpTitle(e.target.value)}
                  placeholder="Contoh: Beli Es Batu Kristal 3 Karung"
                  className="w-full rounded-xl border border-[#E5DBBF] bg-[#EFEBDA] px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#89895D]/30"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#6B5344] mb-1">
                    Kategori
                  </label>
                  <select
                    value={expCategory}
                    onChange={(e) => setExpCategory(e.target.value as ExpenseCategory)}
                    className="w-full rounded-xl border border-[#E5DBBF] bg-[#EFEBDA] px-3 py-2.5 text-xs font-semibold"
                  >
                    {EXPENSE_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#6B5344] mb-1">
                    Tanggal
                  </label>
                  <input
                    type="date"
                    value={expDate}
                    onChange={(e) => setExpDate(e.target.value)}
                    className="w-full rounded-xl border border-[#E5DBBF] bg-[#EFEBDA] px-3 py-2 text-xs font-semibold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#6B5344] mb-1">
                  Nominal (Rp)
                </label>
                <input
                  type="number"
                  required
                  min={100}
                  value={expAmount}
                  onChange={(e) => setExpAmount(e.target.value)}
                  placeholder="65000"
                  className="w-full rounded-xl border border-[#E5DBBF] bg-[#EFEBDA] px-3.5 py-2.5 text-sm font-mono font-bold"
                />
              </div>

              <label className="flex items-center gap-2.5 text-xs font-semibold text-[#543A2C] cursor-pointer">
                <input
                  type="checkbox"
                  checked={expDrawer}
                  onChange={(e) => setExpDrawer(e.target.checked)}
                  className="rounded accent-[#601923]"
                />
                <span>Uang diambil langsung dari laci kasir (mengurangi ekspektasi kas shift)</span>
              </label>

              <div>
                <label className="block text-xs font-bold text-[#6B5344] mb-1">
                  Catatan (Opsional)
                </label>
                <input
                  type="text"
                  value={expNotes}
                  onChange={(e) => setExpNotes(e.target.value)}
                  placeholder="Nota supplier / keterangan..."
                  className="w-full rounded-xl border border-[#E5DBBF] bg-[#EFEBDA] px-3.5 py-2 text-xs"
                />
              </div>

              <button
                type="submit"
                disabled={savingExp}
                className="w-full py-3 rounded-xl bg-[#601923] hover:bg-[#3D190B] text-white text-sm font-bold transition cursor-pointer"
              >
                {savingExp ? 'Menyimpan...' : 'Simpan Pengeluaran'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function KpiCard({
  title,
  value,
  subtitle,
  delta,
  icon,
  accent,
}: {
  title: string;
  value: string;
  subtitle: string;
  delta: number;
  icon: React.ReactNode;
  accent: 'espresso' | 'emerald' | 'caramel' | 'latte';
}) {
  const iconStyles = {
    espresso: 'bg-[#601923] text-white',
    emerald: 'bg-[#1F7A54] text-white',
    caramel: 'bg-[#89895D] text-white',
    latte: 'bg-[#E5DBBF] text-[#601923]',
  }[accent];

  const isUp = delta >= 0;

  return (
    <div className="bg-white rounded-2xl border border-[#E5DBBF] p-4 shadow-xs flex flex-col justify-between gap-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs font-semibold text-[#6B5344]">{title}</p>
          <p className="text-xl font-extrabold font-mono text-[#3D190B] mt-1">{value}</p>
        </div>
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${iconStyles}`}>
          {icon}
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#EFEBDA]">
        <p className="text-[11px] text-[#6B5344] truncate">{subtitle}</p>
        <span
          className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
            isUp ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
          }`}
        >
          {isUp ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
          {isUp ? '+' : ''}
          {delta.toFixed(1)}%
        </span>
      </div>
    </div>
  );
}

function PnlRow({
  label,
  value,
  bold,
  muted,
  negativeHighlight,
  highlight,
  dividerTop,
}: {
  label: string;
  value: number;
  bold?: boolean;
  muted?: boolean;
  negativeHighlight?: boolean;
  highlight?: 'amber';
  dividerTop?: boolean;
}) {
  return (
    <div
      className={`flex items-center justify-between py-2 px-2 rounded-lg ${
        dividerTop ? 'border-t border-[#E5DBBF] mt-1 pt-2.5' : ''
      } ${highlight === 'amber' ? 'bg-[#EFEBDA]' : ''}`}
    >
      <span
        className={`${bold ? 'font-bold text-[#3D190B]' : 'text-[#543A2C]'} ${
          muted ? 'text-xs' : ''
        }`}
      >
        {label}
      </span>
      <span
        className={`font-mono ${bold ? 'font-extrabold' : 'font-semibold'} ${
          negativeHighlight && value < 0 ? 'text-rose-700' : 'text-[#3D190B]'
        }`}
      >
        {value < 0 ? `-${formatIDR(Math.abs(value))}` : formatIDR(value)}
      </span>
    </div>
  );
}
