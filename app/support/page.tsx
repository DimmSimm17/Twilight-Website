import type { Metadata } from 'next';
import Link from 'next/link';
import { legal } from '../../lib/legal';
import T from '../T';
import SupportForm from './SupportForm';

export const metadata: Metadata = { title: 'Support' };

const EMAIL = process.env.NEXT_PUBLIC_SUPPORT_EMAIL || legal.email;

const QUESTIONS = [
  ['I didn’t get my verification code', 'Check your spam folder first. If it isn’t there, choose Resend code.'],
  ['I forgot my password', 'Go to Sign in, enter your email and choose “Forgot password?”. We’ll email you a 6-digit code to set a new one.'],
  ['How do I change my username?', 'Open your account settings. You can change it once every 2 weeks.'],
  ['How do I change my email address?', 'Open your account settings and confirm with your password. You can change it once every 90 days.'],
  ['How do I delete my account?', 'Open your account settings and choose Delete account. It happens straight away and can’t be undone.'],
];

export default function Support() {
  return (
    <main className="wrap page page--text">
      <h1><T>Support</T></h1>
      <p className="lead"><T>Answers to common questions about your Twilight account.</T></p>
      {QUESTIONS.map(([question, answer]) => (
        <details className="faq" key={question}>
          <summary><T>{question}</T></summary>
          <p><T>{answer}</T></p>
        </details>
      ))}
      <section className="contact-form">
        <h2><T>Send us a message</T></h2>
        <SupportForm />
      </section>
      <p className="aside"><T>Is another player breaking the rules?</T> <Link href="/report"><T>Report a player</T></Link></p>
      {EMAIL && (
        <p className="aside"><T>Rather use email?</T> <a href={`mailto:${EMAIL}`}>{EMAIL}</a></p>
      )}
    </main>
  );
}
