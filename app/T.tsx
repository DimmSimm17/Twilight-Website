'use client';

import { useT } from '../lib/i18n';

export default function T({ children }: { children: string }) {
  return <>{useT().t(children)}</>;
}
