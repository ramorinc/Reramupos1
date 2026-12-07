import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { SHOP_CONFIG } from './config';
import { verifyPassword } from './password';
import { getDbState } from './server-store';
import { fetchSupabaseState, getSupabaseAdmin, isSupabaseConfigured } from './supabase-store';

export type UserRole = 'OWNER' | 'KASIR';

export interface AuthSession {
  id: string;
  username: string;
  displayName: string;
  role: UserRole;
  exp: number;
}

export const SESSION_COOKIE_NAME = 'reramu_pos_session';

function getAuthSecret(): string {
  return process.env.AUTH_SECRET || 'reramu-coffee-dev-secret-change-in-prod';
}

export function getManagerPin(): string {
  return process.env.MANAGER_PIN || SHOP_CONFIG.managerPin;
}

export async function validateCredentials(
  usernameInput: string,
  passwordInput: string
): Promise<AuthSession | null> {
  const username = usernameInput.trim().toLowerCase();
  const password = passwordInput;
  if (!username || !password) return null;

  const exp = Date.now() + 1000 * 60 * 60 * 24 * 7; // 7 days

  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb
      .from('staff_users')
      .select('*')
      .eq('username', username)
      .maybeSingle();

    if (error) throw error;
    if (!data) {
      // Ensure Supabase is initialized on first ever login
      const seeded = await fetchSupabaseState();
      const matched = seeded.staffUsers.find((u) => u.username === username);
      if (matched && matched.isActive && verifyPassword(password, matched.passwordHash)) {
        return {
          id: matched.id,
          username: matched.username,
          displayName: matched.displayName,
          role: matched.role,
          exp,
        };
      }
      return null;
    }

    if (
      Boolean(data.is_active) &&
      verifyPassword(password, String(data.password_hash))
    ) {
      return {
        id: String(data.id),
        username: String(data.username),
        displayName: String(data.display_name),
        role: data.role as UserRole,
        exp,
      };
    }
    return null;
  }

  const state = getDbState();
  const staff = state.staffUsers.find((u) => u.username.toLowerCase() === username);
  if (staff && staff.isActive && verifyPassword(password, staff.passwordHash)) {
    return {
      id: staff.id,
      username: staff.username,
      displayName: staff.displayName,
      role: staff.role,
      exp,
    };
  }

  return null;
}

function signPayload(encodedPayload: string): string {
  return crypto
    .createHmac('sha256', getAuthSecret())
    .update(encodedPayload)
    .digest('base64url');
}

export function createSessionToken(session: AuthSession): string {
  const encoded = Buffer.from(JSON.stringify(session), 'utf-8').toString('base64url');
  const sig = signPayload(encoded);
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string | undefined | null): AuthSession | null {
  if (!token || !token.includes('.')) return null;
  const [encoded, sig] = token.split('.');
  if (!encoded || !sig) return null;

  const expectedSig = signPayload(encoded);
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf-8')) as AuthSession;
    if (!parsed.exp || parsed.exp < Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function getServerSession(): Promise<AuthSession | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export async function requireApiSession(requiredRole?: UserRole): Promise<
  | { session: AuthSession; errorResponse?: never }
  | { session?: never; errorResponse: NextResponse }
> {
  const session = await getServerSession();
  if (!session) {
    return {
      errorResponse: NextResponse.json(
        { error: 'Sesi berakhir atau belum login. Silakan login terlebih dahulu.' },
        { status: 401 }
      ),
    };
  }
  if (requiredRole && session.role !== requiredRole) {
    return {
      errorResponse: NextResponse.json(
        { error: 'Akses ditolak. Fitur ini khusus untuk akun Owner / Manager.' },
        { status: 403 }
      ),
    };
  }
  return { session };
}
