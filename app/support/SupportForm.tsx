'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { auth, type AuthUser } from '../../lib/auth';
import { TOPICS } from '../../lib/contact';
import { useT } from '../../lib/i18n';
import { problem, send } from '../../lib/send';
import Captcha, { captchaNeeded } from '../Captcha';

export default function SupportForm() {
  const { t } = useT();
  const [user, setUser] = useState<AuthUser | null | undefined>(undefined);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [captcha, setCaptcha] = useState('');
  const [round, setRound] = useState(0);

  useEffect(() => {
    void auth.getUser().then(setUser);
  }, []);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    if (!user && captchaNeeded && !captcha) return setError('Wait for the bot check to finish, then try again.');
    const f = new FormData(e.currentTarget);
    setBusy(true);
    setError('');
    try {
      await send('contact', { op: 'message', email: f.get('email'), topic: f.get('topic'), text: f.get('text'), captcha });
      setSent(true);
    } catch (e) {
      setError(problem(e));
    } finally {
      setBusy(false);
      setCaptcha('');
      setRound((n) => n + 1);
    }
  }

  if (user === undefined) return <p>{t('Loading…')}</p>;
  if (sent)
    return (
      <div className="form" role="status">
        <p>{t('Thanks, we’ve got your message. We’ll reply by email.')}</p>
        <button className="cta" onClick={() => setSent(false)}>{t('Send another message')}</button>
      </div>
    );

  return (
    <form className="form" onSubmit={submit}>
      {user ? (
        <p>{t('We’ll reply to {email}.').replace('{email}', user.email)}</p>
      ) : (
        <label>{t('Your email address')}<input name="email" type="email" autoComplete="email" maxLength={254} required /></label>
      )}
      <label>
        {t('What’s it about?')}
        <select name="topic" defaultValue="" required>
          <option value="" disabled>{t('Choose a topic')}</option>
          {Object.entries(TOPICS).map(([id, label]) => <option key={id} value={id}>{t(label)}</option>)}
        </select>
      </label>
      <label>{t('Your message')}<textarea name="text" rows={6} minLength={10} maxLength={3000} required /></label>
      <p>{t('Don’t include your password. We’ll never ask for it.')}</p>
      {!user && <Captcha key={round} onToken={setCaptcha} />}
      {error && <p className="form__error" role="alert">{t(error)}</p>}
      <button className="cta" disabled={busy}>{t(busy ? 'Please wait…' : 'Send message')}</button>
    </form>
  );
}
