'use client';

import { useEffect, useState } from 'react';
import { ask, problem } from './api';

type Stats = {
  total: number;
  confirmed: number;
  today: number;
  week: number;
  month: number;
  active: number;
  suspended: number;
  reports: number;
  messages: number;
  weeks: { start: string; count: number }[];
};

const short = (date: string) => new Date(date).toLocaleDateString(undefined, { day: 'numeric', month: 'short', timeZone: 'UTC' });

export default function Overview({ onOpen }: { onOpen: (tab: string) => void }) {
  const [stats, setStats] = useState<Stats | null>(null);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    ask<{ data: Stats }>({ op: 'stats' }).then((r) => setStats(r.data), (e) => setMsg(problem(e)));
  }, []);

  if (msg) return <p className="msg" role="status">{msg}</p>;
  if (!stats) return <p>Loading…</p>;

  const most = Math.max(1, ...stats.weeks.map((week) => week.count));
  const rows: [string, number][] = [
    ['Confirmed their email', stats.confirmed],
    ['Signed in during the last 7 days', stats.active],
    ['Suspended now', stats.suspended],
  ];
  const waiting: [string, number, string][] = [
    ['Open reports', stats.reports, 'Reports'],
    ['Open messages', stats.messages, 'Messages'],
  ];

  return (
    <>
      <section className="card">
        <h2>Waiting for you</h2>
        {waiting.map(([label, count, tab]) => (
          <div className="owned" key={label}><span>{label}: <strong>{count.toLocaleString()}</strong></span><button onClick={() => onOpen(tab)}>View</button></div>
        ))}
      </section>
      <section className="card">
        <h2>Accounts</h2>
        <p className="total">{stats.total.toLocaleString()}</p>
        {rows.map(([label, count]) => (
          <div className="owned" key={label}><span>{label}</span><strong>{count.toLocaleString()}</strong></div>
        ))}
      </section>
      <section className="card">
        <h2>New sign-ups</h2>
        <p>Today: {stats.today.toLocaleString()}. Last 7 days: {stats.week.toLocaleString()}. Last 30 days: {stats.month.toLocaleString()}.</p>
        <ol className="weeks">
          {stats.weeks.map((week) => (
            <li key={week.start}>
              <strong>{week.count.toLocaleString()}</strong>
              <i style={{ height: `${(week.count / most) * 120}px` }} />
              <span>{short(week.start)}</span>
            </li>
          ))}
        </ol>
        <p>Each bar is one week, starting on the Monday shown.</p>
      </section>
    </>
  );
}
