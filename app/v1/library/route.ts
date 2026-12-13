import { Fail, supa } from '@/lib/supabase'; // use the same import path your other /v1 routes use

export const dynamic = 'force-dynamic';

/** The games the signed-in player owns or was granted, including ones hidden from the store. */
export async function GET(req: Request) {
  try {
    const token = req.headers.get('authorization')?.replace(/^Bearer /i, '');
    if (!token) throw new Fail(401, 'session_expired', 'Not signed in.');
    // Runs as the player (publishable key + their token), so library_list() sees the right auth.uid().
    const games = await supa('/rest/v1/rpc/library_list', {}, token);
    return Response.json({ games: Array.isArray(games) ? games : [] });
  } catch (e) {
    if (e instanceof Fail) {
      return Response.json({ error: { code: e.code, message: e.message } }, { status: e.status });
    }
    return Response.json({ error: { code: 'unknown', message: 'Could not load your library.' } }, { status: 500 });
  }
}