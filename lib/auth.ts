// The one place the website talks to your account system.
// It must use the SAME backend as the launcher so accounts are shared.
// Not connected yet: every call returns an error and no account is created.

export interface AuthUser { id: string; username: string; email: string }
export interface AuthFailure { code: string; message: string }
export type Result<T> = { ok: true; data: T } | { ok: false; error: AuthFailure };

async function notConnected<T>(): Promise<Result<T>> {
  return {
    ok: false,
    error: { code: 'not_connected', message: 'Website accounts are not available yet.' },
  };
}

const calls = {
  signIn: (_: { email: string; password: string }) => notConnected<AuthUser>(),
  register: (_: { username: string; email: string; password: string }) => notConnected<null>(),
  verifyEmail: (_: { email: string; code: string }) => notConnected<null>(),
  requestPasswordReset: (_: { email: string }) => notConnected<null>(),
  resetPassword: (_: { email: string; code: string; password: string }) => notConnected<null>(),
};
// To preview the signed-in menu with `npm run dev`, add this line to .env.local:
// NEXT_PUBLIC_PREVIEW_USER=YourName
let preview =
  process.env.NODE_ENV === 'development' ? process.env.NEXT_PUBLIC_PREVIEW_USER : undefined;

export const session = {
  getUser: async (): Promise<AuthUser | null> =>
    preview ? { id: 'preview', username: preview, email: 'preview@example.com' } : null,
  signOut: async () => { preview = undefined; },
};
export const auth = { ...calls, ...session };
