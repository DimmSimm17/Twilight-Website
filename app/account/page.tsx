'use client';
import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';
import { auth } from '../../lib/auth';
import { LANGUAGES, useT } from '../../lib/i18n';
import PasswordInput from '../PasswordInput';
import Authenticator from './Authenticator';
import Picture from './Picture';
import './account.css';

const TABS = ['Settings', 'Password and Security'];
export default function Account() {
  const { lang, t } = useT();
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

  async function savePicture(image: string | null) {
    if (await call({ op: 'avatar', image })) window.location.reload();
  }

  async function signOutOthers() {
    if (await call({ op: 'sign-out-others' })) setMsg('Your other devices have been signed out.');
  }

  const close = () => { setEdit(null); setReady(false); setMsg(''); };
  const nextChange = (last: string | null, days: number) => {
    const next = last ? Date.parse(last) + days * 864e5 : 0;
    return next > Date.now() ? new Date(next).toLocaleDateString(lang ? LANGUAGES[lang].code : undefined) : '';
  };

  if (!me)
    return (
      <main className="acct">
        <p>{t(me === undefined ? 'Loading…' : msg || 'Sign in to see your account.')}</p>
        {me === null && <Link className="top__signin" href="/signin">{t('Sign in')}</Link>}
      </main>
    );

  const input = (label: string, name = label, type = 'text', value = '') => (
    <label key={name}>
      {t(label)}
      {type === 'password' ? (
        <PasswordInput name={name} maxLength={128} aria-label={t(label)} autoComplete={name === 'password' ? 'new-password' : 'current-password'} />
      ) : (
        <input name={name} type={type} defaultValue={value} maxLength={128} />
      )}
    </label>
  );
  const locked = (label: string, value: string, kind: 'name' | 'email', until: string) => (
    <label>
      {t(label)}
      <span className="locked">
        <input value={value} readOnly />
        <button type="button" aria-label={t(`Edit ${label.toLowerCase()}`)} disabled={!!until} onClick={() => { setMsg(''); setEdit(kind); }}>✎ {t('Edit')}</button>
      </span>
      {until && <small>{t('You can change this again on {date}.').replace('{date}', until)}</small>}
    </label>
  );
  return (
    <main className="acct">
      <nav>
        <strong>{me.username}</strong>
        {TABS.map((name, i) => (
          <button key={name} aria-current={i === tab || undefined} onClick={() => { setTab(i); setMsg(''); }}>{t(name)}</button>
        ))}
      </nav>
      <div>
        <h1>{t(TABS[tab])}</h1>
        {msg && !edit && <p className="msg" role="status">{t(msg)}</p>}
        {tab === 0 && (
          <>
            <Picture name={me.username} avatar={me.avatar} busy={busy} onSave={savePicture} onError={setMsg} />
            <section className="card">
              <h2>{t('Account information')}</h2>
              <p>ID: {me.id}</p>
              {locked('Display name', me.username, 'name', nextChange(me.nameChangedAt, 14))}
              {locked('Email address', me.email, 'email', nextChange(me.emailChangedAt, 90))}
            </section>
            <form className="card danger" onSubmit={(e) => submit(e, 'delete')}>
              <h2>{t('Delete account')}</h2>
              <p>{t('This permanently deletes your account straight away. It can’t be undone.')}</p>
              <div className="grid">{input('Current password', 'current', 'password')}{input('Type DELETE', 'confirm')}</div>
              <button disabled={busy}>{t('Delete account')}</button>
            </form>
          </>
        )}
        {tab === 1 && (
          <>
            <form className="card" onSubmit={(e) => submit(e, 'password')}>
              <h2>{t('Change password')}</h2>
              <p>{t('This signs you out on your other devices.')}</p>
              <div className="grid">{input('Current password', 'current', 'password')}{input('New password', 'password', 'password')}</div>
              <button disabled={busy}>{t('Update password')}</button>
            </form>
            <section className="card">
              <h2>{t('Signed-in devices')}</h2>
              <p>{t('Lost a device, or used a shared computer? Sign out everywhere except here. It can take up to an hour to finish.')}</p>
              <button type="button" disabled={busy} onClick={signOutOthers}>{t('Sign out other devices')}</button>
            </section>
            <Authenticator on={me.twoFactor} busy={busy} call={call} onDone={(next, message) => { setMe(next); setMsg(message); }} />
            {['Email codes', 'SMS codes'].map((name) => (
              <section className="card row" key={name}>
                <h2>{t(`Two-factor: ${name}`)}</h2>
                <button disabled>{t('Coming soon')}</button>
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
                <h2>{t('Update your display name')}</h2>
                <p>{t('After this change, you can’t change it again for 2 weeks.')}</p>
                <ul>
                  <li>{t('Don’t use your real name, address or phone number.')}</li>
                  <li>{t('Use 3 to 20 letters, numbers, underscores or single spaces.')}</li>
                </ul>
                <p>{t('Current display name:')} <strong>{me.username}</strong></p>
                <label>{t('New display name')}<input name="username" required minLength={3} maxLength={20} /></label>
                <label className="check"><input type="checkbox" required />{t('I understand I can’t change my name again for 2 weeks.')}</label>
              </>
            )}
            {edit === 'email' && (
              <>
                <h2>{t('Add your new email address')}</h2>
                <p>{t('After this change, you can’t change your email again for 90 days.')}</p>
                <label>{t('New email address')}<input name="email" type="email" required maxLength={254} /></label>
                <label>{t('Current password')}<PasswordInput name="current" required aria-label={t('Current password')} autoComplete="current-password" /></label>
              </>
            )}
            {edit === 'code' && (
              <>
                <h2>{t('Enter your code')}</h2>
                <p>{t('We sent a 6-digit code to {email}.').replace('{email}', newEmail)}</p>
                <label>{t('Verification code')}<input name="code" inputMode="numeric" required pattern="[0-9]{6}" maxLength={6} /></label>
              </>
            )}
            {msg && <p className="msg" role="alert">{t(msg)}</p>}
            <div className="actions">
              <button type="button" onClick={close}>{t('Cancel')}</button>
              <button className="primary" disabled={busy || !ready}>{t('Continue')}</button>
            </div>
          </form>
        </dialog>
      )}
    </main>
  );
}
