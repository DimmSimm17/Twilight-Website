'use client';
import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';
import { auth } from '../../lib/auth';
import './account.css';

const TABS = ['Settings', 'Linked Accounts', 'Password and Security'];
const PERSONAL = ['First name', 'Last name', 'Address line 1', 'Address line 2', 'City', 'Region', 'Postal code'];
const COMPANY = ['Company name', 'VAT number', 'Company address line 1', 'Company address line 2', 'Company city', 'Company region', 'Company postal code'];

export default function Account() {
  const [tab, setTab] = useState(0);
  const [me, setMe] = useState<any>(undefined);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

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
    const data = await call(op === 'details' ? { op, details: { ...me.details, ...f } } : { op, ...f });
    if (!data) return;
    if (op === 'delete' || op === 'username') return window.location.assign(op === 'delete' ? '/' : '/account');
    setMe(data);
    if (op === 'password') form.reset();
    setMsg('Saved.');
  }

  function download() {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(me, null, 2)], { type: 'application/json' }));
    a.download = 'twilight-account.json';
    a.click();
    URL.revokeObjectURL(a.href);
  }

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
  const details = (title: string, note: string, fields: string[]) => (
    <form className="card" onSubmit={(e) => submit(e, 'details')}>
      <h2>{title}</h2>
      <p>{note}</p>
      <div className="grid">{fields.map((x) => input(x, x, 'text', me.details[x]))}</div>
      <button disabled={busy}>Save changes</button>
    </form>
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
        {msg && <p className="msg" role="status">{msg}</p>}
        {tab === 0 && (
          <>
            <form className="card" onSubmit={(e) => submit(e, 'username')}>
              <h2>Account information</h2>
              <p>ID: {me.id}<br />Email: {me.email}</p>
              {input('Display name', 'username', 'text', me.username)}
              <button disabled={busy}>Change name</button>
            </form>
            {details('Personal details', 'Private. Other players can’t see these.', PERSONAL)}
            {details('Company', 'Optional, for business receipts.', COMPANY)}
            <section className="card">
              <h2>Download account data</h2>
              <p>Get a copy of your account details as a file.</p>
              <button onClick={download}>Download</button>
            </section>
            <form className="card danger" onSubmit={(e) => submit(e, 'delete')}>
              <h2>Delete account</h2>
              <p>This permanently deletes your account straight away. It can’t be undone.</p>
              <div className="grid">{input('Current password', 'current', 'password')}{input('Type DELETE', 'confirm')}</div>
              <button disabled={busy}>Delete account</button>
            </form>
          </>
        )}
        {tab === 1 && ['Google', 'Discord', 'Xbox', 'GitHub', 'Apple'].map((name) => (
          <section className="card row" key={name}>
            <h2>{name}</h2>
            <button disabled>Coming soon</button>
          </section>
        ))}
        {tab === 2 && (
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
    </main>
  );
}
