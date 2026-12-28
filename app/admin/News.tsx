'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { Post } from '../../lib/news';
import { ask, day, problem } from './api';

export default function News() {
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [id, setId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const form = useRef<HTMLFormElement>(null);

  const load = async () => setPosts((await (await fetch('/v1/news', { cache: 'no-store' })).json()).posts);
  useEffect(() => { load().catch(() => setPosts([])); }, []);

  function edit(post: Post | null) {
    setId(post?.id ?? null);
    setTitle(post?.title ?? '');
    setBody(post?.body ?? '');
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
    void run({ op: 'news-save', id, title, body }, id ? 'Changes saved.' : 'Posted.');
  }

  return (
    <>
      {msg && <p className="msg" role="status">{msg}</p>}
      <form className="card" ref={form} onSubmit={save}>
        <h2>{id ? 'Edit post' : 'New post'}</h2>
        <label>Title<input value={title} maxLength={120} required onChange={(e) => setTitle(e.target.value)} /></label>
        <label>Text<textarea value={body} maxLength={10000} rows={7} required onChange={(e) => setBody(e.target.value)} /></label>
        <p>Leave an empty line to start a new paragraph.</p>
        <div className="picture__buttons">
          <button disabled={busy}>{id ? 'Save changes' : 'Post'}</button>
          {id && <button type="button" disabled={busy} onClick={() => edit(null)}>Cancel</button>}
        </div>
      </form>
      {posts === null && <p>Loading…</p>}
      {posts?.map((post) => (
        <section className="card" key={post.id}>
          <h2>{post.title}</h2>
          <p>{day(post.posted)}</p>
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
