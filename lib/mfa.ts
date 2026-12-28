import { Fail, supa } from './supabase';

export async function findFactor(token: string): Promise<string | null> {
  const user = await supa('/auth/v1/user', undefined, token, 'GET');
  const factor = (user?.factors ?? []).find((f: any) => f.factor_type === 'totp' && f.status === 'verified');
  return factor?.id ?? null;
}

export async function passFactor(token: string, factor: string, code: string) {
  if (!/^\d{6}$/.test(code)) throw new Fail(400, 'invalid_code', 'Enter the 6-digit code.');
  const challenge = await supa(`/auth/v1/factors/${factor}/challenge`, {}, token);
  return supa(`/auth/v1/factors/${factor}/verify`, { challenge_id: challenge.id, code }, token).catch((e) => {
    throw e.code === 'rate_limited' || e.code === 'network' ? e : new Fail(400, 'invalid_code', 'That code is incorrect or has expired.');
  });
}
