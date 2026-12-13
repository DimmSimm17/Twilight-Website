// Read and change the profile picture. The launcher sends a Bearer token.
import { NextRequest, NextResponse } from 'next/server';
import { Fail, supa } from '../../../../lib/supabase';

async function handle(req: NextRequest, image?: unknown) {
  try {
    const token = req.headers.get('authorization')?.replace(/^Bearer /, '');
    if (!token) throw new Fail(401, 'session_expired', 'Please sign in again.');
    const user = await supa('/auth/v1/user', undefined, token, 'GET');
    const row = `/rest/v1/profiles?id=eq.${user.id}`;
    if (image !== undefined) {
      if (typeof image !== 'string' || image.length > 60000 || !/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(image))
        throw new Fail(400, 'validation', 'That picture can’t be used.');
      await supa(row, { avatar: image }, token, 'PATCH');
    }
    const [profile] = await supa(`${row}&select=avatar`, undefined, token, 'GET');
    return NextResponse.json({ avatar: profile?.avatar ?? null });
  } catch (e) {
    const f = e instanceof Fail ? e : new Fail(500, 'unknown', 'Something went wrong.');
    return NextResponse.json({ error: { code: f.code, message: f.message } }, { status: f.status === 403 ? 401 : f.status });
  }
}

export const GET = (req: NextRequest) => handle(req);
export const POST = async (req: NextRequest) => handle(req, (await req.json().catch(() => null))?.image ?? null);
