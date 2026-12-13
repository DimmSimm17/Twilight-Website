'use client';
import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';
import { auth } from '../../lib/auth';
import './account.css';

const TABS = ['Settings', 'Password and Security'];
export default function Account() {
  const [tab, setTab] = useState(0);
  const [me, setMe] = useState<any>(undefined);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [edit, setEdit] = useState<'name' | 'email' | 'code' | null>(null);
  const [ready, setReady] = useState(false);
  const [newEmail, setNewEmail] = useState('');

  async function call(body: object) {
    setBusy(true);
    setMsg('');
    try {
      const res = await fetch('/v1/auth/account', { method: 'POST', headers: { 'x-web': '1', 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const data = await res.json();
      if (res.ok) return data;
      setMsg(data.error.message);
      if (res.status === 401) setMe(null);
    } catch {
      setMsg('Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    void auth.getUser().then(async (u) => setMe(u ? ((await call({ op: 'get' })) ?? null) : null));
  }, []);

  async function submit(e: FormEvent<HTMLFormElement>, op: string) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = Object.fromEntries(new FormData(form)) as Record<string, string>;
    if (op === 'delete' && f.confirm !== 'DELETE') return setMsg('Type DELETE to confirm.');
    const data = await call({ op, ...f });
    if (!data) return;
    if (op === 'delete') return window.location.assign('/');
    setMe(data);
    if (op === 'password') form.reset();
    setMsg('Saved.');
  }

  async function change(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    if (edit === 'name') {
      if (!(await call({ op: 'username', username: f.username }))) return;
      return window.location.reload();
    }
    if (edit === 'email') {
      if (!(await call({ op: 'email', email: f.email, current: f.current }))) return;
      setNewEmail(f.email);
      setReady(false);
      return setEdit('code');
    }
    const data = await call({ op: 'email-code', email: newEmail, code: f.code });
    if (!data) return;
    setMe(data);
    close();
    setMsg('Saved.');
  }

  const close = () => { setEdit(null); setReady(false); setMsg(''); };
  const nextChange = (last: string | null, days: number) => {
    const next = last ? Date.parse(last) + days * 864e5 : 0;
    return next > Date.now() ? new Date(next).toLocaleDateString() : '';
  };

  if (!me)
    return (
      <main className="acct">
        <p>{me === undefined ? 'Loading…' : msg || 'Sign in to see your account.'}</p>
        {me === null && <Link className="top__signin" href="/signin">Sign in</Link>}
      </main>
    );

  const input = (label: string, name = label, type = 'text', value = '') => (
    <label key={name}>
      {label}
      <input name={name} type={type} defaultValue={value} maxLength={128} />
    </label>
  );
  const locked = (label: string, value: string, kind: 'name' | 'email', until: string) => (
    <label>
      {label}
      <span className="locked">
        <input value={value} readOnly />
        <button type="button" aria-label={`Edit ${label.toLowerCase()}`} disabled={!!until} onClick={() => { setMsg(''); setEdit(kind); }}>✎ Edit</button>
      </span>
      {until && <small>You can change this again on {until}.</small>}
    </label>
  );
  return (
    <main className="acct">
      <nav>
        <strong>{me.username}</strong>
        {TABS.map((name, i) => (
          <button key={name} aria-current={i === tab || undefined} onClick={() => { setTab(i); setMsg(''); }}>{name}</button>
        ))}
      </nav>
      <div>
        <h1>{TABS[tab]}</h1>
        {msg && !edit && <p className="msg" role="status">{msg}</p>}
        {tab === 0 && (
          <>
            <section className="card">
              <h2>Account information</h2>
              <p>ID: {me.id}</p>
              {locked('Display name', me.username, 'name', nextChange(me.nameChangedAt, 14))}
              {locked('Email address', me.email, 'email', nextChange(me.emailChangedAt, 90))}
            </section>
            <form className="card danger" onSubmit={(e) => submit(e, 'delete')}>
              <h2>Delete account</h2>
              <p>This permanently deletes your account straight away. It can’t be undone.</p>
              <div className="grid">{input('Current password', 'current', 'password')}{input('Type DELETE', 'confirm')}</div>
              <button disabled={busy}>Delete account</button>
            </form>
          </>
        )}
        {tab === 1 && (
          <>
            <form className="card" onSubmit={(e) => submit(e, 'password')}>
              <h2>Change password</h2>
              <p>This signs you out on your other devices.</p>
              <div className="grid">{input('Current password', 'current', 'password')}{input('New password', 'password', 'password')}</div>
              <button disabled={busy}>Update password</button>
            </form>
            {['Email codes', 'Authenticator app', 'SMS codes'].map((name) => (
              <section className="card row" key={name}>
                <h2>Two-factor: {name}</h2>
                <button disabled>Coming soon</button>
              </section>
            ))}
          </>
        )}
      </div>
      {edit && (
        <dialog ref={(d) => { if (d && !d.open) d.showModal(); }} onClose={close}>
          <form key={edit} className="modal" onSubmit={change} onChange={(e) => setReady(e.currentTarget.checkValidity())}>
            {edit === 'name' && (
              <>
                <h2>Update your display name</h2>
                <p>After this change, you can’t change it again for 2 weeks.</p>
                <ul>
                  <li>Don’t use your real name, address or phone number.</li>
                  <li>3 to 20 letters, numbers, underscores or single spaces.</li>
                </ul>
                <p>Current display name: <strong>{me.username}</strong></p>
                <label>New display name<input name="username" required minLength={3} maxLength={20} /></label>
                <label className="check"><input type="checkbox" required />I understand I can’t change my name again for 2 weeks.</label>
              </>
            )}
            {edit === 'email' && (
              <>
                <h2>Add your new email address</h2>
                <p>After this change, you can’t change your email again for 90 days.</p>
                <label>New email address<input name="email" type="email" required maxLength={254} /></label>
                <label>Current password<input name="current" type="password" required /></label>
              </>
            )}
            {edit === 'code' && (
              <>
                <h2>Enter your code</h2>
                <p>We sent a 6-digit code to {newEmail}.</p>
                <label>Code<input name="code" inputMode="numeric" required pattern="[0-9]{6}" maxLength={6} /></label>
              </>
            )}
            {msg && <p className="msg" role="alert">{msg}</p>}
            <div className="actions">
              <button type="button" onClick={close}>Cancel</button>
              <button className="primary" disabled={busy || !ready}>Continue</button>
            </div>
          </form>
        </dialog>
      )}
    </main>
  );
}
