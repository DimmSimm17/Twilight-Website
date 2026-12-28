'use client';

import { useState, type FormEvent } from 'react';
import { useT } from '../../lib/i18n';

type Setup = { id: string; qr: string; secret: string };
type Props = { on: boolean; busy: boolean; call: (body: object) => Promise<any>; onDone: (me: any, message: string) => void };

export default function Authenticator({ on, busy, call, onDone }: Props) {
  const { t } = useT();
  const [setup, setSetup] = useState<Setup | null>(null);
  const [leaving, setLeaving] = useState(false);
  const [code, setCode] = useState('');

  const reset = () => { setSetup(null); setLeaving(false); setCode(''); };

  async function start() {
    const data = await call({ op: 'mfa-start' });
    if (data) setSetup(data);
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    const data = await call(setup ? { op: 'mfa-confirm', id: setup.id, code } : { op: 'mfa-off', code });
    setCode('');
    if (!data) return;
    reset();
    onDone(data, setup ? 'Authenticator app turned on.' : 'Authenticator app turned off.');
  }

  return (
    <section className="card">
      <h2>{t('Two-factor: Authenticator app')}</h2>
      <p>{t(on ? 'On. You need a code from your app to sign in on this website.' : 'Use a code from an app like Google Authenticator when you sign in on this website.')}</p>
      {setup && (
        <>
          <p>{t('Scan this with your authenticator app, or type in the key.')}</p>
          <img className="qr" src={setup.qr.startsWith('data:') ? setup.qr : `data:image/svg+xml;utf8,${encodeURIComponent(setup.qr)}`} alt={t('QR code')} width={180} height={180} />
          <code>{setup.secret}</code>
        </>
      )}
      {(setup || leaving) ? (
        <form className="codeform" onSubmit={submit}>
          <label>
            {t('6-digit code from your app')}
            <input value={code} inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} />
          </label>
          <div className="picture__buttons">
            <button disabled={busy}>{t(setup ? 'Turn on' : 'Turn off')}</button>
            <button type="button" disabled={busy} onClick={reset}>{t('Cancel')}</button>
          </div>
        </form>
      ) : (
        <button type="button" disabled={busy} onClick={on ? () => setLeaving(true) : start}>{t(on ? 'Turn off' : 'Set up')}</button>
      )}
    </section>
  );
}
