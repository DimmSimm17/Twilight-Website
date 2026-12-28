import type { Metadata } from 'next';
import { posts } from '../../lib/news';
import T from '../T';
import PostDate from './PostDate';

export const metadata: Metadata = { title: 'News', description: 'Updates from Twilight Games.' };

export default function News() {
  const sorted = [...posts].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <main className="wrap page page--text">
      <h1><T>News</T></h1>
      {sorted.length === 0 && <p className="lead"><T>No news yet. Check back soon.</T></p>}
      {sorted.map((post) => (
        <article className="post" id={post.id} key={post.id}>
          <PostDate date={post.date} />
          <h2><T>{post.title}</T></h2>
          {post.image && <img src={post.image} alt="" />}
          {post.text.map((text) => <p key={text}><T>{text}</T></p>)}
        </article>
      ))}
    </main>
  );
}
