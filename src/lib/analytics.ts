import { formatDateShort, toLocalDateKey } from './format';
import { Expense, PosDatabaseState, ProductCategory, Transaction } from './types';

export interface DailyTrendPoint {
  dateKey: string;
  label: string;
  grossRevenue: number;
  discountsAndRefunds: number;
  netRevenue: number;
  totalHpp: number;
  grossProfit: number;
  expenses: number;
  netProfit: number;
  txCount: number;
}

export interface PnlSummary {
  grossSales: number; // Penjualan Kotor (before discount & tax, completed + refunded gross)
  discountsTotal: number;
  refundsTotal: number;
  discountsAndRefunds: number;
  netSales: number; // Pendapatan Bersih (excl. PB1 tax)
  taxCollected: number; // PB1 10%
  totalCogs: number; // Beban Pokok Penjualan (Total HPP produk terjual)
  grossProfit: number; // Laba Kotor = netSales - totalCogs
  grossMarginPct: number;
  operationalExpenses: number; // Pengeluaran Operasional
  netProfit: number; // Laba Bersih = grossProfit - operationalExpenses
  netMarginPct: number;
  completedTxCount: number;
  refundedTxCount: number;
  avgOrderValue: number;
}

export interface CategorySlice {
  category: ProductCategory;
  revenue: number;
  qty: number;
  hpp: number;
  percentage: number;
}

export interface TopProductStat {
  productId: string;
  productName: string;
  category: ProductCategory;
  qtySold: number;
  revenue: number;
  grossProfit: number;
}

export function enumerateDateKeys(startDate: string, endDate: string): string[] {
  const result: string[] = [];
  const [sy, sm, sd] = startDate.split('-').map(Number);
  const [ey, em, ed] = endDate.split('-').map(Number);
  const current = new Date(sy, (sm || 1) - 1, sd || 1);
  const end = new Date(ey, (em || 1) - 1, ed || 1);

  if (current > end) return [];

  let guard = 0;
  while (current <= end && guard < 180) {
    result.push(toLocalDateKey(current));
    current.setDate(current.getDate() + 1);
    guard++;
  }
  return result;
}

export function computePnlSummary(
  transactions: Transaction[],
  expenses: Expense[]
): PnlSummary {
  let grossSales = 0;
  let discountsTotal = 0;
  let refundsTotal = 0;
  let netSales = 0;
  let taxCollected = 0;
  let totalCogs = 0;
  let completedTxCount = 0;
  let refundedTxCount = 0;
  let completedGrandTotal = 0;

  for (const tx of transactions) {
    grossSales += tx.subtotal;
    if (tx.status === 'REFUNDED') {
      refundedTxCount++;
      refundsTotal += tx.subtotal;
    } else {
      completedTxCount++;
      discountsTotal += tx.discountAmount;
      const txNetSales = Math.max(0, tx.subtotal - tx.discountAmount);
      netSales += txNetSales;
      taxCollected += tx.taxAmount;
      totalCogs += tx.totalHpp;
      completedGrandTotal += tx.grandTotal;
    }
  }

  const discountsAndRefunds = discountsTotal + refundsTotal;
  const grossProfit = netSales - totalCogs;
  const operationalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const netProfit = grossProfit - operationalExpenses;

  const grossMarginPct = netSales > 0 ? (grossProfit / netSales) * 100 : 0;
  const netMarginPct = netSales > 0 ? (netProfit / netSales) * 100 : 0;
  const avgOrderValue = completedTxCount > 0 ? completedGrandTotal / completedTxCount : 0;

  return {
    grossSales,
    discountsTotal,
    refundsTotal,
    discountsAndRefunds,
    netSales,
    taxCollected,
    totalCogs,
    grossProfit,
    grossMarginPct,
    operationalExpenses,
    netProfit,
    netMarginPct,
    completedTxCount,
    refundedTxCount,
    avgOrderValue,
  };
}

