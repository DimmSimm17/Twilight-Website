'use client';

import { useEffect, useState } from 'react';
import { ask, problem } from './api';

type Entry = { id: number; action: string; detail: string; at: string; admin: string | null };

export default function History() {
  const [entries, setEntries] = useState<Entry[] | null>(null);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    ask<{ data: Entry[] }>({ op: 'history' }).then((r) => setEntries(r.data), (e) => setMsg(problem(e)));
  }, []);

  return (
    <section className="card">
      <p>The last 50 things admins have done.</p>
      {msg && <p className="msg" role="status">{msg}</p>}
      {entries?.length === 0 && <p>Nothing yet.</p>}
      {entries?.map((entry) => (
        <div className="owned" key={entry.id}>
          <span>{entry.action}<small>{entry.detail}</small></span>
          <small>{entry.admin ?? 'Deleted account'}, {new Date(entry.at).toLocaleString()}</small>
        </div>
      ))}
    </section>
  );
}
