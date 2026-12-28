import { ImageResponse } from 'next/og';
import { logo } from '../lib/logo';

export const alt = 'Twilight Games';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function Preview() {
  return new ImageResponse(
    (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '100%',
          height: '100%',
          overflow: 'hidden',
          background: '#0f1014',
        }}
      >
        <img src={await logo()} width={720} height={720} style={{ objectFit: 'contain' }} />
      </div>
    ),
    size,
  );
}
