'use client';

import { useEffect, useRef } from 'react';

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
const SCRIPT = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

export const captchaNeeded = Boolean(SITE_KEY);

let loading: Promise<any> | null = null;

function load(): Promise<any> {
  return (loading ??= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = SCRIPT;
    script.async = true;
    script.onload = () => resolve((window as any).turnstile);
    script.onerror = () => {
      loading = null;
      script.remove();
      reject(new Error('captcha'));
    };
    document.head.append(script);
  }));
}

export default function Captcha({ onToken }: { onToken: (token: string) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const report = useRef(onToken);
  report.current = onToken;

  useEffect(() => {
    if (!SITE_KEY) return;
    let gone = false;
    let id: string | undefined;
    let widget: any;
    load()
      .then((turnstile) => {
        if (gone || !box.current) return;
        widget = turnstile;
        id = turnstile.render(box.current, {
          sitekey: SITE_KEY,
          theme: 'dark',
          size: box.current.clientWidth < 300 ? 'compact' : 'flexible',
          callback: (token: string) => report.current(token),
          'expired-callback': () => report.current(''),
          'error-callback': () => report.current(''),
        });
      })
      .catch(() => undefined);
    return () => {
      gone = true;
      if (id) widget.remove(id);
    };
  }, []);

  return SITE_KEY ? <div className="captcha" ref={box} /> : null;
}
