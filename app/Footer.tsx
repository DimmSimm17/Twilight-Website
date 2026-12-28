import Link from 'next/link';
import T from './T';

export default function Footer() {
  return (
    <footer className="foot">
      <div className="wrap foot__in">
        <span>&copy; {new Date().getFullYear()} Twilight Games</span>
        <nav>
          <Link href="/"><T>Store</T></Link>
          <Link href="/support"><T>Support</T></Link>
        </nav>
      </div>
    </footer>
  );
}
