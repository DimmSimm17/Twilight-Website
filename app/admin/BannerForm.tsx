'use client';

import { useEffect, useState, type FormEvent } from 'react';
import type { BannerData } from '../Banner';
import { ask, problem } from './api';

type Saved = BannerData & { active: boolean };

export default function BannerForm() {
  const [banner, setBanner] = useState<Saved | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    ask<{ data: Saved }>({ op: 'banner' }).then((r) => setBanner(r.data), (e) => setMsg(problem(e)));
  }, []);

  async function save(active: boolean) {
    if (!banner) return;
    if (active && !banner.message.trim()) return setMsg('Type a message first.');
    setBusy(true);
    setMsg('');
    try {
      const next = { ...banner, message: banner.message.trim(), active };
      await ask({ op: 'banner-save', ...next });
      setBanner(next);
      window.dispatchEvent(new CustomEvent('tw-banner', { detail: active ? { message: next.message, tone: next.tone } : null }));
      setMsg(active ? 'The banner is on. Everyone sees it within about a minute.' : 'The banner is off.');
    } catch (e) {
      setMsg(problem(e));
    } finally {
      setBusy(false);
    }
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    void save(true);
  }

  return (
    <>
      {msg && <p className="msg" role="status">{msg}</p>}
      {banner && (
        <form className="card" onSubmit={submit}>
          <h2>{banner.active ? 'The banner is on' : 'The banner is off'}</h2>
          <p>It shows across the top of every page.</p>
          <label>Message<input value={banner.message} maxLength={200} onChange={(e) => setBanner({ ...banner, message: e.target.value })} /></label>
          <label>
            Colour
            <select value={banner.tone} onChange={(e) => setBanner({ ...banner, tone: e.target.value === 'warning' ? 'warning' : 'info' })}>
              <option value="info">Purple, for news</option>
              <option value="warning">Yellow, for problems</option>
            </select>
          </label>
          <div className="picture__buttons">
            <button disabled={busy}>{banner.active ? 'Update banner' : 'Turn on'}</button>
            {banner.active && <button type="button" disabled={busy} onClick={() => save(false)}>Turn off</button>}
          </div>
        </form>
      )}
    </>
  );
}
