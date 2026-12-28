import { ImageResponse } from 'next/og';
import { logo } from '../lib/logo';

export const size = { width: 96, height: 96 };
export const contentType = 'image/png';

export default async function Icon() {
  return new ImageResponse(
    (
      <div style={{ display: 'flex', width: '100%', height: '100%', background: '#0f1014', borderRadius: 18 }}>
        <img src={await logo()} width={96} height={96} style={{ objectFit: 'contain' }} />
      </div>
    ),
    size,
  );
}
