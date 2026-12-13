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
  if (res.status === 429) throw new Fail(429, 'rate_limited', 'Too many attempts. Please wait and try again.');
  if (res.status >= 500) throw new Fail(502, 'network', 'Twilight servers are having trouble. Please try again soon.');
  throw new Fail(res.status, data?.error_code ?? data?.code ?? 'unknown', 'Something went wrong. Please try again.');
}

