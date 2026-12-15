// The launcher swaps its sign-in for a token that only works for Stryke data.
import { NextRequest, NextResponse } from 'next/server';
import { Fail, supa } from '../../../../lib/supabase';

export async function POST(req: NextRequest) {
  try {
    const access = req.headers.get('authorization')?.replace(/^Bearer /, '');
    if (!access) throw new Fail(401, 'session_expired', 'Please sign in again.');
    const token = await supa('/rest/v1/rpc/stryke_issue_token', {}, access);
    return NextResponse.json({ token });
  } catch (e) {
    const f = e instanceof Fail ? e : new Fail(500, 'unknown', 'Something went wrong.');
    return NextResponse.json({ error: { code: f.code, message: f.message } }, { status: f.status === 403 ? 401 : f.status });
  }
}