import Link from 'next/link';
import T from './T';

export default function NotFound() {
  return (
    <main className="wrap page page--text">
      <h1><T>We couldn’t find that page</T></h1>
      <p className="lead"><T>The link may be old or typed wrong.</T></p>
      <Link className="cta" href="/"><T>Go to the store</T></Link>
    </main>
  );
}
