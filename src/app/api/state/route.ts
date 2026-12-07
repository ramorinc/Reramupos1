import { NextResponse } from 'next/server';
import { requireApiSession } from '@/lib/auth';
import { getDbState, resetDbState } from '@/lib/server-store';
import {
  fetchSupabaseState,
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

export async function POST() {
  const auth = await requireApiSession('OWNER');
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const fresh = isSupabaseConfigured()
      ? await seedSupabaseDatabase(true)
      : resetDbState();
    return NextResponse.json(sanitizeStateForClient(fresh, auth.session.role));
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Gagal me-reset data demo.' },
      { status: 500 }
    );
  }
}
