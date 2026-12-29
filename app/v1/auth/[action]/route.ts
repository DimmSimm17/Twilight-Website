import { NextRequest, NextResponse } from 'next/server';
import { isVerificationCode, validateEmail, validatePassword, validateUsername } from '../../../../lib/validation';

import { captchaOn, checkCaptcha } from '../../../../lib/captcha';
import { findFactor, passFactor } from '../../../../lib/mfa';
import { Fail, supa } from '../../../../lib/supabase';

const COOKIE = 'tw_rt';
const WAITING = 'tw_mfa';

class NeedsCode extends Fail {
  constructor(public refreshToken: string, code = 'mfa_required', message = 'Enter the 6-digit code from your authenticator app.') {
    super(code === 'mfa_required' ? 403 : 400, code, message);
  }
}

const or = (status: number, code: string, message: string) => (e: unknown): never => {
  if (e instanceof Fail && e.code !== 'rate_limited' && e.code !== 'network') throw new Fail(status, code, message);
  throw e;
};
const badCode = or(400, 'invalid_code', 'That code is incorrect or has expired.');
const expired = or(401, 'session_expired', 'Your session has expired. Please sign in again.');

async function session(s: any, web = false) {
  const rows = await supa(`/rest/v1/profiles?select=*&id=eq.${s.user.id}`, undefined, s.access_token, 'GET');
  const state = web ? await supa('/rest/v1/rpc/admin_state', {}, s.access_token).catch(() => null) : null;
  return {
    user: { id: s.user.id, username: rows[0]?.username ?? 'Player', avatar: rows[0]?.avatar ?? null, email: s.user.email, ...(state?.admin ? { admin: true } : {}) },
    accessToken: s.access_token as string,
    refreshToken: s.refresh_token as string,
  };
}

const refresh = (token: string) =>
  supa('/auth/v1/token?grant_type=refresh_token', { refresh_token: token }).catch(expired);

function check(message: string | null) {
  if (message) throw new Fail(400, 'validation', message);
}

