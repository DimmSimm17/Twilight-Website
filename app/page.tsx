'use client';

import { useT } from '../lib/i18n';

export default function Home() {
  const { t } = useT();
  return (
    <main className="hero">
      <div>
        <p className="brand">Twilight Games</p>
        <h1>{t('Store coming soon')}</h1>
        <div className="bar" aria-hidden="true" />
        <p className="sub">{t('We’re getting everything ready. Check back soon.')}</p>
      </div>
      <footer className="footer">&copy; {new Date().getFullYear()} Twilight Games</footer>
    </main>
  );
}
