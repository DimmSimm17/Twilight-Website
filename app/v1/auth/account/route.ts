import { NextRequest, NextResponse } from 'next/server';
import { findFactor, passFactor } from '../../../../lib/mfa';
import { Fail, supa } from '../../../../lib/supabase';
import { validateEmail, validatePassword, validateUsername } from '../../../../lib/validation';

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
    token = s.refresh_token;

    const confirmPassword = async () => {
      const check = await supa('/auth/v1/token?grant_type=password', { email: s.user.email, password: String(b.current ?? '') }).catch((e) => {
        throw e.code === 'rate_limited' ? e : new Fail(400, 'invalid_credentials', 'Your current password is incorrect.');
      });
      await supa('/auth/v1/logout?scope=local', undefined, check.access_token).catch(() => undefined);
    };

    if (b.op === 'username') {
      const bad = validateUsername(String(b.username));
      if (bad) throw new Fail(400, 'validation', bad);
      await supa(`/rest/v1/profiles?id=eq.${s.user.id}`, { username: b.username }, s.access_token, 'PATCH').catch((e) => {
        if (e.code === 'P0001') throw new Fail(400, 'validation', 'You can only change your name every 2 weeks.');
        throw e.code === '23505' ? new Fail(409, 'username_taken', 'That username is taken.') : e;
      });
    } else if (b.op === 'mfa-start') {
      const user = await supa('/auth/v1/user', undefined, s.access_token, 'GET');
      const factors: any[] = user.factors ?? [];
      if (factors.some((f) => f.status === 'verified')) throw new Fail(400, 'validation', 'Your authenticator app is already on.');
      for (const f of factors) await supa(`/auth/v1/factors/${f.id}`, undefined, s.access_token, 'DELETE');
      const made = await supa('/auth/v1/factors', { factor_type: 'totp', friendly_name: 'Authenticator app', issuer: 'Twilight Games' }, s.access_token);
      return reply({ id: made.id, qr: made.totp.qr_code, secret: made.totp.secret });
    } else if (b.op === 'mfa-confirm') {
      if (!/^[0-9a-f-]{36}$/i.test(String(b.id))) throw new Fail(400, 'validation', 'Some of the details are not valid. Please check them.');
      s = { ...s, ...(await passFactor(s.access_token, b.id, String(b.code ?? ''))) };
      token = s.refresh_token;
    } else if (b.op === 'mfa-off') {
      const factor = await findFactor(s.access_token);
      if (factor) {
        s = { ...s, ...(await passFactor(s.access_token, factor, String(b.code ?? ''))) };
        token = s.refresh_token;
        await supa(`/auth/v1/factors/${factor}`, undefined, s.access_token, 'DELETE');
      }
    } else if (b.op === 'sign-out-others') {
      await supa('/auth/v1/logout?scope=others', undefined, s.access_token);
    } else if (b.op === 'avatar') {
      const image = b.image ?? null;
      if (image !== null && (typeof image !== 'string' || image.length > 60000 || !/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(image)))
        throw new Fail(400, 'validation', 'That picture can’t be used.');
      await supa(`/rest/v1/profiles?id=eq.${s.user.id}`, { avatar: image }, s.access_token, 'PATCH');
    } else if (b.op === 'details') {
      await supa('/rest/v1/rpc/save_details', { d: b.details }, s.access_token);
    } else if (b.op === 'password') {
      const bad = validatePassword(String(b.password));
      if (bad) throw new Fail(400, 'validation', bad);
      await confirmPassword();
      await supa('/auth/v1/user', { password: b.password }, s.access_token, 'PUT');
      await supa('/auth/v1/logout?scope=others', undefined, s.access_token);
    } else if (b.op === 'email') {
      const email = String(b.email ?? '').trim().toLowerCase();
      const bad = validateEmail(email);
      if (bad) throw new Fail(400, 'validation', bad);
      await confirmPassword();
      const [p] = await supa(`/rest/v1/profiles?select=email_changed_at&id=eq.${s.user.id}`, undefined, s.access_token, 'GET');
      if (p?.email_changed_at && Date.now() - Date.parse(p.email_changed_at) < 90 * 864e5)
        throw new Fail(400, 'validation', 'You can only change your email every 90 days.');
      await supa('/auth/v1/user', { email }, s.access_token, 'PUT').catch((e) => {
        throw e.code === 'email_exists' ? new Fail(409, 'email_taken', 'An account with that email already exists.') : e;
      });
    } else if (b.op === 'email-code') {
      await supa('/auth/v1/verify', { type: 'email_change', email: String(b.email).trim().toLowerCase(), token: String(b.code) }).catch((e) => {
        throw e.code === 'rate_limited' ? e : new Fail(400, 'invalid_code', 'That code is incorrect or has expired.');
      });
      s.user = await supa('/auth/v1/user', undefined, s.access_token, 'GET');
    } else if (b.op === 'delete') {
      await confirmPassword();
      await supa('/rest/v1/rpc/delete_own_account', {}, s.access_token);
      token = '';
      return reply({ deleted: true });
    }

    const get = (path: string) => supa(path, undefined, s.access_token, 'GET');
    const [profile] = await get(`/rest/v1/profiles?select=username,avatar,name_changed_at,email_changed_at&id=eq.${s.user.id}`);
    const [row] = await get('/rest/v1/account_details?select=data');
    const twoFactor = !!(await findFactor(s.access_token));
    return reply({ twoFactor, id: s.user.id, email: s.user.email, created: s.user.created_at, username: profile?.username, avatar: profile?.avatar ?? null, nameChangedAt: profile?.name_changed_at, emailChangedAt: profile?.email_changed_at, details: row?.data ?? {} });
  } catch (e) {
    const f = e instanceof Fail ? e : new Fail(500, 'unknown', 'Something went wrong.');
    return reply({ error: { code: f.code, message: f.message } }, f.status);
  }
}
