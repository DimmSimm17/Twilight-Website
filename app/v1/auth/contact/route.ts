import { NextRequest, NextResponse } from 'next/server';
import { checkCaptcha } from '../../../../lib/captcha';
import { REASONS, TOPICS } from '../../../../lib/contact';
import { Fail, supa } from '../../../../lib/supabase';
import { validateEmail } from '../../../../lib/validation';

const PROBLEMS: Record<string, [number, string]> = {
  no_player: [404, 'No player has that name.'],
  self: [400, 'You can’t report yourself.'],
  duplicate: [409, 'You’ve already reported this player. We’ll look into it.'],
  limit: [429, 'You’ve sent a lot today. Please try again tomorrow.'],
};

const bad = (message: string) => new Fail(400, 'validation', message);

export async function POST(req: NextRequest) {
  let token = req.cookies.get('tw_rt')?.value;
  const reply = (body: object, status = 200) => {
    const res = NextResponse.json(body, { status });
    if (token) res.cookies.set('tw_rt', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', path: '/v1/auth', maxAge: 2592000 });
    return res;
  };
  try {
    if (req.headers.get('x-web') !== '1') throw new Fail(400, 'validation', 'Unknown action.');
    const b = (await req.json().catch(() => null)) ?? {};
    const text = typeof b.text === 'string' ? b.text.trim() : '';
    let access: string | undefined;
    if (token) {
      const s = await supa('/auth/v1/token?grant_type=refresh_token', { refresh_token: token }).catch(() => {
        throw new Fail(401, 'session_expired', 'Please sign in again.');
      });
      token = s.refresh_token;
      access = s.access_token;
    }

    let result: string;
    if (b.op === 'report') {
      if (!access) throw new Fail(401, 'session_expired', 'Please sign in again.');
      if (typeof b.player !== 'string' || !b.player.trim() || b.player.length > 40) throw bad('Type the player’s username.');
      if (!Object.hasOwn(REASONS, String(b.reason))) throw bad('Choose a reason.');
      if (text.length > 1000) throw bad('That’s too long. Please shorten it.');
      result = await supa('/rest/v1/rpc/send_report', { p_username: b.player, p_reason: b.reason, p_details: text }, access);
    } else if (b.op === 'message') {
      const email = typeof b.email === 'string' ? b.email.trim().toLowerCase() : '';
      const wrong = access ? null : validateEmail(email);
      if (wrong) throw bad(wrong);
      if (!Object.hasOwn(TOPICS, String(b.topic))) throw bad('Choose a topic.');
      if (text.length < 10) throw bad('Tell us a bit more so we can help.');
      if (text.length > 3000) throw bad('That’s too long. Please shorten it.');
      if (!access) await checkCaptcha(b.captcha);
      result = await supa('/rest/v1/rpc/send_support', { p_email: email, p_topic: b.topic, p_message: text }, access);
    } else throw bad('Unknown action.');

    if (result !== 'ok') {
      const [status, message] = PROBLEMS[result] ?? [500, 'Something went wrong. Please try again.'];
      throw new Fail(status, String(result), message);
    }
    return reply({ sent: true });
  } catch (e) {
    const f = e instanceof Fail ? e : new Fail(500, 'unknown', 'Something went wrong. Please try again.');
    return reply({ error: { code: f.code, message: f.message } }, f.status);
  }
}
