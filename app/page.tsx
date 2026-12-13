import Link from "next/link";

export default function Home() {
  return (
    <main className="hero">
      <Link className="signin-link" href="/signin">Sign in</Link>
      <div>
        <p className="brand">Twilight Games</p>
        <h1>Store coming soon</h1>
        <div className="bar" aria-hidden="true" />
        <p className="sub">We&rsquo;re getting everything ready. Check back soon.</p>
      </div>
      <footer className="footer">&copy; {new Date().getFullYear()} Twilight Games</footer>
    </main>
  );
}
