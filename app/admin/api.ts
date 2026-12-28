import { auth } from '../../lib/auth';

let last: Promise<unknown> = Promise.resolve();

async function send(body: object) {
  await auth.getUser();
  const res = await fetch('/v1/auth/admin', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-web': '1' },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message ?? 'Something went wrong. Please try again.');
  return data;
}

export function ask<T = unknown>(body: object): Promise<T> {
  const next = last.then(() => send(body));
  last = next.catch(() => undefined);
  return next;
}

export const problem = (e: unknown) =>
  e instanceof Error && !(e instanceof TypeError) ? e.message : 'Something went wrong. Please try again.';

export const day = (value: string | null) => (value ? new Date(value).toLocaleDateString() : 'Never');
