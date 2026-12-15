import { NextRequest, NextResponse } from 'next/server';
import { requireApiSession } from '@/lib/auth';
import { getDbState, persistDb, resetDbState } from '@/lib/server-store';
import {
  fetchSupabaseState,
  getSupabaseAdmin,
  isSupabaseConfigured,
  sanitizeStateForClient,
  seedSupabaseDatabase,
} from '@/lib/supabase-store';

export async function GET() {
  const auth = await requireApiSession();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const state = isSupabaseConfigured() ? await fetchSupabaseState() : getDbState();
    return NextResponse.json(sanitizeStateForClient(state, auth.session.role));
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Gagal memuat data POS.' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireApiSession('OWNER');
  if (auth.errorResponse) return auth.errorResponse;

  try {
    let mode: 'transactions_only' | 'full_reset' = 'full_reset';
    try {
      const body = await req.json();
      if (body?.mode === 'transactions_only') {
        mode = 'transactions_only';
      }
    } catch {
      // Empty body defaults to full_reset
    }

    if (mode === 'transactions_only') {
      if (isSupabaseConfigured()) {
        const sb = getSupabaseAdmin();
        await sb.from('open_bills').delete().neq('id', '');
        await sb.from('transaction_items').delete().neq('id', '');
        await sb.from('transactions').delete().neq('id', '');
        await sb.from('expenses').delete().neq('id', '');
        await sb.from('shifts').delete().neq('id', '');
        try {
          await sb.from('material_logs').delete().neq('id', '');
        } catch {
          // Ignore if table not yet created
        }
        const fresh = await fetchSupabaseState();
        return NextResponse.json(sanitizeStateForClient(fresh, auth.session.role));
      }

      const state = getDbState();
      state.transactions = [];
      state.openBills = [];
      state.expenses = [];
      state.shifts = [];
      state.materialLogs = [];
      persistDb(state);
      return NextResponse.json(sanitizeStateForClient(state, auth.session.role));
    }

    const fresh = isSupabaseConfigured()
      ? await seedSupabaseDatabase(true)
      : resetDbState();
    return NextResponse.json(sanitizeStateForClient(fresh, auth.session.role));
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Gagal me-reset data POS.' },
      { status: 500 }
    );
  }
}