async function handle(action: string, b: Record<string, string>, web: boolean) {
  const email = (b.email ?? '').trim().toLowerCase();
  if (!['refresh', 'sign-out', 'mfa'].includes(action)) check(validateEmail(email));
  if (['verify-email', 'reset-password'].includes(action) && !isVerificationCode(b.code ?? ''))
    throw new Fail(400, 'invalid_code', 'Enter the 6-digit code.');

  switch (action) {
    case 'sign-in': {
      check(b.password ? null : 'Enter your password.');
      try {
        const s = await supa('/auth/v1/token?grant_type=password', { email, password: b.password });
        if (web && (await findFactor(s.access_token))) throw new NeedsCode(s.refresh_token);
        return await session(s, web);
      } catch (e) {
        if (e instanceof NeedsCode) throw e;
        if (e instanceof Fail && e.code === 'email_not_confirmed') {
          await supa('/auth/v1/resend', { type: 'signup', email });
          throw new Fail(403, 'email_not_verified', 'Your email is not verified yet. We sent you a new code.');
        }
        if (e instanceof Fail && e.code === 'user_banned')
          throw new Fail(403, 'suspended', 'This account is suspended. Contact support if you think this is a mistake.');
        return or(401, 'invalid_credentials', 'Incorrect email or password.')(e);
      }
    }
    case 'mfa': {
      const s = await refresh(b.refreshToken);
      try {
        const factor = await findFactor(s.access_token);
        if (!factor) throw new Fail(401, 'session_expired', 'Your session has expired. Please sign in again.');
        return await session({ ...s, ...(await passFactor(s.access_token, factor, b.code ?? '')) }, web);
      } catch (e) {
        if (e instanceof Fail && e.code !== 'session_expired') throw new NeedsCode(s.refresh_token, e.code, e.message);
        throw e;
      }
    }
    case 'register': {
      check(validateUsername(b.username ?? ''));
      check(validatePassword(b.password ?? ''));
      if (captchaOn && !web) throw new Fail(403, 'use_website', 'Please create your account on the Twilight Games website.');
      await checkCaptcha(b.captcha);
      const taken = new Fail(409, 'email_taken', 'An account with that email already exists.');
      if (await supa('/rest/v1/rpc/username_taken', { name: b.username }))
        throw new Fail(409, 'username_taken', 'That username is taken.');
      const made = await supa('/auth/v1/signup', { email, password: b.password, data: { username: b.username } })
        .catch((e) => {
          if (e instanceof Fail && (e.code === 'user_already_exists' || e.code === 'email_exists')) throw taken;
          throw e;
        });
      if (made?.identities?.length === 0) throw taken;
      return null;
    }
    case 'verify-email':
      await supa('/auth/v1/verify', { type: 'email', email, token: b.code }).catch(badCode);
      return null;
    case 'resend-code':
      await supa('/auth/v1/resend', { type: 'signup', email });
      return null;
    case 'request-reset':
      await supa('/auth/v1/recover', { email });
      return null;
    case 'reset-password': {
      check(validatePassword(b.password ?? ''));
      let s = await supa('/auth/v1/verify', { type: 'recovery', email, token: b.code }).catch(badCode);
      const factor = await findFactor(s.access_token);
      if (factor)
        s = await passFactor(s.access_token, factor, b.app ?? '').catch(
          or(400, 'validation', 'Your authenticator code was missing or wrong. Request a new email code and try again.'),
        );
      await supa('/auth/v1/user', { password: b.password }, s.access_token, 'PUT')
        .catch(or(400, 'validation', 'Choose a different password, then request a new code.'));
      await supa('/auth/v1/logout?scope=global', undefined, s.access_token);
      return null;
    }
    case 'refresh':
      return session(await refresh(b.refreshToken), web);
    case 'sign-out': {
      const s = await refresh(b.refreshToken);
      await supa('/auth/v1/logout?scope=local', undefined, s.access_token);
      return null;
    }
    default:
      throw new Fail(404, 'unknown', 'Not found.');
  }
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ action: string }> }) {
  const { action } = await params;
  const web = req.headers.get('x-web') === '1';
  const cookie = { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict' as const, path: '/v1/auth' };
  try {
    const raw: unknown = await req.json().catch(() => null);
    const body: Record<string, string> = {};
    for (const [k, v] of Object.entries(raw ?? {})) if (typeof v === 'string' && v.length <= (k === 'captcha' ? 2048 : 512)) body[k] = v;
    if (web && (action === 'refresh' || action === 'sign-out')) body.refreshToken = req.cookies.get(COOKIE)?.value ?? '';
    if (action === 'mfa') body.refreshToken = (web && req.cookies.get(WAITING)?.value) || '';
    const data: any = await handle(action, body, web);
    const res = NextResponse.json(web && data ? { user: data.user } : (data ?? {}));
    if (web && data) res.cookies.set(COOKIE, data.refreshToken, { ...cookie, maxAge: 60 * 60 * 24 * 30 });
    if (web && action === 'mfa') res.cookies.set(WAITING, '', { ...cookie, maxAge: 0 });
    if (web && action === 'sign-out') res.cookies.set(COOKIE, '', { ...cookie, maxAge: 0 });
    return res;
  } catch (e) {
    const f = e instanceof Fail ? e : new Fail(500, 'unknown', 'Something went wrong. Please try again.');
    const res = NextResponse.json({ error: { code: f.code, message: f.message } }, { status: f.status });
    if (web && f instanceof NeedsCode) res.cookies.set(WAITING, f.refreshToken, { ...cookie, maxAge: 600 });
    if (web && f.code === 'session_expired') res.cookies.set(COOKIE, '', { ...cookie, maxAge: 0 });
    return res;
  }
}