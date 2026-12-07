import { NextRequest, NextResponse } from 'next/server';
import {
  createSessionToken,
  SESSION_COOKIE_NAME,
  validateCredentials,
} from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const session = await validateCredentials(
      String(body.username || ''),
      String(body.password || '')
    );

    if (!session) {
      return NextResponse.json(
        { error: 'Username atau password salah, atau akun sedang dinonaktifkan.' },
        { status: 401 }
      );
    }

    const isHttps =
      req.headers.get('x-forwarded-proto') === 'https' ||
      req.nextUrl.protocol === 'https:';

    const token = createSessionToken(session);
    const res = NextResponse.json({
      user: {
        id: session.id,
        username: session.username,
        displayName: session.displayName,
        role: session.role,
      },
    });

    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: isHttps,
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });

    return res;
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : err && typeof err === 'object' && 'message' in err && typeof err.message === 'string'
          ? err.message
          : 'Permintaan login tidak valid.';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
