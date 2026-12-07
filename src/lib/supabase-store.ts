import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { createSeedDatabase } from './seed-data';
import {
  Expense,
  OpenBill,
  PosClientState,
  PosDatabaseState,
  Product,
  Shift,
  StaffRole,
  StaffUser,
  Transaction,
  TransactionItem,
} from './types';

function getSupabaseUrl(): string | undefined {
  return process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
}

export function isSupabaseConfigured(): boolean {
  const url = getSupabaseUrl();
  return Boolean(
    url &&
      process.env.SUPABASE_SERVICE_ROLE_KEY &&
      !url.includes('your-project-id')
  );
}

let cachedClient: SupabaseClient | null = null;

export function getSupabaseAdmin(): SupabaseClient {
  if (cachedClient) return cachedClient;
  const url = getSupabaseUrl();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error('SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY belum dikonfigurasi.');
  }
  cachedClient = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return cachedClient;
}

// Row <-> Domain mappers
function mapProductRow(r: Record<string, unknown>): Product {
  return {
    id: String(r.id),
    sku: String(r.sku),
    name: String(r.name),
    category: r.category as Product['category'],
    price: Number(r.price),
    hpp: Number(r.hpp),
    recipe: Array.isArray(r.recipe) ? (r.recipe as Product['recipe']) : [],
    stock: Number(r.stock),
    minStock: Number(r.min_stock),
    imageUrl: r.image_url ? String(r.image_url) : undefined,
    artworkKey: r.artwork_key ? String(r.artwork_key) : undefined,
    supportsDrinkModifiers: Boolean(r.supports_drink_modifiers),
    isAvailable: Boolean(r.is_available),
  };
}

export function toProductRow(p: Product) {
  return {
    id: p.id,
    sku: p.sku,
    name: p.name,
    category: p.category,
    price: p.price,
    hpp: p.hpp,
    recipe: p.recipe,
    stock: p.stock,
    min_stock: p.minStock,
    image_url: p.imageUrl ?? null,
    artwork_key: p.artworkKey ?? null,
    supports_drink_modifiers: p.supportsDrinkModifiers,
    is_available: p.isAvailable,
    updated_at: new Date().toISOString(),
  };
}

function mapShiftRow(r: Record<string, unknown>): Shift {
  return {
    id: String(r.id),
    cashierName: String(r.cashier_name),
    openedAt: String(r.opened_at),
    closedAt: r.closed_at ? String(r.closed_at) : undefined,
    openingCash: Number(r.opening_cash),
    expectedCash: Number(r.expected_cash),
    actualCash: r.actual_cash !== null && r.actual_cash !== undefined ? Number(r.actual_cash) : undefined,
    cashVariance:
      r.cash_variance !== null && r.cash_variance !== undefined ? Number(r.cash_variance) : undefined,
    status: r.status as Shift['status'],
    notes: r.notes ? String(r.notes) : undefined,
  };
}

export function toShiftRow(s: Shift) {
  return {
    id: s.id,
    cashier_name: s.cashierName,
    opened_at: s.openedAt,
    closed_at: s.closedAt ?? null,
    opening_cash: s.openingCash,
    expected_cash: s.expectedCash,
    actual_cash: s.actualCash ?? null,
    cash_variance: s.cashVariance ?? null,
    status: s.status,
    notes: s.notes ?? null,
  };
}

function mapExpenseRow(r: Record<string, unknown>): Expense {
  return {
    id: String(r.id),
    title: String(r.title),
    category: r.category as Expense['category'],
    amount: Number(r.amount),
    paidFromDrawer: Boolean(r.paid_from_drawer),
    shiftId: r.shift_id ? String(r.shift_id) : null,
    expenseDate: String(r.expense_date),
    notes: r.notes ? String(r.notes) : undefined,
    createdAt: String(r.created_at),
  };
}

export function toExpenseRow(e: Expense) {
  return {
    id: e.id,
    title: e.title,
    category: e.category,
    amount: e.amount,
    paid_from_drawer: e.paidFromDrawer,
    shift_id: e.shiftId,
    expense_date: e.expenseDate,
    notes: e.notes ?? null,
    created_at: e.createdAt,
  };
}

function mapTxItemRow(r: Record<string, unknown>): TransactionItem {
  return {
    id: String(r.id),
    productId: String(r.product_id ?? ''),
    productName: String(r.product_name),
    category: r.category as TransactionItem['category'],
    quantity: Number(r.quantity),
    unitPrice: Number(r.unit_price),
    unitHpp: Number(r.unit_hpp),
    modifierSummary: String(r.modifier_summary ?? ''),
    modifiers: (r.modifiers ?? {}) as TransactionItem['modifiers'],
    lineTotal: Number(r.line_total),
    lineHpp: Number(r.line_hpp),
  };
}

