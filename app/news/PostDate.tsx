'use client';

import { LANGUAGES, useT } from '../../lib/i18n';

export default function PostDate({ date }: { date: string }) {
  const { lang } = useT();
  const options = { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' } as const;
  const code = LANGUAGES[lang].code;
  return <time dateTime={date}>{new Date(date).toLocaleDateString(code === 'en' ? 'en-AU' : code, options)}</time>;
}
