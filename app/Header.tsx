'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { auth } from '../lib/auth';
import { LANGS, useT } from '../lib/i18n';

// The launcher installer's address, set in Vercel.
const DOWNLOAD_URL = process.env.NEXT_PUBLIC_DOWNLOAD_URL;

const STORE_URL = 'https://store.twilightlauncher.com';

export default function Header() {
  const { lang, setLang, t } = useT();
  const path = usePathname();
  const [user, setUser] = useState<{ username: string; avatar?: string | null } | null | undefined>(undefined); // undefined = still checking
  const [open, setOpen] = useState<'lang' | 'user' | null>(null);

  useEffect(() => { setOpen(null);
    const known = auth.remembered();
    if (known) setUser(known);
    void auth.getUser().then(setUser);
  }, [path]);
  useEffect(() => {
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !(e.target as Element).closest('.top'))
        setOpen(null);
    };
    document.addEventListener('click', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('click', close);
      document.removeEventListener('keydown', close);
    };
  }, []);

  const toggle = (m: 'lang' | 'user') => setOpen(open === m ? null : m);

  return (
    <>
    <nav className="nav">
      <div className="nav__brand">
        <button className="top__btn" aria-label="Twilight menu">
          <img src="/logo.png" alt="" width="64" height="32" />
          <span aria-hidden="true">▾</span>
        </button>
        <div className="nav__drop">
          <strong>{t('Discover')}</strong>
          <a href={STORE_URL}>Twilight Games Store</a>
        </div>
      </div>
      <a className="nav__store" href={STORE_URL}>{t('Store')}</a>
    </nav>
    <header className="top">
      <div className="top__item">
        <button className="top__btn" aria-label={t('Language')} aria-expanded={open === 'lang'} onClick={() => toggle('lang')}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
            <path d="M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18" />
          </svg>
        </button>
        {open === 'lang' && (
          <div className="menu">
            {LANGS.map((name, i) => (
              <button key={name} aria-current={i === lang || undefined} onClick={() => { setLang(i); setOpen(null); }}>
                {name}
              </button>
            ))}
          </div>
        )}
      </div>
      {user ? (
        <div className="top__item">
          <button className="top__btn" aria-expanded={open === 'user'} onClick={() => toggle('user')}>
            <span className="avatar">{user.avatar ? <img src={user.avatar} alt="" /> : user.username[0]?.toUpperCase()}</span>
            {user.username}
          </button>
          {open === 'user' && (
            <div className="menu">
              <Link href="/account" onClick={() => setOpen(null)}>{t('Account')}</Link>
              <button onClick={async () => { await auth.signOut(); setUser(null); setOpen(null); }}>
                {t('Sign Out')}
              </button>
            </div>
          )}
        </div>
      ) : user === undefined ? (
        <span className="top__wait" aria-hidden="true" />
      ) : (
        <Link className="top__signin" href="/signin">{t('Sign in')}</Link>
      )}
      {DOWNLOAD_URL ? (
        <a className="top__signin" href={DOWNLOAD_URL}>{t('Download')}</a>
      ) : (
        <button className="top__signin" disabled title="Coming soon">{t('Download')}</button>
      )}
    </header>
    </>
  );
}