export function toTxRow(tx: Transaction) {
  return {
    id: tx.id,
    invoice_number: tx.invoiceNumber,
    shift_id: tx.shiftId,
    cashier_name: tx.cashierName,
    order_type: tx.orderType,
    table_number: tx.tableNumber || null,
    subtotal: tx.subtotal,
    discount_code: tx.discountCode || null,
    discount_amount: tx.discountAmount,
    tax_rate: tx.taxRate,
    tax_amount: tx.taxAmount,
    grand_total: tx.grandTotal,
    total_hpp: tx.totalHpp,
    payment_method: tx.paymentMethod,
    amount_paid: tx.amountPaid,
    change_amount: tx.changeAmount,
    payment_ref: tx.paymentRef ?? null,
    status: tx.status,
    refund_reason: tx.refundReason ?? null,
    refunded_at: tx.refundedAt ?? null,
    created_at: tx.createdAt,
  };
}

export function toTxItemRows(tx: Transaction) {
  return tx.items.map((item) => ({
    id: item.id,
    transaction_id: tx.id,
    product_id: item.productId || null,
    product_name: item.productName,
    category: item.category,
    quantity: item.quantity,
    unit_price: item.unitPrice,
    unit_hpp: item.unitHpp,
    modifier_summary: item.modifierSummary,
    modifiers: item.modifiers,
    line_total: item.lineTotal,
    line_hpp: item.lineHpp,
  }));
}

function mapOpenBillRow(r: Record<string, unknown>): OpenBill {
  return {
    id: String(r.id),
    billNumber: String(r.bill_number),
    customerName: String(r.customer_name ?? ''),
    orderType: r.order_type as OpenBill['orderType'],
    tableNumber: String(r.table_number ?? ''),
    items: Array.isArray(r.items) ? (r.items as OpenBill['items']) : [],
    discountCode: String(r.discount_code ?? ''),
    discountAmount: Number(r.discount_amount ?? 0),
    cashierName: String(r.cashier_name),
    shiftId: r.shift_id ? String(r.shift_id) : null,
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
  };
}

export function toOpenBillRow(b: OpenBill) {
  return {
    id: b.id,
    bill_number: b.billNumber,
    customer_name: b.customerName,
    order_type: b.orderType,
    table_number: b.tableNumber || null,
    items: b.items,
    discount_code: b.discountCode || null,
    discount_amount: b.discountAmount,
    cashier_name: b.cashierName,
    shift_id: b.shiftId,
    created_at: b.createdAt,
    updated_at: b.updatedAt,
  };
}

function mapStaffRow(r: Record<string, unknown>): StaffUser {
  return {
    id: String(r.id),
    username: String(r.username),
    displayName: String(r.display_name),
    role: r.role as StaffRole,
    passwordHash: String(r.password_hash),
    isActive: Boolean(r.is_active),
    createdAt: String(r.created_at),
  };
}

export function toStaffRow(u: StaffUser) {
  return {
    id: u.id,
    username: u.username,
    display_name: u.displayName,
    role: u.role,
    password_hash: u.passwordHash,
    is_active: u.isActive,
    created_at: u.createdAt,
  };
}

export function sanitizeStateForClient(
  state: PosDatabaseState,
  role: StaffRole
): PosClientState {
  const base: PosClientState = {
    products: state.products,
    transactions: state.transactions,
    expenses: state.expenses,
    shifts: state.shifts,
    openBills: state.openBills ?? [],
  };
  if (role === 'OWNER') {
    base.staffUsers = (state.staffUsers ?? []).map(
      ({ passwordHash: _ignored, ...pub }) => {
        void _ignored;
        return pub;
      }
    );
  }
  return base;
}

