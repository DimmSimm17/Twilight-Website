export class Fail {
  constructor(public status: number, public code: string, public message: string) {}
}

export async function supa(path: string, body?: unknown, token?: string, method = 'POST') {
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

  // The real reason goes to the server log (Vercel > Logs). Never the request body: it holds passwords.
  const code: string = data?.error_code ?? data?.code ?? 'unknown';
  console.error('[supa]', method, path.split('?')[0], res.status, code, data?.msg ?? data?.message ?? '');

  if (res.status === 429) throw new Fail(429, 'rate_limited', 'Too many attempts. Please wait and try again.');
  if (res.status >= 500) throw new Fail(502, 'network', 'Twilight servers are having trouble. Please try again soon.');
  throw new Fail(res.status, code, FRIENDLY[code] ?? 'Something went wrong. Please try again.');
}

// Supabase error codes that a person can act on. The code itself stays the same so the account routes still recognise it.
const FRIENDLY: Record<string, string> = {
  weak_password: 'That password is too easy to guess. Please choose a different one.',
  email_address_invalid: 'That email address cannot be used. Try another one.',
  email_address_not_authorized: 'We cannot send email to that address yet. Try another one.',
  signup_disabled: 'Creating accounts is switched off right now. Please try again later.',
  validation_failed: 'Some of the details are not valid. Please check them.',
  PGRST202: 'Account servers are not set up correctly yet. Please try again later.',
};