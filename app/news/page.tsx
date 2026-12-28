import type { Metadata } from 'next';
import { loadNews } from '../../lib/news';
import T from '../T';
import PostDate from './PostDate';

export const metadata: Metadata = { title: 'News', description: 'Updates from Twilight Games.' };
export const dynamic = 'force-dynamic';

export default async function News() {
  const posts = await loadNews().catch(() => []);

  return (
    <main className="wrap page page--text">
      <h1><T>News</T></h1>
      {posts.length === 0 && <p className="lead"><T>No news yet. Check back soon.</T></p>}
      {posts.map((post) => (
        <article className="post" id={post.id} key={post.id}>
          <PostDate date={post.posted} />
          <h2><T>{post.title}</T></h2>
          {post.body.split(/\n\s*\n/).map((text, i) => <p key={i}><T>{text}</T></p>)}
        </article>
      ))}
    </main>
  );
}
