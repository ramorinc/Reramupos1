'use client';

import React, { useMemo, useState } from 'react';
import {
  LockKeyhole,
  Unlock,
  Clock,
  Search,
  Receipt,
  Printer,
  RotateCcw,
  ShieldAlert,
  CheckCircle2,
  X,
} from 'lucide-react';
import { SHOP_CONFIG } from '@/lib/config';
import { formatDateTimeID, formatIDR, toLocalDateKey } from '@/lib/format';
import { Shift, Transaction } from '@/lib/types';
import { ReceiptModal } from './ReceiptModal';
import { getConnectedBluetoothPrinterName, loadPrinterSettings, printDailySalesEscPos, printShiftEscPos } from '@/lib/printer';

interface ShiftHistoryViewProps {
  shifts: Shift[];
  transactions: Transaction[];
  onOpenShift: (payload: { cashierName: string; openingCash: number; notes?: string }) => Promise<void>;
  onCloseShift: (payload: { shiftId: string; actualCash: number; notes?: string }) => Promise<void>;
  onRefundTransaction: (payload: { transactionId: string; pin: string; reason: string }) => Promise<void>;
}

export function ShiftHistoryView({
  shifts,
  transactions,
  onOpenShift,
  onCloseShift,
  onRefundTransaction,
}: ShiftHistoryViewProps) {
  const activeShift = shifts.find((s) => s.status === 'OPEN') ?? null;

  // Open Shift form
  const [cashierName, setCashierName] = useState(SHOP_CONFIG.defaultCashier);
  const [openingCash, setOpeningCash] = useState('500000');
  const [openingNotes, setOpeningNotes] = useState('Shift baru');

  // Close Shift modal
  const [showCloseModal, setShowCloseModal] = useState(false);
  const [actualCash, setActualCash] = useState('');
  const [closingNotes, setClosingNotes] = useState('');

  // Simple Per-Day History Filter
  const [selectedDate, setSelectedDate] = useState<string>(() => toLocalDateKey(new Date()));
  const [query, setQuery] = useState('');

  // Receipt, Shift Print & Refund Modals
  const [receiptTx, setReceiptTx] = useState<Transaction | null>(null);
  const [showShiftPrint, setShowShiftPrint] = useState(false);
  const [dailyReportData, setDailyReportData] = useState<{
    date: string;
    cashierName: string;
    openingCash?: number;
    expectedCash?: number;
    actualCash?: number;
    variance?: number;
  } | null>(null);
  const [refundTarget, setRefundTarget] = useState<Transaction | null>(null);
  const [managerPin, setManagerPin] = useState('');
  const [refundReason, setRefundReason] = useState('');
  const [refundError, setRefundError] = useState('');
  const [refunding, setRefunding] = useState(false);

  const activeShiftStats = useMemo(() => {
    if (!activeShift) return null;
    const shiftTxs = transactions.filter(
      (t) => t.shiftId === activeShift.id && t.status === 'COMPLETED'
    );
    const cashSales = shiftTxs
      .filter((t) => t.paymentMethod === 'Tunai')
      .reduce((s, t) => s + t.grandTotal, 0);
    const qrisSales = shiftTxs
      .filter((t) => t.paymentMethod === 'QRIS')
      .reduce((s, t) => s + t.grandTotal, 0);
    const cardSales = shiftTxs
      .filter((t) => t.paymentMethod === 'Kartu')
      .reduce((s, t) => s + t.grandTotal, 0);
    return {
      txCount: shiftTxs.length,
      cashSales,
      qrisSales,
      cardSales,
    };
  }, [activeShift, transactions]);

  const filteredTransactions = useMemo(() => {
    const q = query.trim().toLowerCase();
    return transactions.filter((tx) => {
      if (toLocalDateKey(tx.createdAt) !== selectedDate) return false;
      if (
        q &&
        !tx.invoiceNumber.toLowerCase().includes(q) &&
        !tx.cashierName.toLowerCase().includes(q) &&
        !tx.tableNumber.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [transactions, selectedDate, query]);

  const dailySummary = useMemo(() => {
    const valid = filteredTransactions.filter((t) => t.status === 'COMPLETED');
    const refunded = filteredTransactions.filter((t) => t.status === 'REFUNDED');
    const tunai = valid
      .filter((t) => t.paymentMethod === 'Tunai')
      .reduce((sum, t) => sum + t.grandTotal, 0);
    const qris = valid
      .filter((t) => t.paymentMethod === 'QRIS')
      .reduce((sum, t) => sum + t.grandTotal, 0);
    const kartu = valid
      .filter((t) => t.paymentMethod === 'Kartu')
      .reduce((sum, t) => sum + t.grandTotal, 0);
    const totalDiscount = valid.reduce((sum, t) => sum + t.discountAmount, 0);
    const nonTunai = qris + kartu;

    const itemMap = new Map<string, { name: string; qty: number; total: number }>();
    for (const tx of valid) {
      for (const it of tx.items) {
        const cur = itemMap.get(it.productName) ?? { name: it.productName, qty: 0, total: 0 };
        cur.qty += it.quantity;
        cur.total += it.lineTotal;
        itemMap.set(it.productName, cur);
      }
    }
    const topItems = Array.from(itemMap.values()).sort((a, b) => b.qty - a.qty);

    return {
      count: valid.length,
      refundCount: refunded.length,
      tunai,
      qris,
      kartu,
      nonTunai,
      totalDiscount,
      total: tunai + nonTunai,
      topItems,
    };
  }, [filteredTransactions]);

  const handleOpenShiftSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onOpenShift({
      cashierName: cashierName.trim() || SHOP_CONFIG.defaultCashier,
      openingCash: Number(openingCash) || 0,
      notes: openingNotes.trim(),
    });
  };

  const handleCloseShiftSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeShift) return;
    const actualNum = Number(actualCash) || 0;
    const snapshot = {
      date: toLocalDateKey(new Date()),
      cashierName: activeShift.cashierName,
      openingCash: activeShift.openingCash,
      expectedCash: activeShift.expectedCash,
      actualCash: actualNum,
      variance: actualNum - activeShift.expectedCash,
    };
    await onCloseShift({
      shiftId: activeShift.id,
      actualCash: actualNum,
      notes: closingNotes.trim(),
    });
    setShowCloseModal(false);
    setActualCash('');
    setClosingNotes('');
    setSelectedDate(snapshot.date);
    setDailyReportData(snapshot);
  };

  const handleRefundSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!refundTarget) return;
    setRefundError('');
    setRefunding(true);
    try {
      await onRefundTransaction({
        transactionId: refundTarget.id,
        pin: managerPin,
        reason: refundReason.trim() || 'Dibatalkan oleh Manager',
      });
      setRefundTarget(null);
      setManagerPin('');
      setRefundReason('');
    } catch (err) {
      setRefundError(err instanceof Error ? err.message : 'Gagal memproses void/refund.');
    } finally {
      setRefunding(false);
    }
  };

  const numericActual = Number(actualCash) || 0;
  const previewVariance = activeShift ? numericActual - activeShift.expectedCash : 0;

  return (
    <div className="space-y-6 pb-20 lg:pb-8">
      {/* Shift Management Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 bg-white rounded-2xl border border-[#E5DBBF] p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                  activeShift
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-amber-100 text-amber-700'
                }`}
              >
                {activeShift ? <Unlock className="w-5 h-5" /> : <LockKeyhole className="w-5 h-5" />}
              </div>
              <div>
                <h2 className="text-base font-extrabold text-[#3D190B]">
                  Manajemen Shift Kasir
                </h2>
                <p className="text-xs text-[#6B5344]">
                  {activeShift
                    ? `Shift aktif oleh ${activeShift.cashierName}`
                    : 'Tidak ada shift kasir yang sedang dibuka'}
                </p>
              </div>
            </div>
            <span
              className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                activeShift
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-stone-100 text-stone-600'
              }`}
            >
              {activeShift ? 'OPEN' : 'CLOSED'}
            </span>
          </div>

          {activeShift && activeShiftStats ? (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-xl bg-[#EFEBDA] border border-[#E5DBBF] p-3">
                  <span className="text-[#6B5344] block">Modal Awal Laci</span>
                  <span className="font-mono font-extrabold text-sm text-[#3D190B]">
                    {formatIDR(activeShift.openingCash)}
                  </span>
                </div>
                <div className="rounded-xl bg-[#EFEBDA] border border-[#E5DBBF] p-3">
                  <span className="text-[#6B5344] block">Penjualan Tunai</span>
                  <span className="font-mono font-extrabold text-sm text-emerald-700">
                    +{formatIDR(activeShiftStats.cashSales)}
                  </span>
                </div>
                <div className="rounded-xl bg-[#EFEBDA] border border-[#E5DBBF] p-3">
                  <span className="text-[#6B5344] block">QRIS</span>
                  <span className="font-mono font-extrabold text-sm text-[#601923]">
                    {formatIDR(activeShiftStats.qrisSales)}
                  </span>
                </div>
                <div className="rounded-xl bg-[#EFEBDA] border border-[#E5DBBF] p-3">
                  <span className="text-[#6B5344] block">Kartu</span>
                  <span className="font-mono font-extrabold text-sm text-[#601923]">
                    {formatIDR(activeShiftStats.cardSales)}
                  </span>
                </div>
                <div className="rounded-xl bg-[#601923] text-white p-3">
                  <span className="text-[#EFEBDA] block">Ekspektasi Kas Fisik</span>
                  <span className="font-mono font-extrabold text-sm">
                    {formatIDR(activeShift.expectedCash)}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between text-[11px] text-[#6B5344]">
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  Dibuka: {formatDateTimeID(activeShift.openedAt)}
                </span>
                <span>{activeShiftStats.txCount} transaksi sukses</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setShowShiftPrint(true)}
                  className="py-3 rounded-xl border border-[#601923] bg-white hover:bg-[#EFEBDA] text-[#601923] text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  Cetak Rekap Shift
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActualCash(String(activeShift.expectedCash));
                    setShowCloseModal(true);
                  }}
                  className="py-3 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-bold transition cursor-pointer"
                >
                  Tutup Kasir &amp; Hitung Selisih
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleOpenShiftSubmit} className="space-y-3 pt-1">
              <div>
                <label className="block text-xs font-bold text-[#6B5344] mb-1">
                  Nama Kasir Bertugas
                </label>
                <input
                  type="text"
                  required
                  value={cashierName}
                  onChange={(e) => setCashierName(e.target.value)}
                  className="w-full rounded-xl border border-[#E5DBBF] bg-[#EFEBDA] px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#6B5344] mb-1">
                  Modal Awal Laci Kasir (Rp)
                </label>
                <input
                  type="number"
                  required
                  min={0}
                  value={openingCash}
                  onChange={(e) => setOpeningCash(e.target.value)}
                  className="w-full rounded-xl border border-[#E5DBBF] bg-[#EFEBDA] px-3.5 py-2 text-sm font-mono font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#6B5344] mb-1">
                  Catatan Pembukaan Shift
                </label>
                <input
                  type="text"
                  value={openingNotes}
                  onChange={(e) => setOpeningNotes(e.target.value)}
                  className="w-full rounded-xl border border-[#E5DBBF] bg-[#EFEBDA] px-3.5 py-2 text-xs"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#601923] hover:bg-[#3D190B] text-white text-xs font-bold transition cursor-pointer"
              >
                Buka Shift Kasir Sekarang
              </button>
            </form>
          )}
        </div>

        {/* Simple Daily Summary Card */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E5DBBF] overflow-hidden shadow-xs flex flex-col justify-between">
          <div className="px-5 py-4 bg-[#EFEBDA] border-b border-[#E5DBBF] flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-extrabold text-[#3D190B]">
                Ringkasan Penjualan Per Hari
              </h3>
              <p className="text-xs text-[#6B5344]">
                Rekap transaksi harian untuk tanggal {selectedDate}
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedDate(toLocalDateKey(new Date()))}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                  selectedDate === toLocalDateKey(new Date())
                    ? 'bg-[#601923] text-white'
                    : 'bg-white border border-[#E5DBBF] text-[#3D190B]'
                }`}
              >
                Hari Ini
              </button>
              <button
                type="button"
                onClick={() => {
                  const d = new Date();
                  d.setDate(d.getDate() - 1);
                  setSelectedDate(toLocalDateKey(d));
                }}
                className="px-2.5 py-1 rounded-lg text-xs font-bold bg-white border border-[#E5DBBF] text-[#3D190B] cursor-pointer"
              >
                Kemarin
              </button>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
                className="rounded-lg border border-[#E5DBBF] bg-white px-2.5 py-1 text-xs font-bold text-[#3D190B]"
              />
            </div>
          </div>

          <div className="p-5 grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div className="rounded-xl bg-[#F7F4E9] border border-[#E5DBBF] p-3.5">
              <p className="text-[11px] font-bold text-[#6B5344]">Order Sukses</p>
              <p className="text-lg font-extrabold text-[#3D190B] mt-1">{dailySummary.count}</p>
            </div>
            <div className="rounded-xl bg-[#F7F4E9] border border-[#E5DBBF] p-3.5">
              <p className="text-[11px] font-bold text-[#6B5344]">Tunai</p>
              <p className="text-base font-mono font-extrabold text-[#3D190B] mt-1">
                {formatIDR(dailySummary.tunai)}
              </p>
            </div>
            <div className="rounded-xl bg-[#F7F4E9] border border-[#E5DBBF] p-3.5">
              <p className="text-[11px] font-bold text-[#6B5344]">QRIS</p>
              <p className="text-base font-mono font-extrabold text-[#3D190B] mt-1">
                {formatIDR(dailySummary.qris)}
              </p>
            </div>
            <div className="rounded-xl bg-[#F7F4E9] border border-[#E5DBBF] p-3.5">
              <p className="text-[11px] font-bold text-[#6B5344]">Kartu</p>
              <p className="text-base font-mono font-extrabold text-[#3D190B] mt-1">
                {formatIDR(dailySummary.kartu)}
              </p>
            </div>
            <div className="rounded-xl bg-[#601923] text-white p-3.5">
              <p className="text-[11px] font-bold text-[#EFEBDA]/85">Total Harian</p>
              <p className="text-base font-mono font-extrabold mt-1">
                {formatIDR(dailySummary.total)}
              </p>
            </div>
          </div>

          <div className="px-5 pb-4 flex justify-end">
            <button
              type="button"
              onClick={() =>
                setDailyReportData({
                  date: selectedDate,
                  cashierName: activeShift?.cashierName || shifts[0]?.cashierName || SHOP_CONFIG.defaultCashier,
                })
              }
              className="px-3.5 py-2 rounded-xl border border-[#601923] bg-white hover:bg-[#EFEBDA] text-[#601923] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Cetak Daily Sales Report
            </button>
          </div>
        </div>
      </div>

      {/* Transaction History */}
      <div className="bg-white rounded-2xl border border-[#E5DBBF] overflow-hidden shadow-xs">
        <div className="px-5 py-4 bg-[#EFEBDA] border-b border-[#E5DBBF] flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-extrabold text-[#3D190B]">
              Transaksi Tanggal {selectedDate}
            </h3>
            <p className="text-xs text-[#6B5344]">
              {filteredTransactions.length} transaksi tercatat pada tanggal ini.
            </p>
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#89895D] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari No. Struk / Meja..."
              className="pl-8 pr-3 py-1.5 rounded-xl border border-[#E5DBBF] bg-white text-xs"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#EFEBDA]/70 border-b border-[#E5DBBF] text-[#6B5344] uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4 font-bold">Invoice</th>
                <th className="py-3 px-3 font-bold">Tipe / Meja</th>
                <th className="py-3 px-3 font-bold">Item Pesanan</th>
                <th className="py-3 px-3 font-bold">Pembayaran</th>
                <th className="py-3 px-3 font-bold text-right">Grand Total</th>
                <th className="py-3 px-3 font-bold text-center">Status</th>
                <th className="py-3 px-4 font-bold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5DBBF]">
              {filteredTransactions.slice(0, 40).map((tx) => (
                <tr key={tx.id} className="hover:bg-[#EFEBDA]/60 transition">
                  <td className="py-3 px-4">
                    <p className="font-mono font-bold text-[#3D190B]">{tx.invoiceNumber}</p>
                    <p className="text-[11px] text-[#6B5344]">
                      {formatDateTimeID(tx.createdAt)} · {tx.cashierName}
                    </p>
                  </td>
                  <td className="py-3 px-3">
                    <span className="font-semibold text-[#601923]">{tx.orderType}</span>
                    {tx.tableNumber && (
                      <span className="block text-[11px] text-[#6B5344]">{tx.tableNumber}</span>
                    )}
                  </td>
                  <td className="py-3 px-3 max-w-[240px]">
                    <p className="truncate font-medium text-[#3D190B]">
                      {tx.items.map((i) => `${i.quantity}x ${i.productName}`).join(', ')}
                    </p>
                    <p className="text-[10px] text-[#89895D] font-mono">
                      HPP: {formatIDR(tx.totalHpp)}
                    </p>
                  </td>
                  <td className="py-3 px-3 font-semibold text-[#543A2C]">{tx.paymentMethod}</td>
                  <td className="py-3 px-3 text-right font-mono font-bold text-[#3D190B]">
                    {formatIDR(tx.grandTotal)}
                  </td>
                  <td className="py-3 px-3 text-center">
                    {tx.status === 'COMPLETED' ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold text-[10px]">
                        <CheckCircle2 className="w-3 h-3" />
                        Sukses
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 font-bold text-[10px]">
                        Void/Refund
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setReceiptTx(tx)}
                        className="px-2.5 py-1.5 rounded-lg border border-[#E5DBBF] bg-white hover:bg-[#EFEBDA] text-[#601923] font-semibold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Receipt className="w-3.5 h-3.5" />
                        Struk
                      </button>
                      {tx.status === 'COMPLETED' && (
                        <button
                          type="button"
                          onClick={() => {
                            setRefundError('');
                            setRefundTarget(tx);
                          }}
                          className="px-2.5 py-1.5 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          Void
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Close Shift Modal */}
      {showCloseModal && activeShift && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#3D190B]/55 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl bg-white border border-[#E5DBBF] shadow-2xl overflow-hidden">
            <div className="px-6 py-4 bg-[#EFEBDA] border-b border-[#E5DBBF] flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#3D190B]">
                Tutup Shift Kasir ({activeShift.cashierName})
              </h3>
              <button
                type="button"
                onClick={() => setShowCloseModal(false)}
                className="p-1.5 rounded-lg text-[#6B5344]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCloseShiftSubmit} className="p-6 space-y-4">
              <div className="rounded-xl bg-[#EFEBDA] border border-[#E5DBBF] p-3.5 flex justify-between text-xs">
                <span className="font-semibold text-[#6B5344]">Ekspektasi Kas di Laci</span>
                <span className="font-mono font-extrabold text-[#3D190B]">
                  {formatIDR(activeShift.expectedCash)}
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#6B5344] mb-1">
                  Total Uang Fisik Dihitung (Rp)
                </label>
                <input
                  type="number"
                  required
                  min={0}
                  value={actualCash}
                  onChange={(e) => setActualCash(e.target.value)}
                  className="w-full rounded-xl border border-[#E5DBBF] bg-[#EFEBDA] px-4 py-3 text-base font-mono font-bold"
                />
              </div>

              <div
                className={`rounded-xl p-3.5 border flex items-center justify-between text-xs font-bold ${
                  previewVariance === 0
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : previewVariance < 0
                      ? 'bg-rose-50 border-rose-200 text-rose-800'
                      : 'bg-amber-50 border-amber-200 text-amber-800'
                }`}
              >
                <span>Selisih Kas (Variance)</span>
                <span className="font-mono text-sm">
                  {previewVariance > 0
                    ? `+${formatIDR(previewVariance)} (Lebih)`
                    : previewVariance < 0
                      ? `${formatIDR(previewVariance)} (Kurang)`
                      : 'Rp 0 (Pas)'}
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#6B5344] mb-1">
                  Catatan Penutupan
                </label>
                <input
                  type="text"
                  value={closingNotes}
                  onChange={(e) => setClosingNotes(e.target.value)}
                  placeholder="Contoh: Setoran aman, uang kembalian pas"
                  className="w-full rounded-xl border border-[#E5DBBF] bg-[#EFEBDA] px-3.5 py-2 text-xs"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-sm font-bold cursor-pointer"
              >
                Konfirmasi Tutup Shift
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Void / Refund Manager PIN Modal */}
      {refundTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#3D190B]/55 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl bg-white border border-[#E5DBBF] shadow-2xl overflow-hidden">
            <div className="px-6 py-4 bg-rose-50 border-b border-rose-200 flex items-center justify-between">
              <div className="flex items-center gap-2 text-rose-900">
                <ShieldAlert className="w-5 h-5 text-rose-600" />
                <h3 className="text-base font-extrabold">Otorisasi Void / Refund</h3>
              </div>
              <button
                type="button"
                onClick={() => setRefundTarget(null)}
                className="p-1.5 rounded-lg text-rose-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleRefundSubmit} className="p-6 space-y-4">
              <div className="rounded-xl bg-[#EFEBDA] border border-[#E5DBBF] p-3 text-xs space-y-1">
                <p className="font-mono font-bold text-[#3D190B]">{refundTarget.invoiceNumber}</p>
                <p className="text-[#6B5344]">
                  Total Transaksi: <strong className="font-mono">{formatIDR(refundTarget.grandTotal)}</strong>
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#6B5344] mb-1">
                  PIN Manager
                </label>
                <input
                  type="password"
                  required
                  value={managerPin}
                  onChange={(e) => setManagerPin(e.target.value)}
                  placeholder="Masukkan 6 digit PIN Manager"
                  className="w-full rounded-xl border border-[#E5DBBF] bg-[#EFEBDA] px-4 py-2.5 text-sm font-mono tracking-widest"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#6B5344] mb-1">
                  Alasan Void / Refund
                </label>
                <input
                  type="text"
                  required
                  value={refundReason}
                  onChange={(e) => setRefundReason(e.target.value)}
                  placeholder="Contoh: Pelanggan ganti pesanan / salah input"
                  className="w-full rounded-xl border border-[#E5DBBF] bg-[#EFEBDA] px-3.5 py-2.5 text-sm"
                />
              </div>

              {refundError && (
                <p className="text-xs font-bold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
                  {refundError}
                </p>
              )}

              <button
                type="submit"
                disabled={refunding}
                className="w-full py-3 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-sm font-bold cursor-pointer"
              >
                {refunding ? 'Memproses...' : 'Otorisasi Void & Kembalikan Stok'}
              </button>
            </form>
          </div>
        </div>
      )}

      {receiptTx && <ReceiptModal transaction={receiptTx} onClose={() => setReceiptTx(null)} />}

      {/* Shift Z-Report Print Modal */}
      {showShiftPrint && activeShift && activeShiftStats && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#3D190B]/55 backdrop-blur-xs p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white border border-[#E5DBBF] shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3.5 bg-[#EFEBDA] border-b border-[#E5DBBF]">
              <span className="text-sm font-extrabold text-[#3D190B]">Struk Rekap Shift</span>
              <button
                type="button"
                onClick={() => setShowShiftPrint(false)}
                className="p-1 rounded-lg text-[#6B5344] hover:bg-[#E5DBBF]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 bg-[#F3ECE4] flex justify-center">
              <div
                id="thermal-receipt-print"
                className="w-[260px] bg-white text-[#1E140E] font-mono text-xs p-4 shadow border border-[#E5DBBF] space-y-2"
              >
                <div className="text-center border-b border-dashed border-[#9C9678] pb-2 space-y-0.5">
                  <p className="font-bold text-sm uppercase">{SHOP_CONFIG.name}</p>
                  <p className="text-[9px] text-[#5E4A3E] leading-tight">{SHOP_CONFIG.address}</p>
                  <p className="text-[10px] font-bold pt-0.5">REKAP SHIFT KASIR (Z-REPORT)</p>
                </div>
                <div className="space-y-0.5 text-[11px] border-b border-dashed border-[#9C9678] pb-2">
                  <div className="flex justify-between"><span>Kasir:</span><span>{activeShift.cashierName}</span></div>
                  <div className="flex justify-between"><span>Buka:</span><span>{formatDateTimeID(activeShift.openedAt)}</span></div>
                  <div className="flex justify-between"><span>Order:</span><span>{activeShiftStats.txCount}</span></div>
                </div>
                <div className="space-y-0.5 text-[11px] border-b border-dashed border-[#9C9678] pb-2">
                  <div className="flex justify-between"><span>Modal Awal:</span><span>{formatIDR(activeShift.openingCash)}</span></div>
                  <div className="flex justify-between"><span>Tunai:</span><span>{formatIDR(activeShiftStats.cashSales)}</span></div>
                  <div className="flex justify-between"><span>QRIS:</span><span>{formatIDR(activeShiftStats.qrisSales)}</span></div>
                  <div className="flex justify-between"><span>Kartu:</span><span>{formatIDR(activeShiftStats.cardSales)}</span></div>
                  <div className="flex justify-between font-bold pt-1">
                    <span>Total Omset:</span>
                    <span>{formatIDR(activeShiftStats.cashSales + activeShiftStats.qrisSales + activeShiftStats.cardSales)}</span>
                  </div>
                </div>
                <div className="flex justify-between font-bold text-xs">
                  <span>Ekspektasi Laci:</span>
                  <span>{formatIDR(activeShift.expectedCash)}</span>
                </div>
              </div>
            </div>
            <div className="p-4 bg-white border-t border-[#E5DBBF] flex gap-2">
              <button
                type="button"
                onClick={async () => {
                  const cfg = loadPrinterSettings();
                  if (cfg.printMode === 'bluetooth' && getConnectedBluetoothPrinterName()) {
                    await printShiftEscPos(activeShift, activeShiftStats, cfg.paperSize);
                  } else {
                    window.print();
                  }
                }}
                className="flex-1 py-2.5 rounded-xl bg-[#601923] hover:bg-[#3D190B] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                Cetak Rekap
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Daily Sales Report Print Modal (Auto-opened after Tutup Kasir) */}
      {dailyReportData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#3D190B]/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-3xl bg-white border border-[#E5DBBF] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="flex items-center justify-between px-5 py-4 bg-[#601923] text-white">
              <div>
                <h3 className="text-sm font-extrabold">Rekap Kasir &amp; Daily Sales Report</h3>
                <p className="text-[11px] text-[#EFEBDA]/80">
                  Laporan Penjualan Harian · {dailyReportData.date}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDailyReportData(null)}
                className="p-1.5 rounded-xl text-[#EFEBDA] hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto bg-[#EFEBDA] p-5 flex justify-center">
              <div
                id="thermal-receipt-print"
                className="w-[290px] bg-white text-[#1E140E] font-mono text-xs p-5 shadow-md border border-[#E5DBBF] rounded-xl space-y-2.5"
              >
                <div className="text-center border-b-2 border-dashed border-[#3D190B] pb-2 space-y-0.5">
                  <p className="font-bold text-sm uppercase">{SHOP_CONFIG.name}</p>
                  <p className="text-[9px] text-[#5E4A3E] leading-tight">{SHOP_CONFIG.address}</p>
                  <p className="text-[10px] font-bold pt-0.5">DAILY SALES REPORT</p>
                  <p className="text-[10px] text-[#6B5344]">Tanggal: {dailyReportData.date}</p>
                  <p className="text-[10px] text-[#6B5344]">Kasir: {dailyReportData.cashierName}</p>
                </div>

                <div className="space-y-1 text-[11px] border-b border-dashed border-[#9C9678] pb-2">
                  <div className="flex justify-between"><span>Order Sukses:</span><span>{dailySummary.count}</span></div>
                  <div className="flex justify-between"><span>Void / Refund:</span><span>{dailySummary.refundCount}</span></div>
                  <div className="flex justify-between"><span>Tunai:</span><span>{formatIDR(dailySummary.tunai)}</span></div>
                  <div className="flex justify-between"><span>QRIS:</span><span>{formatIDR(dailySummary.qris)}</span></div>
                  <div className="flex justify-between"><span>Kartu:</span><span>{formatIDR(dailySummary.kartu)}</span></div>
                  <div className="flex justify-between"><span>Total Diskon:</span><span>{formatIDR(dailySummary.totalDiscount)}</span></div>
                  <div className="flex justify-between font-bold text-xs pt-1 border-t border-dotted border-[#E5DBBF]">
                    <span>TOTAL OMSET:</span>
                    <span>{formatIDR(dailySummary.total)}</span>
                  </div>
                </div>

                {dailyReportData.actualCash !== undefined && dailyReportData.expectedCash !== undefined && (
                  <div className="space-y-1 text-[11px] border-b border-dashed border-[#9C9678] pb-2">
                    <div className="flex justify-between"><span>Modal Awal:</span><span>{formatIDR(dailyReportData.openingCash ?? 0)}</span></div>
                    <div className="flex justify-between"><span>Ekspektasi Laci:</span><span>{formatIDR(dailyReportData.expectedCash)}</span></div>
                    <div className="flex justify-between"><span>Kas Fisik:</span><span>{formatIDR(dailyReportData.actualCash)}</span></div>
                    <div className="flex justify-between font-bold">
                      <span>Selisih Laci:</span>
                      <span>{formatIDR(dailyReportData.variance ?? 0)}</span>
                    </div>
                  </div>
                )}

                {dailySummary.topItems.length > 0 && (
                  <div className="space-y-1 text-[11px]">
                    <p className="font-bold text-[10px] uppercase">Item Terjual:</p>
                    {dailySummary.topItems.map((it) => (
                      <div key={it.name} className="flex justify-between gap-2">
                        <span className="truncate">{it.qty}x {it.name}</span>
                        <span className="shrink-0">{formatIDR(it.total)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="p-4 bg-white border-t border-[#E5DBBF] flex gap-2">
              <button
                type="button"
                onClick={() => setDailyReportData(null)}
                className="px-4 py-2.5 rounded-xl border border-[#E5DBBF] text-xs font-bold text-[#6B5344] cursor-pointer"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={async () => {
                  const cfg = loadPrinterSettings();
                  if (cfg.printMode === 'bluetooth' && getConnectedBluetoothPrinterName()) {
                    await printDailySalesEscPos(
                      {
                        ...dailyReportData,
                        txCount: dailySummary.count,
                        refundCount: dailySummary.refundCount,
                        tunai: dailySummary.tunai,
                        qris: dailySummary.qris,
                        kartu: dailySummary.kartu,
                        totalDiscount: dailySummary.totalDiscount,
                        totalSales: dailySummary.total,
                        topItems: dailySummary.topItems,
                      },
                      cfg.paperSize
                    );
                  } else {
                    window.print();
                  }
                }}
                className="flex-1 py-2.5 rounded-xl bg-[#601923] hover:bg-[#3D190B] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                Cetak Daily Sales Report
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}