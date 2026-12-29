import { NextRequest, NextResponse } from 'next/server';
import { findFactor } from '../../../../lib/mfa';
import { Fail, supa } from '../../../../lib/supabase';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const text = (value: unknown, max: number) => {
  if (typeof value !== 'string' || !value.trim() || value.length > max) throw new Fail(400, 'validation', 'Some of the details are not valid. Please check them.');
  return value;
};
const uuid = (value: unknown) => {
  if (typeof value !== 'string' || !UUID.test(value)) throw new Fail(400, 'validation', 'Some of the details are not valid. Please check them.');
  return value;
};

const future = (value: unknown) => {
  if (value === undefined || value === null) return null;
  const time = typeof value === 'string' ? Date.parse(value) : NaN;
  if (!(time > Date.now() && time < Date.now() + 366 * 864e5)) throw new Fail(400, 'validation', 'Choose a time in the future, up to a year away.');
  return new Date(time).toISOString();
};

const number = (value: unknown) => {
  if (!Number.isSafeInteger(value) || (value as number) < 1) throw new Fail(400, 'validation', 'Some of the details are not valid. Please check them.');
  return value;
};

const CALLS: Record<string, (b: any) => [string, object]> = {
  games: () => ['admin_games', {}],
  stats: () => ['admin_stats', {}],
  news: () => ['admin_news', {}],
  history: () => ['admin_history', {}],
  players: (b) => ['admin_players', { p_search: text(b.search, 254) }],
  grant: (b) => [
    'admin_grant',
    {
      p_player: uuid(b.player),
      p_game: text(b.game, 64),
      p_source: b.source === 'early_access' ? 'early_access' : 'gift',
      p_days: Number.isInteger(b.days) && b.days > 0 && b.days <= 3650 ? b.days : null,
    },
  ],
  revoke: (b) => ['admin_revoke', { p_player: uuid(b.player), p_game: text(b.game, 64) }],
  'reset-name': (b) => ['admin_reset_name', { p_player: uuid(b.player) }],
  'clear-picture': (b) => ['admin_clear_picture', { p_player: uuid(b.player) }],
  suspend: (b) => [
    'admin_suspend',
    { p_player: uuid(b.player), p_reason: text(b.reason, 300), p_days: Number.isInteger(b.days) && b.days > 0 && b.days <= 3650 ? b.days : null },
  ],
  unsuspend: (b) => ['admin_unsuspend', { p_player: uuid(b.player) }],
  reports: (b) => ['admin_reports', { p_closed: b.closed === true }],
  'report-mark': (b) => ['admin_report_mark', { p_id: number(b.id), p_closed: b.closed === true }],
  messages: (b) => ['admin_messages', { p_closed: b.closed === true }],
  'message-mark': (b) => ['admin_message_mark', { p_id: number(b.id), p_closed: b.closed === true }],
  'message-delete': (b) => ['admin_message_delete', { p_id: number(b.id) }],
  banner: () => ['admin_banner', {}],
  'banner-save': (b) => [
    'admin_banner_save',
    { p_message: b.active === true ? text(b.message, 200) : String(b.message ?? '').slice(0, 200), p_tone: b.tone === 'warning' ? 'warning' : 'info', p_active: b.active === true },
  ],
  'news-save': (b) => ['admin_news_save', { p_id: b.id ? uuid(b.id) : null, p_title: text(b.title, 120), p_body: text(b.body, 10000), p_at: future(b.at) }],
  'news-delete': (b) => ['admin_news_delete', { p_id: uuid(b.id) }],
};

export async function POST(req: NextRequest) {
  let token = req.cookies.get('tw_rt')?.value;
  const reply = (body: object, status = 200) => {
    const res = NextResponse.json(body, { status });
    if (token) res.cookies.set('tw_rt', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', path: '/v1/auth', maxAge: 2592000 });
    return res;
  };
  try {
    if (req.headers.get('x-web') !== '1' || !token) throw new Fail(401, 'session_expired', 'Please sign in again.');
    const b = await req.json().catch(() => ({}));
    const s = await supa('/auth/v1/token?grant_type=refresh_token', { refresh_token: token }).catch(() => {
      throw new Fail(401, 'session_expired', 'Please sign in again.');
    });
    token = s.refresh_token;

    if (b?.op === 'state') {
      const state = await supa('/rest/v1/rpc/admin_state', {}, s.access_token);
      return reply({ ...state, hasApp: state.admin ? !!(await findFactor(s.access_token)) : false });
    }
    const call = Object.hasOwn(CALLS, b?.op) ? CALLS[b.op] : null;
    if (!call) throw new Fail(400, 'validation', 'Unknown action.');
    const [name, args] = call(b);
    const data = await supa(`/rest/v1/rpc/${name}`, args, s.access_token).catch((e) => {
      throw e.code === 'P0001' ? new Fail(403, 'not_admin', 'You don’t have permission to do that.') : e;
    });
    return reply({ data });
  } catch (e) {
    const f = e instanceof Fail ? e : new Fail(500, 'unknown', 'Something went wrong.');
    return reply({ error: { code: f.code, message: f.message } }, f.status);
  }
}
