import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { catalog, findItem } from '../../../lib/catalog';
import Art from '../../Art';
import JoinLink from '../../JoinLink';
import T from '../../T';

type Props = { params: Promise<{ id: string }> };

const DOWNLOAD_URL = process.env.NEXT_PUBLIC_DOWNLOAD_URL;

export const generateStaticParams = () => catalog.map(({ id }) => ({ id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const item = findItem((await params).id);
  return item ? { title: item.name, description: item.summary } : {};
}

export default async function ItemPage({ params }: Props) {
  const item = findItem((await params).id);
  if (!item) notFound();

  return (
    <main className="wrap page detail">
      <div>
        <h1>{item.name}</h1>
        <p className="lead"><T>{item.summary}</T></p>
        {item.image && <Art item={item} />}
        <p><T>{item.about}</T></p>
        <ul>
          {item.features.map((text) => <li key={text}><T>{text}</T></li>)}
        </ul>
      </div>
      <aside className="buy">
        <strong><T>{item.status}</T></strong>
        {item.kind === 'Game' ? (
          <JoinLink />
        ) : DOWNLOAD_URL ? (
          <a className="cta" href={DOWNLOAD_URL}><T>Download</T></a>
        ) : (
          <>
            <p><T>The download isn’t ready yet. Check back soon.</T></p>
            <JoinLink />
          </>
        )}
      </aside>
    </main>
  );
}