export async function seedSupabaseDatabase(forceReset = false): Promise<PosDatabaseState> {
  const sb = getSupabaseAdmin();
  const seed = createSeedDatabase();

  if (forceReset) {
    await sb.from('open_bills').delete().neq('id', '');
    await sb.from('transaction_items').delete().neq('id', '');
    await sb.from('transactions').delete().neq('id', '');
    await sb.from('expenses').delete().neq('id', '');
    await sb.from('shifts').delete().neq('id', '');
    await sb.from('products').delete().neq('id', '');
    await sb.from('staff_users').delete().neq('id', '');
  }

  const { error: staffErr } = await sb.from('staff_users').upsert(seed.staffUsers.map(toStaffRow), { onConflict: 'id', ignoreDuplicates: true });
  if (staffErr) throw staffErr;

  const { error: prodErr } = await sb.from('products').upsert(seed.products.map(toProductRow), { onConflict: 'id', ignoreDuplicates: true });
  if (prodErr) throw prodErr;

  const { error: shiftErr } = await sb.from('shifts').upsert(seed.shifts.map(toShiftRow), { onConflict: 'id', ignoreDuplicates: true });
  if (shiftErr) throw shiftErr;

  if (seed.openBills.length > 0) {
    const { error: billErr } = await sb.from('open_bills').upsert(seed.openBills.map(toOpenBillRow), { onConflict: 'id', ignoreDuplicates: true });
    if (billErr) throw billErr;
  }

  const { error: expErr } = await sb.from('expenses').upsert(seed.expenses.map(toExpenseRow), { onConflict: 'id', ignoreDuplicates: true });
  if (expErr) throw expErr;

  // Insert transactions in batches of 100
  for (let i = 0; i < seed.transactions.length; i += 100) {
    const chunk = seed.transactions.slice(i, i + 100);
    const { error: txErr } = await sb.from('transactions').upsert(chunk.map(toTxRow), { onConflict: 'id', ignoreDuplicates: true });
    if (txErr) throw txErr;

    const itemChunk = chunk.flatMap(toTxItemRows);
    if (itemChunk.length > 0) {
      const { error: itemErr } = await sb.from('transaction_items').upsert(itemChunk, { onConflict: 'id', ignoreDuplicates: true });
      if (itemErr) throw itemErr;
    }
  }

  return seed;
}

export async function fetchSupabaseState(): Promise<PosDatabaseState> {
  const sb = getSupabaseAdmin();

  const [prodRes, shiftRes, expRes, txRes, itemRes, billRes, staffRes] = await Promise.all([
    sb.from('products').select('*').order('sku', { ascending: true }),
    sb.from('shifts').select('*').order('opened_at', { ascending: false }).limit(60),
    sb.from('expenses').select('*').order('created_at', { ascending: false }).limit(500),
    sb.from('transactions').select('*').order('created_at', { ascending: false }).limit(1000),
    sb.from('transaction_items').select('*').limit(5000),
    sb.from('open_bills').select('*').order('updated_at', { ascending: false }),
    sb.from('staff_users').select('*').order('created_at', { ascending: true }),
  ]);

  if (prodRes.error) throw prodRes.error;
  if (shiftRes.error) throw shiftRes.error;
  if (expRes.error) throw expRes.error;
  if (txRes.error) throw txRes.error;
  if (itemRes.error) throw itemRes.error;
  if (billRes.error) throw billRes.error;
  if (staffRes.error) throw staffRes.error;

  // Auto-seed Supabase on very first connection if products & shifts are empty
  if ((prodRes.data?.length ?? 0) === 0 && (shiftRes.data?.length ?? 0) === 0) {
    return seedSupabaseDatabase(false);
  }

  const itemsByTx = new Map<string, TransactionItem[]>();
  for (const raw of itemRes.data ?? []) {
    const txId = String(raw.transaction_id);
    const list = itemsByTx.get(txId) ?? [];
    list.push(mapTxItemRow(raw));
    itemsByTx.set(txId, list);
  }

  const transactions: Transaction[] = (txRes.data ?? []).map((r) => ({
    id: String(r.id),
    invoiceNumber: String(r.invoice_number),
    shiftId: r.shift_id ? String(r.shift_id) : null,
    cashierName: String(r.cashier_name),
    orderType: r.order_type as Transaction['orderType'],
    tableNumber: String(r.table_number ?? ''),
    items: itemsByTx.get(String(r.id)) ?? [],
    subtotal: Number(r.subtotal),
    discountCode: String(r.discount_code ?? ''),
    discountAmount: Number(r.discount_amount),
    taxRate: Number(r.tax_rate),
    taxAmount: Number(r.tax_amount),
    grandTotal: Number(r.grand_total),
    totalHpp: Number(r.total_hpp),
    paymentMethod: r.payment_method as Transaction['paymentMethod'],
    amountPaid: Number(r.amount_paid),
    changeAmount: Number(r.change_amount),
    paymentRef: r.payment_ref ? String(r.payment_ref) : undefined,
    status: r.status as Transaction['status'],
    refundReason: r.refund_reason ? String(r.refund_reason) : undefined,
    refundedAt: r.refunded_at ? String(r.refunded_at) : undefined,
    createdAt: String(r.created_at),
  }));

  return {
    products: (prodRes.data ?? []).map(mapProductRow),
    shifts: (shiftRes.data ?? []).map(mapShiftRow),
    expenses: (expRes.data ?? []).map(mapExpenseRow),
    transactions,
    openBills: (billRes.data ?? []).map(mapOpenBillRow),
    staffUsers: (staffRes.data ?? []).map(mapStaffRow),
  };
}
