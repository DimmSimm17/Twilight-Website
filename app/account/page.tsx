'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { auth, type AuthUser } from '../../lib/auth';
import { useT } from '../../lib/i18n';

export default function Account() {
  const { t } = useT();
  const [user, setUser] = useState<AuthUser | null>(null);
  useEffect(() => { void auth.getUser().then(setUser); }, []);
  return (
    <main className="hero">
      <div>
        <h1>{t('Account')}</h1>
        <div className="bar" aria-hidden="true" />
        {user ? (
          <p className="sub">{user.username}<br />{user.email}</p>
        ) : (
          <Link className="top__signin" href="/signin">{t('Sign in')}</Link>
        )}
      </div>
    </main>
  );
}
