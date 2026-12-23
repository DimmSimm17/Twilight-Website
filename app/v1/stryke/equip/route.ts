// The game equips cosmetics here. The database checks the player owns the item.
import { NextRequest, NextResponse } from 'next/server';
import { Fail, supa } from '../../../../lib/supabase';

const SLOTS = new Set([
  'Outfit', 'Backpack', 'Pickaxe', 'Glider', 'Trail', 'Emote 1', 'Emote 2', 'Emote 3',
  'Emote 4', 'Emote 5', 'Emote 6', 'Banner', 'Loading screen',
]);

export async function POST(req: NextRequest) {
  try {
    const token = req.headers.get('authorization')?.replace(/^Bearer /, '');
    if (!token || token.length > 200) throw new Fail(401, 'session_expired', 'Please restart from the launcher.');

    const body: any = await req.json().catch(() => ({}));
    const slot = typeof body?.slot === 'string' ? body.slot : '';
    const item = typeof body?.item === 'string' ? body.item : '';
    if (slot && !SLOTS.has(slot)) throw new Fail(400, 'invalid', 'Unknown slot.');
    const color = Number.isInteger(body?.color) && body.color >= 0 && body.color <= 11 ? body.color : null;
    if (item.length > 64) throw new Fail(400, 'invalid', 'Invalid item.');

    // No slot means "just tell me what is equipped".
    const out = await supa('/rest/v1/rpc/stryke_equip', { token, p_slot: slot || null, p_item: item || null, p_color: color });
    return NextResponse.json(out);
  } catch (e: any) {
    // The database raises bad_token (code P0001) for an expired or unknown token.
    const f = e instanceof Fail ? e : new Fail(500, 'unknown', 'Something went wrong.');
    return NextResponse.json({ error: { code: f.code, message: f.message } }, { status: f.code === 'P0001' ? 401 : f.status });
  }
}