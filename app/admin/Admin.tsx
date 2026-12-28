'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import '../account/account.css';
import T from '../T';
import BannerForm from './BannerForm';
import History from './History';
import News from './News';
import Players from './Players';
import { ask } from './api';

type State = { admin: boolean; verified: boolean; hasApp: boolean };

const TABS = ['News', 'Players', 'Banner', 'History'];

export default function Admin() {
  const [state, setState] = useState<State | null | undefined>(undefined);
  const [tab, setTab] = useState(0);

  useEffect(() => {
    ask<State>({ op: 'state' }).then(setState, () => setState(null));
  }, []);

  if (state === undefined) return <main className="acct"><p>Loading…</p></main>;

  if (!state?.admin)
    return (
      <main className="wrap page page--text">
        <h1><T>We couldn’t find that page</T></h1>
        <p className="lead"><T>The link may be old or typed wrong.</T></p>
        <Link className="cta" href="/"><T>Go to the store</T></Link>
      </main>
    );

  if (!state.verified)
    return (
      <main className="wrap page page--text">
        <h1>One more step</h1>
        <p className="lead">
          {state.hasApp
            ? 'Sign out, then sign in again with the code from your authenticator app.'
            : 'The admin page needs an authenticator app. Turn it on under Password and Security in your account.'}
        </p>
        <Link className="cta" href="/account">Go to your account</Link>
      </main>
    );

  return (
    <main className="acct">
      <nav>
        <strong>Admin</strong>
        {TABS.map((name, i) => (
          <button key={name} aria-current={i === tab || undefined} onClick={() => setTab(i)}>{name}</button>
        ))}
      </nav>
      <div>
        <h1>{TABS[tab]}</h1>
        {tab === 0 && <News />}
        {tab === 1 && <Players />}
        {tab === 2 && <BannerForm />}
        {tab === 3 && <History />}
      </div>
    </main>
  );
}
