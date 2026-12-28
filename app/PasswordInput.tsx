'use client';

import { useState, type InputHTMLAttributes } from 'react';
import { useT } from '../lib/i18n';

export default function PasswordInput(props: InputHTMLAttributes<HTMLInputElement>) {
  const { t } = useT();
  const [shown, setShown] = useState(false);

  return (
    <span className="pw">
      <input {...props} type={shown ? 'text' : 'password'} />
      <button
        type="button"
        className="pw__btn"
        aria-label={t(shown ? 'Hide password' : 'Show password')}
        title={t(shown ? 'Hide password' : 'Show password')}
        onClick={() => setShown(!shown)}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
          <path d="M2 12c3-5 6-7 10-7s7 2 10 7c-3 5-6 7-10 7s-7-2-10-7z" />
          <circle cx="12" cy="12" r="3" />
          {shown && <path d="M4 20 20 4" />}
        </svg>
      </button>
    </span>
  );
}
