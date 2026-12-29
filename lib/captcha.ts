import { Fail } from './supabase';

export const captchaOn = Boolean(process.env.TURNSTILE_SECRET_KEY && process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY);

export async function checkCaptcha(token: unknown) {
  if (!captchaOn) return;
  const failed = new Fail(400, 'captcha', 'We couldn’t check that you’re not a bot. Please try again.');
  if (typeof token !== 'string' || !token || token.length > 2048) throw failed;
  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    cache: 'no-store',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ secret: process.env.TURNSTILE_SECRET_KEY, response: token }),
  }).catch(() => null);
  const result: any = await res?.json().catch(() => null);
  if (result?.success !== true) {
    console.error('[captcha]', result?.['error-codes'] ?? 'no answer');
    throw failed;
  }
}
