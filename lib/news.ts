export type Post = {
  id: string;
  date: string;
  title: string;
  text: string[];
  image?: string;
};

export const posts: Post[] = [
  {
    id: 'new-website',
    date: '2026-12-29',
    title: 'Our website has a new look',
    text: [
      'You can now upload a profile picture, read our news here and find help on the Support page.',
      'The store is still coming soon. We’ll post here when it opens.',
    ],
  },
];
