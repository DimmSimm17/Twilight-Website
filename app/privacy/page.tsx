import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { legal, legalReady } from '../../lib/legal';
import Legal, { type Section } from '../Legal';

export const metadata: Metadata = { title: 'Privacy policy' };

const CAPTCHA = Boolean(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY);

const SECTIONS: Section[] = [
  {
    title: 'What we collect',
    list: [
      'Your email address, username and password. Our account provider stores the password in a scrambled (hashed) form, so we can’t read it.',
      'Your profile picture, if you upload one.',
      'Account dates, such as when you signed up, confirmed your email, last signed in, and last changed your name or email.',
      'Your friends list and friend requests.',
      'Your game library, and your progress, items, stats and settings in our games.',
      'Technical details that our service providers record when you connect, such as your IP address, browser type and the time of your visit.',
      'Messages you send us, and reports you make about other players.',
      'Reports other players make about you.',
      'Notes about any action we take on your account, such as a suspension and the reason for it.',
    ],
    after: 'Please don’t put your real name, address or phone number in your username or profile picture.',
  },
  {
    title: 'How we collect it',
    text: ['Most of it comes from you, when you make an account, change your settings, play our games or contact us. The technical details are recorded automatically when you use the website, the launcher or our games.'],
  },
  {
    title: 'Why we use it',
    list: [
      'To run your account and keep you signed in.',
      'To send you codes and other emails about your account.',
      'To run the launcher and our games, including friends, libraries and saved progress.',
      'To answer you when you ask for help.',
      'To keep our services secure, and to stop cheating, abuse and fraud.',
      'To meet our legal obligations.',
    ],
    after: 'We don’t sell your personal information, and we don’t use it for advertising. If you don’t give us an email address, username and password, we can’t make an account for you.',
  },
  {
    title: 'What other players can see',
    text: ['Other players may see your username and profile picture, and anyone who knows your username can send you a friend request. We don’t show your email address to other players.'],
  },
  {
    title: 'Who we share it with',
    text: [
      'We use other companies to run our services. Supabase stores accounts and game data, and Vercel hosts this website. An email provider delivers our messages.' + (CAPTCHA ? ' Cloudflare checks that new accounts and support messages come from people, not bots, using technical details from your browser and your IP address.' : '') + ' They handle your information so they can provide those services to us.',
      'We may also share information when the law requires it, or when it’s needed to protect someone’s safety or our legal rights.',
      'These companies operate in countries including the United States, so your information may be stored or accessed outside Australia.',
    ],
  },
  {
    title: 'Cookies and browser storage',
    text: ['This website uses a cookie to keep you signed in for up to 30 days, and a short-lived one while you finish signing in with an authenticator app. It also saves your username and language choice in your browser. We don’t use advertising or tracking cookies.'],
  },
  {
    title: 'How long we keep it',
    text: ['We keep your information while you have an account. If you delete your account, your profile, friends list, game data and signed-in support messages are removed from our live database straight away. Copies may stay in backups and security logs for a limited time.'],
  },
  {
    title: 'Keeping it safe',
    text: ['We use encrypted connections and hashed passwords, and we limit who can reach account data. No online service is completely secure, so use a password you don’t use anywhere else. If a data breach is likely to cause you serious harm, we’ll tell you.'],
  },
  {
    title: 'Children and teenagers',
    text: [
      `You must be at least ${legal.minimumAge} to make an account. If you’re under 18, ask a parent or guardian to read this policy with you first.`,
      `If you’re a parent or guardian and think a child under ${legal.minimumAge} has made an account, email us and we’ll delete it.`,
    ],
  },
  {
    title: 'Your choices',
    text: [
      'You can change your username, email address, password and profile picture in your account settings. You can also delete your account there.',
      'Email us if you’d like a copy of the information we hold about you, or want us to correct or delete something. We may need to check that the account is yours first.',
    ],
  },
  {
    title: 'Complaints',
    text: [
      'If you’re unhappy with how we’ve handled your information, email us and tell us what happened. We’ll look into it and aim to reply within 30 days.',
      'If you’re not happy with our answer, you can contact the Office of the Australian Information Commissioner at oaic.gov.au.',
    ],
  },
  {
    title: 'Changes to this policy',
    text: ['If we change this policy, we’ll update this page and the date at the top. If it’s a big change, we’ll also tell you on the website or by email.'],
  },
];

export default function Privacy() {
  if (!legalReady) notFound();
  return (
    <Legal
      title="Privacy policy"
      intro="This policy explains what information Twilight Games collects when you use our website, launcher and games, and what we do with it. In this policy, “we” means Twilight Games."
      sections={SECTIONS}
    />
  );
}
