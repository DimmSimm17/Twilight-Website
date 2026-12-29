'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { Post } from '../../lib/news';
import { ask, day, problem } from './api';

type AdminPost = Post & { publish_at: string; scheduled: boolean };

const local = (time: number) => {
  const date = new Date(time);
  return new Date(time - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};
const when = (value: string) => new Date(value).toLocaleString(undefined, { dateStyle: 'full', timeStyle: 'short' });

export default function News() {
  const [posts, setPosts] = useState<AdminPost[] | null>(null);
  const [id, setId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [later, setLater] = useState(false);
  const [at, setAt] = useState('');
  const [live, setLive] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const form = useRef<HTMLFormElement>(null);

  const load = async () => setPosts((await ask<{ data: AdminPost[] }>({ op: 'news' })).data);
  useEffect(() => { load().catch((e) => { setPosts([]); setMsg(problem(e)); }); }, []);

  function edit(post: AdminPost | null) {
    setId(post?.id ?? null);
    setTitle(post?.title ?? '');
    setBody(post?.body ?? '');
    setLater(post?.scheduled ?? false);
    setAt(post?.scheduled ? local(Date.parse(post.publish_at)) : '');
    setLive(!!post && !post.scheduled);
    setMsg('');
    if (post) form.current?.scrollIntoView({ block: 'center' });
  }

  async function run(request: object, done: string) {
    setBusy(true);
    setMsg('');
    try {
      await ask(request);
      edit(null);
      setMsg(done);
      await load();
    } catch (e) {
      setMsg(problem(e));
    } finally {
      setBusy(false);
    }
  }

  function save(e: FormEvent) {
    e.preventDefault();
    if (later && !(Date.parse(at) > Date.now())) return setMsg('Choose a time in the future.');
    const time = later ? new Date(at).toISOString() : null;
    void run({ op: 'news-save', id, title, body, at: time }, time ? `Scheduled for ${when(time)}.` : live ? 'Changes saved.' : 'Posted.');
  }

  return (
    <>
      {msg && <p className="msg" role="status">{msg}</p>}
      <form className="card" ref={form} onSubmit={save}>
        <h2>{id ? 'Edit post' : 'New post'}</h2>
        <label>Title<input value={title} maxLength={120} required onChange={(e) => setTitle(e.target.value)} /></label>
        <label>Text<textarea value={body} maxLength={10000} rows={7} required onChange={(e) => setBody(e.target.value)} /></label>
        <p>Leave an empty line to start a new paragraph.</p>
        {!live && (
          <div className="grid">
            <label>
              When
              <select value={later ? 'later' : 'now'} onChange={(e) => { setLater(e.target.value === 'later'); if (!at) setAt(local(Date.now() + 864e5)); }}>
                <option value="now">Post now</option>
                <option value="later">Schedule for later</option>
              </select>
            </label>
            {later && <label>Date and time (your local time)<input type="datetime-local" value={at} min={local(Date.now())} required onChange={(e) => setAt(e.target.value)} /></label>}
          </div>
        )}
        <div className="picture__buttons">
          <button disabled={busy}>{later ? 'Schedule' : live ? 'Save changes' : 'Post'}</button>
          {id && <button type="button" disabled={busy} onClick={() => edit(null)}>Cancel</button>}
        </div>
      </form>
      {posts === null && <p>Loading…</p>}
      {posts?.map((post) => (
        <section className="card" key={post.id}>
          <h2>{post.title}</h2>
          <p>{post.scheduled ? <strong className="soon-tag">Scheduled: {when(post.publish_at)}</strong> : day(post.publish_at)}</p>
          <div className="picture__buttons">
            <button disabled={busy} onClick={() => edit(post)}>Edit</button>
            <button
              disabled={busy}
              onClick={() => { if (window.confirm(`Delete “${post.title}”? This can’t be undone.`)) void run({ op: 'news-delete', id: post.id }, 'Deleted.'); }}
            >
              Delete
            </button>
          </div>
        </section>
      ))}
    </>
  );
}
