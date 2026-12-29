export interface AuthUser { id: string; username: string; email: string; avatar?: string | null; admin?: boolean }
export interface AuthFailure { code: string; message: string }
export type Result<T> = { ok: true; data: T } | { ok: false; error: AuthFailure };

async function post<T>(action: string, body: object, pick: (d: any) => T): Promise<Result<T>> {
  const res = await fetch(`/v1/auth/${action}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-web': '1' },
    body: JSON.stringify(body),
  });
  const data: any = await res.json();
  return res.ok ? { ok: true, data: pick(data) } : { ok: false, error: data.error };
}

const none = () => null;

function remember(user: AuthUser | null) {
  try {
    if (user) localStorage.setItem('tw_user', JSON.stringify({ username: user.username }));
    else localStorage.removeItem('tw_user');
  } catch {}
  return user;
}
let current: Promise<AuthUser | null> | null = null;

export const auth = {
  signIn: async (p: { email: string; password: string }) => {
    const r = await post('sign-in', p, (d) => d.user as AuthUser);
    if (r.ok === true) current = Promise.resolve(remember(r.data));
    return r;
  },
  passCode: async (p: { code: string }) => {
    const r = await post('mfa', p, (d) => d.user as AuthUser);
    if (r.ok === true) current = Promise.resolve(remember(r.data));
    return r;
  },
  register: (p: { username: string; email: string; password: string; captcha: string }) => post('register', p, none),
  verifyEmail: (p: { email: string; code: string }) => post('verify-email', p, none),
  resendCode: (p: { email: string }) => post('resend-code', p, none),
  requestPasswordReset: (p: { email: string }) => post('request-reset', p, none),
  resetPassword: (p: { email: string; code: string; password: string; app: string }) => post('reset-password', p, none),
  remembered: (): { username: string } | null => {
    try {
      return JSON.parse(localStorage.getItem('tw_user') ?? 'null');
    } catch {
      return null;
    }
  },

  getUser: () =>
    (current ??= post('refresh', {}, (d) => d.user as AuthUser)
      .then((r) => remember(r.ok === true ? r.data : null))
      .catch(() => null)),
  signOut: async () => {
    await post('sign-out', {}, none).catch(() => undefined);
    current = null;
    remember(null);
  },
};
