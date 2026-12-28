import { supa } from './supabase';

export type Post = { id: string; title: string; body: string; posted: string };

export const loadNews = (): Promise<Post[]> =>
  supa('/rest/v1/news?select=id,title,body,posted&order=created_at.desc&limit=50', undefined, undefined, 'GET');
