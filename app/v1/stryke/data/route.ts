// Stryke loads and saves player data here, using its game token.
import { NextRequest, NextResponse } from 'next/server';
import { Fail, supa } from '../../../../lib/supabase';

export const dynamic = 'force-dynamic';

async function handle(req: NextRequest, prefs: unknown) {
  try {
    const token = req.headers.get('authorization')?.replace(/^Bearer /, '');
    if (!token) throw new Fail(401, 'session_expired', 'Please sign in again.');
    const data = await supa('/rest/v1/rpc/stryke_data', { token, new_prefs: prefs }).catch((e) => {
      throw e.code === 'P0001' ? new Fail(401, 'session_expired', 'Start Stryke from the launcher again.') : e;
    });
    return NextResponse.json(data);
  } catch (e) {
    const f = e instanceof Fail ? e : new Fail(500, 'unknown', 'Something went wrong.');
    return NextResponse.json({ error: { code: f.code, message: f.message } }, { status: f.status });
  }
}

export const GET = (req: NextRequest) => handle(req, null);
export const POST = async (req: NextRequest) => handle(req, await req.json().catch(() => null));
