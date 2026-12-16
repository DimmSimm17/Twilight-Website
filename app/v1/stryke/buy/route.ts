// Spends STRX on the Season Pass or a tier. The game token proves who is asking.
import { NextRequest, NextResponse } from 'next/server';
import { Fail, supa } from '../../../../lib/supabase';

export async function POST(req: NextRequest) {
  try {
    const token = req.headers.get('authorization')?.replace(/^Bearer /, '');
    if (!token) throw new Fail(401, 'session_expired', 'Please sign in again.');
    const body = await req.json().catch(() => ({}));
    if (body.item !== 'pass' && body.item !== 'tier') throw new Fail(400, 'validation', 'Unknown purchase.');
    const result = await supa('/rest/v1/rpc/stryke_buy', { token, what: body.item }).catch((e) => {
      throw e.code === 'P0001' ? new Fail(401, 'session_expired', 'Start Stryke from the launcher again.') : e;
    });
    return NextResponse.json(result);
  } catch (e) {
    const f = e instanceof Fail ? e : new Fail(500, 'unknown', 'Something went wrong.');
    return NextResponse.json({ error: { code: f.code, message: f.message } }, { status: f.status });
  }
}