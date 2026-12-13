// Signed-in account actions for the website. Lives under /v1/auth so it receives the session cookie.
import { NextRequest, NextResponse } from 'next/server';
import { Fail, supa } from '../../../../lib/supabase';
import { validatePassword, validateUsername } from '../../../../lib/validation';

export async function POST(req: NextRequest) {
  let token = req.cookies.get('tw_rt')?.value;
  const reply = (body: object, status = 200) => {
    const res = NextResponse.json(body, { status });
    if (token !== undefined)
      res.cookies.set('tw_rt', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', path: '/v1/auth', maxAge: token ? 2592000 : 0 });
    return res;
  };
  try {
    if (req.headers.get('x-web') !== '1' || !token) throw new Fail(401, 'session_expired', 'Please sign in again.');
    const b = await req.json().catch(() => ({}));
    let s = await supa('/auth/v1/token?grant_type=refresh_token', { refresh_token: token }).catch(() => {
      throw new Fail(401, 'session_expired', 'Please sign in again.');
    });
    token = s.refresh_token; // keep the rotated token even if the action below fails

    const confirmPassword = async () => {
      s = await supa('/auth/v1/token?grant_type=password', { email: s.user.email, password: String(b.current ?? '') }).catch((e) => {
        throw e.code === 'rate_limited' ? e : new Fail(400, 'invalid_credentials', 'Your current password is incorrect.');
      });
      token = s.refresh_token;
    };

    if (b.op === 'username') {
      const bad = validateUsername(String(b.username));
      if (bad) throw new Fail(400, 'validation', bad);
      await supa(`/rest/v1/profiles?id=eq.${s.user.id}`, { username: b.username }, s.access_token, 'PATCH').catch((e) => {
        throw e.code === '23505' ? new Fail(409, 'username_taken', 'That username is taken.') : e;
      });
    } else if (b.op === 'details') {
      await supa('/rest/v1/rpc/save_details', { d: b.details }, s.access_token);
    } else if (b.op === 'password') {
      const bad = validatePassword(String(b.password));
      if (bad) throw new Fail(400, 'validation', bad);
      await confirmPassword();
      await supa('/auth/v1/user', { password: b.password }, s.access_token, 'PUT');
      await supa('/auth/v1/logout?scope=others', undefined, s.access_token);
    } else if (b.op === 'delete') {
      await confirmPassword();
      await supa('/rest/v1/rpc/delete_own_account', {}, s.access_token);
      token = '';
      return reply({ deleted: true });
    }

    const get = (path: string) => supa(path, undefined, s.access_token, 'GET');
    const [profile] = await get(`/rest/v1/profiles?select=username&id=eq.${s.user.id}`);
    const [row] = await get('/rest/v1/account_details?select=data');
    return reply({ id: s.user.id, email: s.user.email, created: s.user.created_at, username: profile?.username, details: row?.data ?? {} });
  } catch (e) {
    const f = e instanceof Fail ? e : new Fail(500, 'unknown', 'Something went wrong.');
    return reply({ error: { code: f.code, message: f.message } }, f.status);
  }
}
