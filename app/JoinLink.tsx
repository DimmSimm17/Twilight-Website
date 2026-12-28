'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { auth } from '../lib/auth';
import { useT } from '../lib/i18n';

export default function JoinLink() {
  const { t } = useT();
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    void auth.getUser().then((user) => setSignedIn(!!user));
  }, []);

  return signedIn ? (
    <Link className="cta" href="/account">{t('Account')}</Link>
  ) : (
    <Link className="cta" href="/signin#register">{t('Create an account')}</Link>
  );
}
