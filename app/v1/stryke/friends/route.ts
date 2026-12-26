// The game reads and changes the friends list here. It is the same list the launcher shows.
import { NextRequest, NextResponse } from 'next/server';
import { Fail, supa } from '../../../../lib/supabase';

const OPS = new Set(['list', 'add', 'accept', 'remove']);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(req: NextRequest) {
  try {
    const token = req.headers.get('authorization')?.replace(/^Bearer /, '');
    if (!token || token.length > 200) throw new Fail(401, 'session_expired', 'Please restart from the launcher.');

    const body: any = await req.json().catch(() => ({}));
    const op = typeof body?.op === 'string' ? body.op : 'list';
    if (!OPS.has(op)) throw new Fail(400, 'invalid', 'Unknown action.');
    const name = typeof body?.name === 'string' ? body.name.trim().slice(0, 20) : null;
    const id = typeof body?.id === 'string' && UUID.test(body.id) ? body.id : null;
    if (op === 'add' && !name) throw new Fail(400, 'invalid', 'Type a username.');
    if ((op === 'accept' || op === 'remove') && !id) throw new Fail(400, 'invalid', 'Unknown player.');

    const out = await supa('/rest/v1/rpc/stryke_friends', { token, p_op: op, p_name: name, p_id: id });
    return NextResponse.json(out);
  } catch (e: any) {
    // The database raises bad_token (code P0001) for an expired or unknown token.
    const f = e instanceof Fail ? e : new Fail(500, 'unknown', 'Something went wrong.');
    return NextResponse.json({ error: { code: f.code, message: f.message } }, { status: f.code === 'P0001' ? 401 : f.status });
  }
}