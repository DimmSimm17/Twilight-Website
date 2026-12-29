'use client';

import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';
import { auth } from '../../lib/auth';
import { REASONS } from '../../lib/contact';
import { useT } from '../../lib/i18n';
import { problem, send } from '../../lib/send';

export default function ReportForm() {
  const { t } = useT();
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    void auth.getUser().then((user) => setSignedIn(!!user));
  }, []);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const f = new FormData(e.currentTarget);
    setBusy(true);
    setError('');
    try {
      await send('contact', { op: 'report', player: f.get('player'), reason: f.get('reason'), text: f.get('text') });
      setSent(true);
    } catch (e) {
      setError(problem(e));
    } finally {
      setBusy(false);
    }
  }

  if (signedIn === null) return <p>{t('Loading…')}</p>;
  if (!signedIn)
    return (
      <div className="form">
        <p>{t('Sign in to report a player.')}</p>
        <Link className="cta" href="/signin">{t('Sign in')}</Link>
      </div>
    );
  if (sent)
    return (
      <div className="form" role="status">
        <p>{t('Thanks, your report has been sent. We’ll look into it.')}</p>
        <button className="cta" onClick={() => setSent(false)}>{t('Report someone else')}</button>
      </div>
    );

  return (
    <form className="form" onSubmit={submit}>
      <label>{t('Their username')}<input name="player" maxLength={20} autoComplete="off" required /></label>
      <label>
        {t('What’s wrong?')}
        <select name="reason" defaultValue="" required>
          <option value="" disabled>{t('Choose a reason')}</option>
          {Object.entries(REASONS).map(([id, label]) => <option key={id} value={id}>{t(label)}</option>)}
        </select>
      </label>
      <label>{t('What happened? (optional)')}<textarea name="text" rows={5} maxLength={1000} /></label>
      {error && <p className="form__error" role="alert">{t(error)}</p>}
      <button className="cta" disabled={busy}>{t(busy ? 'Please wait…' : 'Send report')}</button>
    </form>
  );
}
