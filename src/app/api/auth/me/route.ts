import { NextResponse } from 'next/server';
import { getServerSession } from '@/lib/auth';
import { isSupabaseConfigured } from '@/lib/supabase-store';

export async function GET() {
  const session = await getServerSession();
  return NextResponse.json({
    user: session
      ? {
          id: session.id,
          username: session.username,
          displayName: session.displayName,
          role: session.role,
        }
      : null,
    storageMode: isSupabaseConfigured() ? 'supabase' : 'local',
  });
}
