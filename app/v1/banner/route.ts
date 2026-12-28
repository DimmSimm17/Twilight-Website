import { NextResponse } from 'next/server';
import { supa } from '../../../lib/supabase';

export const dynamic = 'force-dynamic';

export async function GET() {
  const rows = await supa('/rest/v1/site_banner?select=message,tone', undefined, undefined, 'GET').catch(() => []);
  return NextResponse.json({ banner: rows?.[0] ?? null }, { headers: { 'Cache-Control': 'public, max-age=0, s-maxage=15' } });
}
