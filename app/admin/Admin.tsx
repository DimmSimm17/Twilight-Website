'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import '../account/account.css';
import T from '../T';
import BannerForm from './BannerForm';
import History from './History';
import Messages from './Messages';
import News from './News';
import Overview from './Overview';
import Players from './Players';
import Reports from './Reports';
import { ask } from './api';

type State = { admin: boolean; verified: boolean; hasApp: boolean };

const TABS = ['Overview', 'Reports', 'Messages', 'Players', 'News', 'Banner', 'History'];

export default function Admin() {
  const [state, setState] = useState<State | null | undefined>(undefined);
  const [tab, setTab] = useState('Overview');
  const [wanted, setWanted] = useState('');

  useEffect(() => {
    ask<State>({ op: 'state' }).then(setState, () => setState(null));
  }, []);

  const show = (search: string) => { setWanted(search); setTab('Players'); };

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
        {TABS.map((name) => (
          <button key={name} aria-current={name === tab || undefined} onClick={() => { setWanted(''); setTab(name); }}>{name}</button>
        ))}
      </nav>
      <div>
        <h1>{tab}</h1>
        {tab === 'Overview' && <Overview onOpen={setTab} />}
        {tab === 'Reports' && <Reports onPlayer={show} />}
        {tab === 'Messages' && <Messages onPlayer={show} />}
        {tab === 'Players' && <Players key={wanted} start={wanted} />}
        {tab === 'News' && <News />}
        {tab === 'Banner' && <BannerForm />}
        {tab === 'History' && <History />}
      </div>
    </main>
  );
}
