import { NextResponse } from 'next/server';
import { loadNews } from '../../../lib/news';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json({ posts: await loadNews().catch(() => []) });
}
