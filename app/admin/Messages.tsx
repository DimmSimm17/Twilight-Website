'use client';

import { useEffect, useState } from 'react';
import { TOPICS } from '../../lib/contact';
import { ask, problem } from './api';

type Message = { id: number; email: string; username: string | null; topic: keyof typeof TOPICS; message: string; at: string };

export default function Messages({ onPlayer }: { onPlayer: (search: string) => void }) {
  const [closed, setClosed] = useState(false);
  const [messages, setMessages] = useState<Message[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  const load = async () => setMessages((await ask<{ data: Message[] }>({ op: 'messages', closed })).data);
  useEffect(() => { load().catch((e) => { setMessages([]); setMsg(problem(e)); }); }, [closed]);

  async function run(request: object) {
    setBusy(true);
    setMsg('');
    try {
      await ask(request);
      await load();
    } catch (e) {
      setMsg(problem(e));
    } finally {
      setBusy(false);
    }
  }

  const answer = (message: Message) => {
    const quoted = message.message.slice(0, 600).split('\n').map((line) => `> ${line}`).join('\n');
    return `mailto:${encodeURIComponent(message.email)}?subject=${encodeURIComponent('Your message to Twilight Games')}&body=${encodeURIComponent(`\n\n${quoted}`)}`;
  };

  return (
    <>
      <div className="picture__buttons switch">
        <button aria-pressed={!closed} onClick={() => setClosed(false)}>Open</button>
        <button aria-pressed={closed} onClick={() => setClosed(true)}>Done</button>
      </div>
      {msg && <p className="msg" role="status">{msg}</p>}
      {messages === null && <p>Loading…</p>}
      {messages?.length === 0 && !msg && <p>{closed ? 'Nothing marked as done.' : 'No open messages.'}</p>}
      {messages?.map((message) => (
        <section className="card" key={message.id}>
          <h2>{TOPICS[message.topic] ?? message.topic}</h2>
          <p>
            {message.email}<br />
            {message.username ? `Signed in as ${message.username}` : 'Not signed in, so this email address isn’t confirmed'}<br />
            {new Date(message.at).toLocaleString()}
          </p>
          <p className="quote">{message.message}</p>
          <div className="picture__buttons">
            <a className="reply" href={answer(message)}>Reply by email</a>
            <button onClick={() => onPlayer(message.email)}>Find player</button>
            <button disabled={busy} onClick={() => run({ op: 'message-mark', id: message.id, closed: !closed })}>{closed ? 'Open again' : 'Mark as done'}</button>
            <button disabled={busy} onClick={() => { if (window.confirm('Delete this message? This can’t be undone.')) void run({ op: 'message-delete', id: message.id }); }}>Delete</button>
          </div>
        </section>
      ))}
    </>
  );
}
