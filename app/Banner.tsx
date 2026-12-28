'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

export type BannerData = { message: string; tone: 'info' | 'warning' };

export default function Banner() {
  const path = usePathname();
  const [banner, setBanner] = useState<BannerData | null>(null);

  useEffect(() => {
    const load = () =>
      fetch('/v1/banner')
        .then((res) => res.json())
        .then((data) => setBanner(data.banner))
        .catch(() => undefined);
    void load();
    const timer = setInterval(load, 60000);
    return () => clearInterval(timer);
  }, [path]);

  useEffect(() => {
    const update = (e: Event) => setBanner((e as CustomEvent<BannerData | null>).detail);
    window.addEventListener('tw-banner', update);
    return () => window.removeEventListener('tw-banner', update);
  }, []);

  if (!banner) return null;
  return <p className={`banner banner--${banner.tone}`} role="status">{banner.message}</p>;
}
