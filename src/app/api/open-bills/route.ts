import { NextRequest, NextResponse } from 'next/server';
import { requireApiSession } from '@/lib/auth';
import { getDbState, persistDb } from '@/lib/server-store';
import {
  fetchSupabaseState,
  getSupabaseAdmin,
  isSupabaseConfigured,
  sanitizeStateForClient,
  toOpenBillRow,
} from '@/lib/supabase-store';
import { CartItem, OpenBill } from '@/lib/types';

export async function GET() {
  const auth = await requireApiSession();
  if (auth.errorResponse) return auth.errorResponse;

  const state = isSupabaseConfigured() ? await fetchSupabaseState() : getDbState();
  return NextResponse.json({ openBills: state.openBills });
}

export async function POST(req: NextRequest) {
  const auth = await requireApiSession();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await req.json();
    const items = Array.isArray(body.items) ? (body.items as CartItem[]) : [];
    if (items.length === 0) {
      return NextResponse.json(
        { error: 'Keranjang kosong. Tambahkan minimal 1 menu sebelum menyimpan Open Bill.' },
        { status: 400 }
      );
    }

    const useSupabase = isSupabaseConfigured();
    const state = useSupabase ? await fetchSupabaseState() : getDbState();
    const activeShift = state.shifts.find((s) => s.status === 'OPEN') ?? null;

    const nowIso = new Date().toISOString();
    const existingId = body.id ? String(body.id) : '';
    const existingIdx = existingId
      ? state.openBills.findIndex((b) => b.id === existingId)
      : -1;

    const orderType = body.orderType === 'Takeaway' ? 'Takeaway' : 'Dine-in';
    const tableNumber = orderType === 'Takeaway' ? '' : String(body.tableNumber || 'Meja 01');
    const customerName = String(body.customerName || '').trim();

    let savedBill: OpenBill;

    if (existingIdx !== -1) {
      const prev = state.openBills[existingIdx];
      savedBill = {
        ...prev,
        customerName: customerName || prev.customerName,
        orderType,
        tableNumber,
        items,
        discountCode: String(body.discountCode || ''),
        discountAmount: Math.max(0, Number(body.discountAmount) || 0),
        cashierName: activeShift?.cashierName || auth.session.displayName,
        shiftId: activeShift ? activeShift.id : prev.shiftId,
        updatedAt: nowIso,
      };
      state.openBills[existingIdx] = savedBill;

      if (useSupabase) {
        const sb = getSupabaseAdmin();
        const { error } = await sb
          .from('open_bills')
          .update(toOpenBillRow(savedBill))
          .eq('id', savedBill.id);
        if (error) throw error;
        const nextState = await fetchSupabaseState();
        return NextResponse.json({
          bill: savedBill,
          state: sanitizeStateForClient(nextState, auth.session.role),
        });
      }
    } else {
      const seq = String(state.openBills.length + 1).padStart(3, '0');
      savedBill = {
        id: `bill-${Date.now()}`,
        billNumber: `BILL-${seq}-${String(Date.now()).slice(-3)}`,
        customerName,
        orderType,
        tableNumber,
        items,
        discountCode: String(body.discountCode || ''),
        discountAmount: Math.max(0, Number(body.discountAmount) || 0),
        cashierName: activeShift?.cashierName || auth.session.displayName,
        shiftId: activeShift ? activeShift.id : null,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      state.openBills.unshift(savedBill);

      if (useSupabase) {
        const sb = getSupabaseAdmin();
        const { error } = await sb.from('open_bills').insert(toOpenBillRow(savedBill));
        if (error) throw error;
        const nextState = await fetchSupabaseState();
        return NextResponse.json(
          {
            bill: savedBill,
            state: sanitizeStateForClient(nextState, auth.session.role),
          },
          { status: 201 }
        );
      }
    }

    persistDb(state);
    return NextResponse.json(
      {
        bill: savedBill,
        state: sanitizeStateForClient(state, auth.session.role),
      },
      { status: existingIdx !== -1 ? 200 : 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Gagal menyimpan Open Bill.' },
      { status: 400 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireApiSession();
  if (auth.errorResponse) return auth.errorResponse;

  const id = req.nextUrl.searchParams.get('id');
  if (!id) {
    return NextResponse.json({ error: 'Parameter id wajib diisi.' }, { status: 400 });
  }

  const useSupabase = isSupabaseConfigured();
  if (useSupabase) {
    const sb = getSupabaseAdmin();
    const { error } = await sb.from('open_bills').delete().eq('id', id);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    const nextState = await fetchSupabaseState();
    return NextResponse.json({
      state: sanitizeStateForClient(nextState, auth.session.role),
    });
  }

  const state = getDbState();
  state.openBills = state.openBills.filter((b) => b.id !== id);
  persistDb(state);
  return NextResponse.json({
    state: sanitizeStateForClient(state, auth.session.role),
  });
}
