'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { auth } from '../lib/auth';
import { LANGS, useT } from '../lib/i18n';

const DOWNLOAD_URL = process.env.NEXT_PUBLIC_DOWNLOAD_URL;

const LINKS = [['/', 'Store'], ['/news', 'News'], ['/support', 'Support']];

export default function Header() {
  const { lang, setLang, t } = useT();
  const path = usePathname();
  const [user, setUser] = useState<{ username: string; avatar?: string | null; admin?: boolean } | null | undefined>(undefined); 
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
      <Link className="nav__logo" href="/"><img src="/logo.png" alt="Twilight Games" width="72" height="36" /></Link>
      {LINKS.map(([href, label]) => (
        <Link key={href} href={href} aria-current={path === href ? 'page' : undefined}>{t(label)}</Link>
      ))}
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
            <span className="top__name">{user.username}</span>
          </button>
          {open === 'user' && (
            <div className="menu">
              <Link href="/account" onClick={() => setOpen(null)}>{t('Account')}</Link>
              {user.admin && <Link href="/admin" onClick={() => setOpen(null)}>Admin</Link>}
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
        <a className="top__signin top__get" href={DOWNLOAD_URL}>{t('Download')}</a>
      ) : (
        <button className="top__signin top__get" disabled title={t('Coming soon')}>{t('Download')}</button>
      )}
    </header>
    </>
  );
}
