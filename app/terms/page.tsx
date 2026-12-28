import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { legal, legalReady } from '../../lib/legal';
import Legal, { type Section } from '../Legal';

export const metadata: Metadata = { title: 'Terms of use' };

const SECTIONS: Section[] = [
  {
    title: 'Your account',
    list: [
      `You must be at least ${legal.minimumAge} to make an account. If you’re under 18, you need a parent or guardian’s permission.`,
      'Use an email address that belongs to you, and keep your password to yourself.',
      'Don’t sell, share or give away your account.',
      'Tell us straight away if you think someone else is using your account.',
    ],
  },
  {
    title: 'Playing fair',
    text: ['When you use our services, don’t:'],
    list: [
      'cheat, or use bots, hacks or bugs to get an unfair advantage',
      'bully, threaten or harass anyone',
      'use a username or picture that is hateful, sexual, illegal or pretends to be someone else',
      'try to get into other people’s accounts, or into parts of our systems you’re not allowed to use',
      'attack, overload or disrupt our services',
      'copy, sell or share our games without our permission, unless the law allows it',
    ],
  },
  {
    title: 'Our games and content',
    text: ['We own our games, website, launcher, names and artwork, or have permission to use them. While you follow these terms, you can use them for your own personal, non-commercial enjoyment.'],
  },
  {
    title: 'Your content',
    text: ['You still own any picture you upload. You give us permission to store, resize and show it as part of running our services, and that permission ends when you remove it or delete your account. Only upload pictures you have the right to use.'],
  },
  {
    title: 'Early versions',
    text: ['Some of our games and features may be released before they’re finished. They can have bugs, change a lot or be stopped, and progress may sometimes be reset. We’ll try to give you notice before a planned reset.'],
  },
  {
    title: 'In-game items and currency',
    text: ['In-game items and currency are for use in our games only. You can’t swap them for real money, or sell or trade them outside the game. This doesn’t limit your rights under the Australian Consumer Law for anything you pay for.'],
  },
  {
    title: 'Changes to our services',
    text: ['We may update, change or stop parts of our services. If a change takes away something you’ve paid for, we’ll give you reasonable notice where we can, along with any refund or other remedy the law gives you.'],
  },
  {
    title: 'If you break these terms',
    text: [
      'We may remove content, or limit, suspend or close your account, if you seriously or repeatedly break these terms. What we do will depend on how serious it is.',
      'We’ll tell you why unless there’s a legal or safety reason not to. If you think we got it wrong, email us and we’ll review it.',
    ],
  },
  {
    title: 'Closing your account',
    text: ['You can delete your account at any time in your account settings. This is permanent, and you’ll lose your progress, items and access to your library.'],
  },
  {
    title: 'Your legal rights',
    text: [
      'You have rights under the Australian Consumer Law and other laws that can’t be taken away by an agreement. Nothing in these terms excludes, restricts or changes those rights.',
      'Apart from those rights, we don’t promise that our services will always be available or free of errors. As far as the law allows, we aren’t responsible for losses that we didn’t cause, or that neither of us could reasonably have expected.',
    ],
  },
  {
    title: 'Which law applies',
    text: [`These terms are governed by the laws of ${legal.state}, Australia. If you live somewhere else, you keep any rights your local law gives you.`],
  },
  {
    title: 'Changes to these terms',
    text: ['We may update these terms. If a change affects your rights in an important way, we’ll tell you on the website or by email before it starts. If you don’t agree with it, you can stop using our services and delete your account.'],
  },
];

export default function Terms() {
  if (!legalReady) notFound();
  return (
    <Legal
      title="Terms of use"
      intro="These terms apply when you use the Twilight Games website, launcher and games. By making an account, you agree to them. In these terms, “we” means the business named under Contact us."
      sections={SECTIONS}
    />
  );
}
