'use client';

import { useEffect, useState } from 'react';
import { REASONS } from '../../lib/contact';
import { ask, problem } from './api';

type Report = {
  id: number;
  player: string;
  username: string;
  avatar: string | null;
  suspended: boolean;
  reason: keyof typeof REASONS;
  details: string;
  reporter: string | null;
  at: string;
  others: number;
};

export default function Reports({ onPlayer }: { onPlayer: (id: string) => void }) {
  const [closed, setClosed] = useState(false);
  const [reports, setReports] = useState<Report[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  const load = async () => setReports((await ask<{ data: Report[] }>({ op: 'reports', closed })).data);
  useEffect(() => { load().catch((e) => { setReports([]); setMsg(problem(e)); }); }, [closed]);

  async function mark(id: number) {
    setBusy(true);
    setMsg('');
    try {
      await ask({ op: 'report-mark', id, closed: !closed });
      await load();
    } catch (e) {
      setMsg(problem(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="picture__buttons switch">
        <button aria-pressed={!closed} onClick={() => setClosed(false)}>Open</button>
        <button aria-pressed={closed} onClick={() => setClosed(true)}>Closed</button>
      </div>
      {msg && <p className="msg" role="status">{msg}</p>}
      {reports === null && <p>Loading…</p>}
      {reports?.length === 0 && !msg && <p>{closed ? 'No closed reports.' : 'No open reports.'}</p>}
      {reports?.map((report) => (
        <section className="card" key={report.id}>
          <div className="picture">
            <span className="avatar picture__image">{report.avatar ? <img src={report.avatar} alt="" /> : report.username[0]?.toUpperCase()}</span>
            <div>
              <h2>{report.username}{report.suspended && ' (suspended)'}</h2>
              <p>{REASONS[report.reason] ?? report.reason}</p>
            </div>
          </div>
          {report.details && <p className="quote">{report.details}</p>}
          <p>
            Reported by {report.reporter ?? 'a deleted account'}, {new Date(report.at).toLocaleString()}
            {report.others > 0 && <><br />Other open reports about this player: {report.others}</>}
          </p>
          <div className="picture__buttons">
            <button onClick={() => onPlayer(report.player)}>View player</button>
            <button disabled={busy} onClick={() => mark(report.id)}>{closed ? 'Open again' : 'Close report'}</button>
          </div>
        </section>
      ))}
    </>
  );
}
