'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { ask, day, problem } from './api';

type Game = { id: string; name: string };
type Player = {
  id: string;
  username: string;
  email: string | null;
  created_at: string | null;
  last_sign_in_at: string | null;
  name_changed_at: string | null;
  avatar: string | null;
  picture: boolean;
  admin: boolean;
  suspended: { reason: string; until: string | null } | null;
  games: (Game & { source: string; until: string | null })[];
};

const KINDS: Record<string, string> = { gift: 'Gift', early_access: 'Early access', purchase: 'Bought', promo: 'Promotion' };

export default function Players({ start }: { start: string }) {
  const [search, setSearch] = useState(start);
  const [players, setPlayers] = useState<Player[] | null>(null);
  const [games, setGames] = useState<Game[]>([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    ask<{ data: Game[] }>({ op: 'games' }).then((r) => setGames(r.data), (e) => setMsg(problem(e)));
    if (start) void run(null);
  }, []);

  async function run(request: object | null, done = '') {
    setBusy(true);
    setMsg('');
    try {
      if (request) await ask(request);
      setPlayers((await ask<{ data: Player[] }>({ op: 'players', search })).data);
      setMsg(done);
    } catch (e) {
      setMsg(problem(e));
    } finally {
      setBusy(false);
    }
  }

  function find(e: FormEvent) {
    e.preventDefault();
    if (search.trim().length < 2) return setMsg('Type at least 2 letters.');
    void run(null);
  }

  function give(e: FormEvent<HTMLFormElement>, player: Player) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    void run(
      { op: 'grant', player: player.id, game: f.get('game'), source: f.get('source'), days: Number(f.get('days')) || null },
      `Given to ${player.username}.`,
    );
  }

  function suspend(e: FormEvent<HTMLFormElement>, player: Player) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (!window.confirm(`Suspend ${player.username}?`)) return;
    void run(
      { op: 'suspend', player: player.id, reason: f.get('reason'), days: Number(f.get('days')) || null },
      `${player.username} is suspended.`,
    );
  }

  return (
    <>
      <form className="card" onSubmit={find}>
        <label>
          Username, account ID or full email address
          <span className="locked">
            <input value={search} onChange={(e) => setSearch(e.target.value)} />
            <button disabled={busy}>Search</button>
          </span>
        </label>
      </form>
      {msg && <p className="msg" role="status">{msg}</p>}
      {players?.length === 0 && <p>No players found.</p>}
      {players?.map((player) => (
        <section className="card" key={player.id}>
          <div className="picture">
            <span className="avatar picture__image">{player.avatar ? <img src={player.avatar} alt="" /> : player.username[0]?.toUpperCase()}</span>
            <h2>{player.username}</h2>
          </div>
          <p>
            ID: {player.id}<br />
            {player.email}<br />
            Joined: {day(player.created_at)}<br />
            Last signed in: {day(player.last_sign_in_at)}<br />
            Last name change: {day(player.name_changed_at)}
          </p>
          <div className="picture__buttons">
            <button
              disabled={busy || !player.name_changed_at}
              onClick={() => run({ op: 'reset-name', player: player.id }, `${player.username} can change their name now.`)}
            >
              Reset name timer
            </button>
            <button
              disabled={busy || !player.picture}
              onClick={() => { if (window.confirm(`Remove ${player.username}’s profile picture?`)) void run({ op: 'clear-picture', player: player.id }, 'Picture removed.'); }}
            >
              Remove picture
            </button>
          </div>
          {player.games.map((game) => (
            <div className="owned" key={game.id}>
              <span>{game.name}<small>{KINDS[game.source] ?? game.source}{game.until && `, until ${day(game.until)}`}</small></span>
              <button
                disabled={busy}
                onClick={() => { if (window.confirm(`Take ${game.name} away from ${player.username}?`)) void run({ op: 'revoke', player: player.id, game: game.id }, 'Game removed.'); }}
              >
                Remove
              </button>
            </div>
          ))}
          {games.length > 0 && (
            <form className="give" onSubmit={(e) => give(e, player)}>
              <label>Game<select name="game">{games.map((game) => <option key={game.id} value={game.id}>{game.name}</option>)}</select></label>
              <label>Type<select name="source"><option value="gift">Gift</option><option value="early_access">Early access</option></select></label>
              <label>Days (empty = forever)<input name="days" type="number" min={1} max={3650} /></label>
              <button disabled={busy}>Give game</button>
            </form>
          )}
          {player.suspended && (
            <div className="owned">
              <span>
                Suspended {player.suspended.until ? `until ${new Date(player.suspended.until).toLocaleString()}` : 'for good'}
                <small>{player.suspended.reason}</small>
              </span>
              <button disabled={busy} onClick={() => run({ op: 'unsuspend', player: player.id }, `${player.username} can sign in again.`)}>
                Lift suspension
              </button>
            </div>
          )}
          {!player.suspended && !player.admin && (
            <form className="give" onSubmit={(e) => suspend(e, player)}>
              <label>Reason (only admins see this)<input name="reason" maxLength={300} required /></label>
              <label>Suspend for<select name="days" defaultValue="7"><option value="1">1 day</option><option value="7">7 days</option><option value="30">30 days</option><option value="0">For good</option></select></label>
              <button disabled={busy}>Suspend</button>
            </form>
          )}
        </section>
      ))}
    </>
  );
}
