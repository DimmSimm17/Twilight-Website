export type Item = {
  id: string;
  name: string;
  kind: 'Game' | 'App';
  status: string;
  summary: string;
  about: string;
  features: string[];
  image?: string;
};

export const catalog: Item[] = [
  {
    id: 'launcher',
    name: 'Twilight Launcher',
    kind: 'App',
    status: 'Free',
    summary: 'Your library, your friends and your profile in one place.',
    about: 'The launcher is where you open your Twilight games. Sign in with the same account you use on this website.',
    features: [
      'Every game you own or have been invited to',
      'Add friends by username and see your requests',
      'One username and picture for your whole account',
    ],
  },
];

export const findItem = (id: string) => catalog.find((item) => item.id === id);
