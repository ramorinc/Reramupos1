import { NextRequest, NextResponse } from 'next/server';
import { requireApiSession } from '@/lib/auth';
import { toLocalDateKey } from '@/lib/format';
import { getDbState, persistDb } from '@/lib/server-store';
import {
  fetchSupabaseState,
  getSupabaseAdmin,
  isSupabaseConfigured,
  sanitizeStateForClient,
  toExpenseRow,
  toShiftRow,
} from '@/lib/supabase-store';
import { Expense } from '@/lib/types';

export async function GET() {
  const auth = await requireApiSession();
  if (auth.errorResponse) return auth.errorResponse;

  const state = isSupabaseConfigured() ? await fetchSupabaseState() : getDbState();
  return NextResponse.json({ expenses: state.expenses });
}

export async function POST(req: NextRequest) {
  const auth = await requireApiSession('OWNER');
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await req.json();
    const useSupabase = isSupabaseConfigured();
    const state = useSupabase ? await fetchSupabaseState() : getDbState();
    const activeShift = state.shifts.find((s) => s.status === 'OPEN') ?? null;

    const amount = Math.max(0, Number(body.amount) || 0);
    const title = String(body.title || '').trim();
    if (!title || amount <= 0) {
      return NextResponse.json(
        { error: 'Nama pengeluaran dan nominal wajib diisi.' },
        { status: 400 }
      );
    }

    const paidFromDrawer = Boolean(body.paidFromDrawer);
    const expense: Expense = {
      id: `exp-${Date.now()}`,
      title,
      category: body.category || 'Operasional Lainnya',
      amount,
      paidFromDrawer,
      shiftId: activeShift ? activeShift.id : null,
      expenseDate: body.expenseDate || toLocalDateKey(new Date()),
      notes: body.notes ? String(body.notes) : undefined,
      createdAt: new Date().toISOString(),
    };

    if (paidFromDrawer && activeShift) {
      activeShift.expectedCash = Math.max(0, activeShift.expectedCash - amount);
    }

    if (useSupabase) {
      const sb = getSupabaseAdmin();
      const { error } = await sb.from('expenses').insert(toExpenseRow(expense));
      if (error) throw error;
      if (paidFromDrawer && activeShift) {
        await sb.from('shifts').update(toShiftRow(activeShift)).eq('id', activeShift.id);
      }
      const nextState = await fetchSupabaseState();
      return NextResponse.json(
        { expense, state: sanitizeStateForClient(nextState, auth.session.role) },
        { status: 201 }
      );
    }

    state.expenses.unshift(expense);
    persistDb(state);
    return NextResponse.json(
      { expense, state: sanitizeStateForClient(state, auth.session.role) },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Gagal mencatat pengeluaran.' },
      { status: 400 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireApiSession('OWNER');
  if (auth.errorResponse) return auth.errorResponse;

  const id = req.nextUrl.searchParams.get('id');
  if (!id) {
    return NextResponse.json({ error: 'Parameter id wajib diisi.' }, { status: 400 });
  }

  const useSupabase = isSupabaseConfigured();
  const state = useSupabase ? await fetchSupabaseState() : getDbState();
  const target = state.expenses.find((e) => e.id === id);
  if (!target) {
    return NextResponse.json({ error: 'Pengeluaran tidak ditemukan.' }, { status: 404 });
  }

  let updatedShift = null;
  if (target.paidFromDrawer && target.shiftId) {
    const shift = state.shifts.find((s) => s.id === target.shiftId && s.status === 'OPEN');
    if (shift) {
      shift.expectedCash += target.amount;
      updatedShift = shift;
    }
  }

  if (useSupabase) {
    const sb = getSupabaseAdmin();
    const { error } = await sb.from('expenses').delete().eq('id', id);
    if (error) throw error;
    if (updatedShift) {
      await sb.from('shifts').update(toShiftRow(updatedShift)).eq('id', updatedShift.id);
    }
    const nextState = await fetchSupabaseState();
    return NextResponse.json({ state: sanitizeStateForClient(nextState, auth.session.role) });
  }

  state.expenses = state.expenses.filter((e) => e.id !== id);
  persistDb(state);
  return NextResponse.json({ state: sanitizeStateForClient(state, auth.session.role) });
}
