import { NextRequest, NextResponse } from 'next/server';
import { requireApiSession } from '@/lib/auth';
import { getDbState, persistDb } from '@/lib/server-store';
import {
  fetchSupabaseState,
  getSupabaseAdmin,
  isSupabaseConfigured,
  sanitizeStateForClient,
  toShiftRow,
} from '@/lib/supabase-store';
import { Shift } from '@/lib/types';

export async function GET() {
  const auth = await requireApiSession();
  if (auth.errorResponse) return auth.errorResponse;

  const state = isSupabaseConfigured() ? await fetchSupabaseState() : getDbState();
  return NextResponse.json({ shifts: state.shifts });
}

export async function POST(req: NextRequest) {
  const auth = await requireApiSession();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await req.json();
    const useSupabase = isSupabaseConfigured();
    const state = useSupabase ? await fetchSupabaseState() : getDbState();

    const alreadyOpen = state.shifts.find((s) => s.status === 'OPEN');
    if (alreadyOpen) {
      return NextResponse.json(
        { error: 'Masih ada shift kasir yang aktif. Tutup shift terlebih dahulu.' },
        { status: 400 }
      );
    }

    const cashierName = String(body.cashierName || '').trim();
    const openingCash = Math.max(0, Number(body.openingCash) || 0);
    if (!cashierName) {
      return NextResponse.json({ error: 'Nama kasir wajib diisi.' }, { status: 400 });
    }

    const newShift: Shift = {
      id: `shift-${Date.now()}`,
      cashierName,
      openedAt: new Date().toISOString(),
      openingCash,
      expectedCash: openingCash,
      status: 'OPEN',
      notes: body.notes ? String(body.notes) : 'Shift baru dibuka',
    };

    if (useSupabase) {
      const sb = getSupabaseAdmin();
      const { error } = await sb.from('shifts').insert(toShiftRow(newShift));
      if (error) throw error;
      const nextState = await fetchSupabaseState();
      return NextResponse.json(
        { shift: newShift, state: sanitizeStateForClient(nextState, auth.session.role) },
        { status: 201 }
      );
    }

    state.shifts.unshift(newShift);
    persistDb(state);
    return NextResponse.json(
      { shift: newShift, state: sanitizeStateForClient(state, auth.session.role) },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Gagal membuka shift.' },
      { status: 400 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  const auth = await requireApiSession();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await req.json();
    const useSupabase = isSupabaseConfigured();
    const state = useSupabase ? await fetchSupabaseState() : getDbState();
    const shift = state.shifts.find((s) => s.id === body.shiftId && s.status === 'OPEN');

    if (!shift) {
      return NextResponse.json({ error: 'Shift aktif tidak ditemukan.' }, { status: 404 });
    }

    const actualCash = Math.max(0, Number(body.actualCash) || 0);
    shift.actualCash = actualCash;
    shift.cashVariance = actualCash - shift.expectedCash;
    shift.closedAt = new Date().toISOString();
    shift.status = 'CLOSED';
    if (body.notes) {
      shift.notes = String(body.notes);
    }

    if (useSupabase) {
      const sb = getSupabaseAdmin();
      const { error } = await sb.from('shifts').update(toShiftRow(shift)).eq('id', shift.id);
      if (error) throw error;
      const nextState = await fetchSupabaseState();
      return NextResponse.json({
        shift,
        state: sanitizeStateForClient(nextState, auth.session.role),
      });
    }

    persistDb(state);
    return NextResponse.json({
      shift,
      state: sanitizeStateForClient(state, auth.session.role),
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Gagal menutup shift.' },
      { status: 400 }
    );
  }
}
