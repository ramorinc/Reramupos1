import { NextRequest, NextResponse } from 'next/server';
import { getManagerPin, requireApiSession } from '@/lib/auth';
import { SHOP_CONFIG } from '@/lib/config';
import { toLocalDateKey } from '@/lib/format';
import { getDbState, persistDb } from '@/lib/server-store';
import {
  fetchSupabaseState,
  getSupabaseAdmin,
  isSupabaseConfigured,
  sanitizeStateForClient,
  toOpenBillRow,
  toProductRow,
  toRawMaterialRow,
  toShiftRow,
  toTxItemRows,
  toTxRow,
} from '@/lib/supabase-store';
import { CartItem, Transaction, TransactionItem } from '@/lib/types';

export async function GET() {
  const auth = await requireApiSession();
  if (auth.errorResponse) return auth.errorResponse;

  const state = isSupabaseConfigured() ? await fetchSupabaseState() : getDbState();
  return NextResponse.json({ transactions: state.transactions });
}

export async function POST(req: NextRequest) {
  const auth = await requireApiSession();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await req.json();
    const useSupabase = isSupabaseConfigured();
    const state = useSupabase ? await fetchSupabaseState() : getDbState();

    const activeShift = state.shifts.find((s) => s.status === 'OPEN');
    if (!activeShift) {
      return NextResponse.json(
        { error: 'Belum ada shift kasir yang dibuka. Silakan buka shift terlebih dahulu.' },
        { status: 400 }
      );
    }

    const incomingItems = Array.isArray(body.items) ? body.items : [];
    if (incomingItems.length === 0) {
      return NextResponse.json({ error: 'Keranjang belanja masih kosong.' }, { status: 400 });
    }

    const qtyByProduct = new Map<string, number>();
    for (const item of incomingItems) {
      const pid = String(item.productId);
      qtyByProduct.set(pid, (qtyByProduct.get(pid) ?? 0) + Number(item.quantity || 1));
    }

    for (const [pid, neededQty] of qtyByProduct.entries()) {
      const product = state.products.find((p) => p.id === pid);
      if (!product) {
        return NextResponse.json({ error: 'Produk tidak ditemukan di katalog.' }, { status: 404 });
      }
      if (!product.isAvailable || product.stock < neededQty) {
        return NextResponse.json(
          { error: `Stok ${product.name} tidak mencukupi (tersisa ${product.stock}).` },
          { status: 400 }
        );
      }
    }

    const txItems: TransactionItem[] = incomingItems.map((it: Record<string, unknown>, i: number) => {
      const qty = Math.max(1, Number(it.quantity) || 1);
      const unitPrice = Math.max(0, Number(it.unitPrice) || 0);
      const unitHpp = Math.max(0, Number(it.unitHpp) || 0);
      return {
        id: `txi-${Date.now()}-${i}`,
        productId: String(it.productId),
        productName: String(it.productName),
        category: it.category as TransactionItem['category'],
        quantity: qty,
        unitPrice,
        unitHpp,
        modifierSummary: String(it.modifierSummary || ''),
        modifiers: it.modifiers as TransactionItem['modifiers'],
        lineTotal: unitPrice * qty,
        lineHpp: unitHpp * qty,
      };
    });

    const updatedProducts = [];
    const materialDeductMap = new Map<string, number>();

    for (const [pid, neededQty] of qtyByProduct.entries()) {
      const product = state.products.find((p) => p.id === pid);
      if (product) {
        product.stock = Math.max(0, product.stock - neededQty);
        if (product.stock === 0) {
          product.isAvailable = false;
        }
        updatedProducts.push(product);
      }
    }

    // Deduct raw materials per cart item (respecting Oat Milk / Tanpa Susu / Large modifiers)
    for (const item of txItems) {
      const product = state.products.find((p) => p.id === item.productId);
      if (!product) continue;
      const sizeMultiplier = item.modifiers?.size === 'Large' ? 1.25 : 1;

      for (const ing of product.recipe ?? []) {
        if (!ing.materialId || !ing.usageQty || ing.usageQty <= 0) continue;
        let targetMatId = ing.materialId;
        if (targetMatId === 'mat-milk') {
          if (item.modifiers?.milk === 'Tanpa Susu') continue;
          if (item.modifiers?.milk === 'Oat Milk') targetMatId = 'mat-oat';
        }
        const amt = Number((ing.usageQty * sizeMultiplier * item.quantity).toFixed(2));
        materialDeductMap.set(targetMatId, (materialDeductMap.get(targetMatId) ?? 0) + amt);
      }
    }

    const updatedMaterials = [];
    for (const [matId, deductAmt] of materialDeductMap.entries()) {
      const mat = (state.rawMaterials ?? []).find((m) => m.id === matId);
      if (mat) {
        mat.stock = Math.max(0, Number((mat.stock - deductAmt).toFixed(2)));
        mat.updatedAt = new Date().toISOString();
        updatedMaterials.push(mat);
      }
    }

    const subtotal = txItems.reduce((sum, item) => sum + item.lineTotal, 0);
    const totalHpp = txItems.reduce((sum, item) => sum + item.lineHpp, 0);
    const discountAmount = Math.min(subtotal, Math.max(0, Number(body.discountAmount) || 0));
    const discountedBase = Math.max(0, subtotal - discountAmount);
    const taxAmount = Math.round(discountedBase * SHOP_CONFIG.taxRate);
    const grandTotal = discountedBase + taxAmount;

    const paymentMethod = body.paymentMethod as Transaction['paymentMethod'];
    const amountPaid =
      paymentMethod === 'Tunai' ? Math.max(grandTotal, Number(body.amountPaid) || grandTotal) : grandTotal;
    const changeAmount = paymentMethod === 'Tunai' ? Math.max(0, amountPaid - grandTotal) : 0;

    const now = new Date();
    const dateSlug = toLocalDateKey(now).replaceAll('-', '');
    const seq = String(state.transactions.length + 101).padStart(4, '0');

    const newTx: Transaction = {
      id: `tx-${Date.now()}`,
      invoiceNumber: `INV-${dateSlug}-${seq}`,
      shiftId: activeShift.id,
      cashierName: activeShift.cashierName,
      orderType: body.orderType === 'Takeaway' ? 'Takeaway' : 'Dine-in',
      tableNumber: body.orderType === 'Takeaway' ? '' : String(body.tableNumber || 'Meja 01'),
      items: txItems,
      subtotal,
      discountCode: String(body.discountCode || ''),
      discountAmount,
      taxRate: SHOP_CONFIG.taxRate,
      taxAmount,
      grandTotal,
      totalHpp,
      paymentMethod,
      amountPaid,
      changeAmount,
      paymentRef: body.paymentRef ? String(body.paymentRef) : undefined,
      status: 'COMPLETED',
      createdAt: now.toISOString(),
    };

    if (paymentMethod === 'Tunai') {
      activeShift.expectedCash += grandTotal;
    }

    const openBillId = body.openBillId ? String(body.openBillId) : '';
    const remainingOpenBillItems = Array.isArray(body.remainingOpenBillItems)
      ? (body.remainingOpenBillItems as CartItem[])
      : [];

    let openBillToUpdate = null;
    let deleteOpenBillId = '';

    if (openBillId) {
      const bill = state.openBills.find((b) => b.id === openBillId);
      if (bill) {
        if (remainingOpenBillItems.length > 0) {
          bill.items = remainingOpenBillItems;
          bill.discountAmount = 0;
          bill.discountCode = '';
          bill.updatedAt = now.toISOString();
          openBillToUpdate = bill;
        } else {
          state.openBills = state.openBills.filter((b) => b.id !== openBillId);
          deleteOpenBillId = openBillId;
        }
      }
    }

    if (useSupabase) {
      const sb = getSupabaseAdmin();
      const { error: txErr } = await sb.from('transactions').insert(toTxRow(newTx));
      if (txErr) throw txErr;

      const { error: itemErr } = await sb.from('transaction_items').insert(toTxItemRows(newTx));
      if (itemErr) throw itemErr;

      for (const p of updatedProducts) {
        await sb.from('products').update(toProductRow(p)).eq('id', p.id);
      }
      for (const m of updatedMaterials) {
        try {
          await sb.from('raw_materials').update(toRawMaterialRow(m)).eq('id', m.id);
        } catch {
          // Ignore if raw_materials table not yet created
        }
      }
      if (paymentMethod === 'Tunai') {
        await sb.from('shifts').update(toShiftRow(activeShift)).eq('id', activeShift.id);
      }
      if (openBillToUpdate) {
        await sb
          .from('open_bills')
          .update(toOpenBillRow(openBillToUpdate))
          .eq('id', openBillToUpdate.id);
      } else if (deleteOpenBillId) {
        await sb.from('open_bills').delete().eq('id', deleteOpenBillId);
      }

      const nextState = await fetchSupabaseState();
      return NextResponse.json(
        { transaction: newTx, state: sanitizeStateForClient(nextState, auth.session.role) },
        { status: 201 }
      );
    }

    state.transactions.unshift(newTx);
    persistDb(state);

    return NextResponse.json(
      { transaction: newTx, state: sanitizeStateForClient(state, auth.session.role) },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Gagal memproses transaksi.' },
      { status: 400 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  const auth = await requireApiSession();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await req.json();
    const { transactionId, pin, reason } = body;

    if (String(pin || '').trim() !== getManagerPin()) {
      return NextResponse.json(
        { error: 'PIN Manager salah. Otorisasi Void/Refund ditolak.' },
        { status: 403 }
      );
    }

    const useSupabase = isSupabaseConfigured();
    const state = useSupabase ? await fetchSupabaseState() : getDbState();
    const tx = state.transactions.find((t) => t.id === transactionId);
    if (!tx) {
      return NextResponse.json({ error: 'Transaksi tidak ditemukan.' }, { status: 404 });
    }
    if (tx.status === 'REFUNDED') {
      return NextResponse.json({ error: 'Transaksi sudah di-refund sebelumnya.' }, { status: 400 });
    }

    tx.status = 'REFUNDED';
    tx.refundReason = String(reason || 'Dibatalkan oleh Manager');
    tx.refundedAt = new Date().toISOString();

    const restoredProducts = [];
    for (const item of tx.items) {
      const product = state.products.find((p) => p.id === item.productId);
      if (product) {
        product.stock += item.quantity;
        if (product.stock > 0) {
          product.isAvailable = true;
        }
        restoredProducts.push(product);
      }
    }

    let updatedShift = null;
    if (tx.paymentMethod === 'Tunai' && tx.shiftId) {
      const shift = state.shifts.find((s) => s.id === tx.shiftId);
      if (shift) {
        shift.expectedCash = Math.max(0, shift.expectedCash - tx.grandTotal);
        updatedShift = shift;
      }
    }

    if (useSupabase) {
      const sb = getSupabaseAdmin();
      const { error } = await sb.from('transactions').update(toTxRow(tx)).eq('id', tx.id);
      if (error) throw error;
      for (const p of restoredProducts) {
        await sb.from('products').update(toProductRow(p)).eq('id', p.id);
      }
      if (updatedShift) {
        await sb.from('shifts').update(toShiftRow(updatedShift)).eq('id', updatedShift.id);
      }
      const nextState = await fetchSupabaseState();
      return NextResponse.json({
        transaction: tx,
        state: sanitizeStateForClient(nextState, auth.session.role),
      });
    }

    persistDb(state);
    return NextResponse.json({
      transaction: tx,
      state: sanitizeStateForClient(state, auth.session.role),
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Gagal memproses void/refund.' },
      { status: 400 }
    );
  }
}
