import Link from 'next/link';
import { legalReady } from '../lib/legal';
import { socials } from '../lib/socials';
import T from './T';

export default function Footer() {
  return (
    <footer className="foot">
      <div className="wrap socials">
        {socials.map(({ name, url, Icon }) =>
          url ? (
            <a key={name} href={url} target="_blank" rel="noopener noreferrer" aria-label={name} title={name}><Icon /></a>
          ) : (
            <span key={name} role="img" aria-label={name} title={name}><Icon /></span>
          ),
        )}
      </div>
      <div className="wrap foot__in">
        <span>&copy; {new Date().getFullYear()} Twilight Games</span>
        <nav>
          <Link href="/"><T>Store</T></Link>
          <Link href="/news"><T>News</T></Link>
          <Link href="/support"><T>Support</T></Link>
          <Link href="/report"><T>Report a player</T></Link>
          {legalReady && <Link href="/privacy"><T>Privacy policy</T></Link>}
          {legalReady && <Link href="/terms"><T>Terms of use</T></Link>}
        </nav>
      </div>
    </footer>
  );
}
