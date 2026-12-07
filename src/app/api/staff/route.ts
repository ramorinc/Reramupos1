import { NextRequest, NextResponse } from 'next/server';
import { requireApiSession } from '@/lib/auth';
import { hashPassword } from '@/lib/password';
import { getDbState, persistDb } from '@/lib/server-store';
import {
  fetchSupabaseState,
  getSupabaseAdmin,
  isSupabaseConfigured,
  sanitizeStateForClient,
  toStaffRow,
} from '@/lib/supabase-store';
import { StaffRole, StaffUser } from '@/lib/types';

export async function GET() {
  const auth = await requireApiSession('OWNER');
  if (auth.errorResponse) return auth.errorResponse;

  const state = isSupabaseConfigured() ? await fetchSupabaseState() : getDbState();
  const safe = sanitizeStateForClient(state, 'OWNER');
  return NextResponse.json({ staffUsers: safe.staffUsers ?? [] });
}

export async function POST(req: NextRequest) {
  const auth = await requireApiSession('OWNER');
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await req.json();
    const username = String(body.username || '').trim().toLowerCase();
    const displayName = String(body.displayName || '').trim();
    const password = String(body.password || '');
    const role: StaffRole = body.role === 'OWNER' ? 'OWNER' : 'KASIR';

    if (!username || !displayName || password.length < 4) {
      return NextResponse.json(
        { error: 'Username, nama lengkap, dan password (min. 4 karakter) wajib diisi.' },
        { status: 400 }
      );
    }

    if (!/^[a-z0-9._-]+$/.test(username)) {
      return NextResponse.json(
        { error: 'Username hanya boleh berisi huruf kecil, angka, titik, garis bawah, atau strip.' },
        { status: 400 }
      );
    }

    const useSupabase = isSupabaseConfigured();
    const state = useSupabase ? await fetchSupabaseState() : getDbState();

    if (state.staffUsers.some((u) => u.username.toLowerCase() === username)) {
      return NextResponse.json(
        { error: `Username "${username}" sudah digunakan.` },
        { status: 409 }
      );
    }

    const newStaff: StaffUser = {
      id: `staff-${Date.now()}`,
      username,
      displayName,
      role,
      passwordHash: hashPassword(password),
      isActive: true,
      createdAt: new Date().toISOString(),
    };

    if (useSupabase) {
      const sb = getSupabaseAdmin();
      const { error } = await sb.from('staff_users').insert(toStaffRow(newStaff));
      if (error) throw error;
      const next = await fetchSupabaseState();
      return NextResponse.json(
        { state: sanitizeStateForClient(next, 'OWNER') },
        { status: 201 }
      );
    }

    state.staffUsers.push(newStaff);
    persistDb(state);
    return NextResponse.json(
      { state: sanitizeStateForClient(state, 'OWNER') },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Gagal menambah akun staff.' },
      { status: 400 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  const auth = await requireApiSession('OWNER');
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await req.json();
    const id = String(body.id || '');
    const useSupabase = isSupabaseConfigured();
    const state = useSupabase ? await fetchSupabaseState() : getDbState();

    const target = state.staffUsers.find((u) => u.id === id);
    if (!target) {
      return NextResponse.json({ error: 'Akun staff tidak ditemukan.' }, { status: 404 });
    }

    // Prevent owner from deactivating or demoting themselves accidentally
    if (target.id === auth.session.id) {
      if (body.isActive === false) {
        return NextResponse.json(
          { error: 'Anda tidak bisa menonaktifkan akun yang sedang Anda gunakan.' },
          { status: 400 }
        );
      }
      if (body.role && body.role !== 'OWNER') {
        return NextResponse.json(
          { error: 'Anda tidak bisa menurunkan role akun Anda sendiri.' },
          { status: 400 }
        );
      }
    }

    if (body.displayName !== undefined) {
      const trimmed = String(body.displayName).trim();
      if (trimmed) target.displayName = trimmed;
    }
    if (body.role === 'OWNER' || body.role === 'KASIR') {
      target.role = body.role;
    }
    if (body.isActive !== undefined) {
      target.isActive = Boolean(body.isActive);
    }
    if (body.password && String(body.password).length >= 4) {
      target.passwordHash = hashPassword(String(body.password));
    }

    if (useSupabase) {
      const sb = getSupabaseAdmin();
      const { error } = await sb
        .from('staff_users')
        .update(toStaffRow(target))
        .eq('id', target.id);
      if (error) throw error;
      const next = await fetchSupabaseState();
      return NextResponse.json({ state: sanitizeStateForClient(next, 'OWNER') });
    }

    persistDb(state);
    return NextResponse.json({ state: sanitizeStateForClient(state, 'OWNER') });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Gagal memperbarui akun staff.' },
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
  if (id === auth.session.id) {
    return NextResponse.json(
      { error: 'Anda tidak bisa menghapus akun yang sedang digunakan.' },
      { status: 400 }
    );
  }

  const useSupabase = isSupabaseConfigured();
  const state = useSupabase ? await fetchSupabaseState() : getDbState();
  const target = state.staffUsers.find((u) => u.id === id);
  if (!target) {
    return NextResponse.json({ error: 'Akun staff tidak ditemukan.' }, { status: 404 });
  }

  const activeOwners = state.staffUsers.filter((u) => u.role === 'OWNER' && u.isActive);
  if (target.role === 'OWNER' && target.isActive && activeOwners.length <= 1) {
    return NextResponse.json(
      { error: 'Minimal harus ada 1 akun Owner yang aktif.' },
      { status: 400 }
    );
  }

  if (useSupabase) {
    const sb = getSupabaseAdmin();
    const { error } = await sb.from('staff_users').delete().eq('id', id);
    if (error) throw error;
    const next = await fetchSupabaseState();
    return NextResponse.json({ state: sanitizeStateForClient(next, 'OWNER') });
  }

  state.staffUsers = state.staffUsers.filter((u) => u.id !== id);
  persistDb(state);
  return NextResponse.json({ state: sanitizeStateForClient(state, 'OWNER') });
}
