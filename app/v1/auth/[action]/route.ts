// The account API shared by the launcher and the website, backed by Supabase.
import { NextRequest, NextResponse } from 'next/server';
import { isVerificationCode, validateEmail, validatePassword, validateUsername } from '../../../../lib/validation';

const COOKIE = 'tw_rt';

class Fail {
  constructor(public status: number, public code: string, public message: string) {}
}

async function supa(path: string, body?: unknown, token?: string, method = 'POST') {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Fail(503, 'network', 'Twilight account servers are not available yet.');
  const res = await fetch(url.replace(/\/+$/, '') + path, {
    method,
    cache: 'no-store',
    headers: {
      apikey: key,
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data: any = await res.json().catch(() => null);
  if (res.ok) return data;
  if (res.status === 429) throw new Fail(429, 'rate_limited', 'Too many attempts. Please wait and try again.');
  if (res.status >= 500) throw new Fail(502, 'network', 'Twilight servers are having trouble. Please try again soon.');
  throw new Fail(res.status, data?.error_code ?? 'unknown', 'Something went wrong. Please try again.');
}

/** Replaces Supabase's 4xx errors with ours; rate limits and outages pass through. */
const or = (status: number, code: string, message: string) => (e: unknown): never => {
  if (e instanceof Fail && e.code !== 'rate_limited' && e.code !== 'network') throw new Fail(status, code, message);
  throw e;
};
const badCode = or(400, 'invalid_code', 'That code is incorrect or has expired.');
const expired = or(401, 'session_expired', 'Your session has expired. Please sign in again.');

async function session(s: any) {
  const rows = await supa(`/rest/v1/profiles?select=username&id=eq.${s.user.id}`, undefined, s.access_token, 'GET');
  return {
    user: { id: s.user.id, username: rows[0]?.username ?? 'Player', email: s.user.email },
    accessToken: s.access_token as string,
    refreshToken: s.refresh_token as string,
  };
}

const refresh = (token: string) =>
  supa('/auth/v1/token?grant_type=refresh_token', { refresh_token: token }).catch(expired);

function check(message: string | null) {
  if (message) throw new Fail(400, 'validation', message);
}

async function handle(action: string, b: Record<string, string>) {
  const email = (b.email ?? '').trim().toLowerCase();
  if (!['refresh', 'sign-out'].includes(action)) check(validateEmail(email));
  if (['verify-email', 'reset-password'].includes(action) && !isVerificationCode(b.code ?? ''))
    throw new Fail(400, 'invalid_code', 'Enter the 6-digit code.');

  switch (action) {
    case 'sign-in': {
      check(b.password ? null : 'Enter your password.');
      try {
        return await session(await supa('/auth/v1/token?grant_type=password', { email, password: b.password }));
      } catch (e) {
        if (e instanceof Fail && e.code === 'email_not_confirmed') {
          await supa('/auth/v1/resend', { type: 'signup', email });
          throw new Fail(403, 'email_not_verified', 'Your email is not verified yet. We sent you a new code.');
        }
        return or(401, 'invalid_credentials', 'Incorrect email or password.')(e);
      }
    }
    case 'register': {
      check(validateUsername(b.username ?? ''));
      check(validatePassword(b.password ?? ''));
      const taken = new Fail(409, 'email_taken', 'An account with that email already exists.');
      if (await supa('/rest/v1/rpc/username_taken', { name: b.username }))
        throw new Fail(409, 'username_taken', 'That username is taken.');
      const made = await supa('/auth/v1/signup', { email, password: b.password, data: { username: b.username } })
        .catch((e) => {
          if (e instanceof Fail && e.code === 'user_already_exists') throw taken;
          throw e;
        });
      // Supabase hides existing accounts by returning a user with no identities.
      if (made?.identities?.length === 0) throw taken;
      return null;
    }
    case 'verify-email':
      await supa('/auth/v1/verify', { type: 'email', email, token: b.code }).catch(badCode);
      return null;
    case 'request-reset':
      await supa('/auth/v1/recover', { email });
      return null;
    case 'reset-password': {
      check(validatePassword(b.password ?? ''));
      const s = await supa('/auth/v1/verify', { type: 'recovery', email, token: b.code }).catch(badCode);
      await supa('/auth/v1/user', { password: b.password }, s.access_token, 'PUT')
        .catch(or(400, 'validation', 'Choose a different password, then request a new code.'));
      await supa('/auth/v1/logout?scope=global', undefined, s.access_token);
      return null;
    }
    case 'refresh':
      return session(await refresh(b.refreshToken));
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
  // The website keeps its token in an httpOnly cookie that page scripts cannot read.
  // The custom header stops other sites from using that cookie.
  const web = req.headers.get('x-web') === '1';
  const cookie = { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict' as const, path: '/v1/auth' };
  try {
    const raw: unknown = await req.json().catch(() => null);
    const body: Record<string, string> = {};
    for (const [k, v] of Object.entries(raw ?? {})) if (typeof v === 'string' && v.length <= 512) body[k] = v;
    if (web && (action === 'refresh' || action === 'sign-out')) body.refreshToken = req.cookies.get(COOKIE)?.value ?? '';
    const data: any = await handle(action, body);
    const res = NextResponse.json(web && data ? { user: data.user } : (data ?? {}));
    if (web && data) res.cookies.set(COOKIE, data.refreshToken, { ...cookie, maxAge: 60 * 60 * 24 * 30 });
    if (web && action === 'sign-out') res.cookies.set(COOKIE, '', { ...cookie, maxAge: 0 });
    return res;
  } catch (e) {
    const f = e instanceof Fail ? e : new Fail(500, 'unknown', 'Something went wrong. Please try again.');
    const res = NextResponse.json({ error: { code: f.code, message: f.message } }, { status: f.status });
    if (web && f.code === 'session_expired') res.cookies.set(COOKIE, '', { ...cookie, maxAge: 0 });
    return res;
  }
}
