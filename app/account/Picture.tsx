'use client';

import { useRef, type ChangeEvent } from 'react';
import { useT } from '../../lib/i18n';

type Props = {
  name: string;
  avatar?: string | null;
  busy: boolean;
  onSave: (image: string | null) => void;
  onError: (message: string) => void;
};

async function shrink(file: File) {
  const picture = await createImageBitmap(file);
  const side = Math.min(picture.width, picture.height);
  const canvas = document.createElement('canvas');
  const brush = canvas.getContext('2d');
  if (!brush) throw new Error('canvas');

  for (const size of [256, 192, 128]) {
    canvas.width = canvas.height = size;
    brush.fillStyle = '#17181e';
    brush.fillRect(0, 0, size, size);
    brush.drawImage(picture, (picture.width - side) / 2, (picture.height - side) / 2, side, side, 0, 0, size, size);
    for (const quality of [0.9, 0.75, 0.6]) {
      const image = canvas.toDataURL('image/jpeg', quality);
      if (image.length <= 60000) return image;
    }
  }
  throw new Error('size');
}

export default function Picture({ name, avatar, busy, onSave, onError }: Props) {
  const { t } = useT();
  const picker = useRef<HTMLInputElement>(null);

  async function pick(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      onSave(await shrink(file));
    } catch {
      onError('That picture can’t be used.');
    }
  }

  return (
    <section className="card">
      <h2>{t('Profile picture')}</h2>
      <div className="picture">
        <span className="avatar picture__image">{avatar ? <img src={avatar} alt="" /> : name[0]?.toUpperCase()}</span>
        <div className="picture__buttons">
          <button type="button" disabled={busy} onClick={() => picker.current?.click()}>
            {t(avatar ? 'Change picture' : 'Upload picture')}
          </button>
          {avatar && <button type="button" disabled={busy} onClick={() => onSave(null)}>{t('Remove picture')}</button>}
        </div>
      </div>
      <p>{t('Shown on the website and in the launcher. Pictures are cropped to a square.')}</p>
      <input ref={picker} type="file" accept="image/*" hidden onChange={pick} />
    </section>
  );
}
