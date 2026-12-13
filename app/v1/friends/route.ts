// Library for the launcher: the games this account owns or was granted, including ones hidden
// from the store. Needs a Bearer token.
import { NextRequest, NextResponse } from 'next/server';
import { Fail, supa } from '../../../lib/supabase';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const token = req.headers.get('authorization')?.replace(/^Bearer /, '');
    if (!token) throw new Fail(401, 'session_expired', 'Please sign in again.');
    const games = await supa('/rest/v1/rpc/library_list', {}, token);
    return NextResponse.json({ games: Array.isArray(games) ? games : [] });
  } catch (e) {
    const f = e instanceof Fail ? e : new Fail(500, 'unknown', 'Something went wrong.');
    return NextResponse.json({ error: { code: f.code, message: f.message } }, { status: f.status === 403 ? 401 : f.status });
  }
}