export function buildDailyTrend(
  state: Pick<PosDatabaseState, 'transactions' | 'expenses'>,
  startDate: string,
  endDate: string
): DailyTrendPoint[] {
  const keys = enumerateDateKeys(startDate, endDate);
  const txByDay = new Map<string, Transaction[]>();
  const expByDay = new Map<string, Expense[]>();

  for (const key of keys) {
    txByDay.set(key, []);
    expByDay.set(key, []);
  }

  for (const tx of state.transactions) {
    const key = toLocalDateKey(tx.createdAt);
    const list = txByDay.get(key);
    if (list) list.push(tx);
  }

  for (const exp of state.expenses) {
    const list = expByDay.get(exp.expenseDate);
    if (list) list.push(exp);
  }

  return keys.map((dateKey) => {
    const dayTx = txByDay.get(dateKey) ?? [];
    const dayExp = expByDay.get(dateKey) ?? [];
    const pnl = computePnlSummary(dayTx, dayExp);

    return {
      dateKey,
      label: formatDateShort(dateKey),
      grossRevenue: pnl.grossSales,
      discountsAndRefunds: pnl.discountsAndRefunds,
      netRevenue: pnl.netSales,
      totalHpp: pnl.totalCogs,
      grossProfit: pnl.grossProfit,
      expenses: pnl.operationalExpenses,
      netProfit: pnl.netProfit,
      txCount: pnl.completedTxCount,
    };
  });
}


export function buildHourlyTrend(
  state: Pick<PosDatabaseState, 'transactions'>,
  targetDateKey: string
): DailyTrendPoint[] {
  const txByHour = new Map<number, Transaction[]>();
  let minHour = 7;
  let maxHour = 22;

  for (const tx of state.transactions) {
    if (toLocalDateKey(tx.createdAt) !== targetDateKey) continue;
    const h = new Date(tx.createdAt).getHours();
    if (h < minHour) minHour = h;
    if (h > maxHour) maxHour = h;
    const list = txByHour.get(h) ?? [];
    list.push(tx);
    txByHour.set(h, list);
  }

  const points: DailyTrendPoint[] = [];
  for (let h = minHour; h <= maxHour; h++) {
    const hourTx = txByHour.get(h) ?? [];
    const pnl = computePnlSummary(hourTx, []);
    const hh = String(h).padStart(2, '0');
    points.push({
      dateKey: `${targetDateKey}T${hh}`,
      label: `${hh}:00`,
      grossRevenue: pnl.grossSales,
      discountsAndRefunds: pnl.discountsAndRefunds,
      netRevenue: pnl.netSales,
      totalHpp: pnl.totalCogs,
      grossProfit: pnl.grossProfit,
      expenses: 0,
      netProfit: pnl.grossProfit,
      txCount: pnl.completedTxCount,
    });
  }
  return points;
}

export function computeCategoryBreakdown(transactions: Transaction[]): CategorySlice[] {
  const categories: ProductCategory[] = ['Coffee', 'Non-Coffee', 'Snack', 'Main Course'];
  const map = new Map<ProductCategory, { revenue: number; qty: number; hpp: number }>();
  for (const cat of categories) {
    map.set(cat, { revenue: 0, qty: 0, hpp: 0 });
  }

  for (const tx of transactions) {
    if (tx.status !== 'COMPLETED') continue;
    for (const item of tx.items) {
      const current = map.get(item.category) ?? { revenue: 0, qty: 0, hpp: 0 };
      current.revenue += item.lineTotal;
      current.qty += item.quantity;
      current.hpp += item.lineHpp;
      map.set(item.category, current);
    }
  }

  const totalRev = Array.from(map.values()).reduce((s, v) => s + v.revenue, 0);

  return categories.map((cat) => {
    const entry = map.get(cat)!;
    return {
      category: cat,
      revenue: entry.revenue,
      qty: entry.qty,
      hpp: entry.hpp,
      percentage: totalRev > 0 ? (entry.revenue / totalRev) * 100 : 0,
    };
  });
}

export function computeTopSellingProducts(
  transactions: Transaction[],
  limit = 5
): TopProductStat[] {
  const map = new Map<string, TopProductStat>();

  for (const tx of transactions) {
    if (tx.status !== 'COMPLETED') continue;
    for (const item of tx.items) {
      const existing = map.get(item.productName) ?? {
        productId: item.productId,
        productName: item.productName,
        category: item.category,
        qtySold: 0,
        revenue: 0,
        grossProfit: 0,
      };
      existing.qtySold += item.quantity;
      existing.revenue += item.lineTotal;
      existing.grossProfit += item.lineTotal - item.lineHpp;
      map.set(item.productName, existing);
    }
  }

  return Array.from(map.values())
    .sort((a, b) => b.qtySold - a.qtySold || b.revenue - a.revenue)
    .slice(0, limit);
}
