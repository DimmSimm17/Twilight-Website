'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useId, useState } from 'react';
import type { FormEvent, InputHTMLAttributes } from 'react';
import type { AuthFailure, AuthUser, Result } from '../../lib/auth';
import {
  isVerificationCode,
  validateEmail,
  validatePassword,
  validateUsername,
} from '../../lib/validation';
import { auth } from '../../lib/auth';
import { useT } from '../../lib/i18n';
import { legalReady } from '../../lib/legal';
import Captcha, { captchaNeeded } from '../Captcha';
import PasswordInput from '../PasswordInput';
import './auth.css';

type View = 'signin' | 'register' | 'verify' | 'forgot' | 'reset' | 'mfa';
type SignInStep = 'email' | 'password';

type FieldProps = {
  label: string;
  error?: string | null;
} & InputHTMLAttributes<HTMLInputElement>;

function Field({ label, error, ...input }: FieldProps) {
  const id = useId();
  const { t } = useT();
  const Input = input.type === 'password' ? PasswordInput : 'input';

  return (
    <div className="field">
      <label className="field__label" htmlFor={id}>
        {t(label)}
      </label>

      <Input
        {...input}
        id={id}
        className={`field__input${error ? ' field__input--invalid' : ''}`}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
      />

      {error && (
        <p
          id={`${id}-error`}
          className="field__hint"
          role="alert"
        >
          {t(error)}
        </p>
      )}
    </div>
  );
}

const TITLES: Record<View, string> = {
  signin: 'Sign in to Twilight',
  register: 'Create your account',
  verify: 'Verify your email',
  forgot: 'Reset your password',
  reset: 'Choose a new password',
  mfa: 'Enter your authenticator code',
};

export default function SignInPage() {
  const router = useRouter();
  const { t } = useT();

  const onSignedIn = (_user: AuthUser) => router.push('/');

  const [view, setView] = useState<View>('signin');
  const [step, setStep] = useState<SignInStep>('email');

  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [code, setCode] = useState('');

  const [captcha, setCaptcha] = useState('');
  const [round, setRound] = useState(0);
  const [app, setApp] = useState('');
  const [wait, setWait] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string | null>>({});

  function go(next: View, message: string | null = null) {
    setView(next);
    if (next === 'verify' || next === 'reset') setWait(60);
    setStep('email');
    setNotice(message);
    setError(null);
    setErrors({});
    setPassword('');
    setConfirm('');
    setCode('');
    setApp('');
  }

  useEffect(() => {
    const open = () => {
      if (window.location.hash === '#register') go('register');
    };
    open();
    window.addEventListener('hashchange', open);
    return () => window.removeEventListener('hashchange', open);
  }, []);

  function hasErrors(found: Record<string, string | null>): boolean {
    setErrors(found);
    return Object.values(found).some(Boolean);
  }

  async function run<T>(
    call: () => Promise<Result<T>>,
    onOk: (data: T) => void,
    onFail?: (failure: AuthFailure) => boolean,
  ) {
    setBusy(true);
    setError(null);

    try {
      const result = await call();

      if (result.ok === true) {
        onOk(result.data);
      } else if (result.ok === false && !onFail?.(result.error)) {
        setError(result.error.message);
      }
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    if (wait === 0) return;
    const timer = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  function resend() {
    if (busy || wait || hasErrors({ email: validateEmail(email) })) return;

    setNotice(null);
    void run(
      () => (view === 'verify' ? auth.resendCode({ email }) : auth.requestPasswordReset({ email })),
      () => {
        setWait(60);
        setNotice(
          view === 'verify'
            ? 'We sent a new code to {email}.'
            : 'If an account exists for {email}, we sent a 6-digit code to it.',
        );
      },
    );
  }

  function submitSignIn(e: FormEvent) {
    e.preventDefault();

    if (busy) return;

    if (step === 'email') {
      if (hasErrors({ email: validateEmail(email) })) return;

      setError(null);
      setNotice(null);
      setStep('password');
      return;
    }

    if (hasErrors({
      password: password ? null : 'Enter your password.',
    })) {
      return;
    }

    void run(
      () => auth.signIn({ email, password }),
      onSignedIn,
      (failure) => {
        if (failure.code === 'mfa_required') {
          go('mfa');
          return true;
        }
        if (failure.code !== 'email_not_verified') return false;

        go('verify', failure.message);
        return true;
      },
    );
  }

  function submitCode(e: FormEvent) {
    e.preventDefault();

    if (busy) return;

    if (hasErrors({ code: isVerificationCode(code) ? null : 'Enter the 6-digit code.' })) return;

    void run(
      () => auth.passCode({ code }),
      onSignedIn,
      (failure) => {
        setCode('');
        if (failure.code !== 'session_expired') return false;

        go('signin');
        return false;
      },
    );
  }

  function submitRegister(e: FormEvent) {
    e.preventDefault();

    if (busy) return;

    if (
      hasErrors({
        username: validateUsername(username),
        email: validateEmail(email),
        password: validatePassword(password),
        confirm: confirm === password ? null : 'Passwords do not match.',
      })
    ) {
      return;
    }

    if (captchaNeeded && !captcha) {
      setError('Wait for the bot check to finish, then try again.');
      return;
    }

    void run(
      () => auth.register({ username, email, password, captcha }),
      () => go('verify', 'We sent a 6-digit code to {email}.'),
    ).then(() => {
      setCaptcha('');
      setRound((n) => n + 1);
    });
  }

  function submitVerify(e: FormEvent) {
    e.preventDefault();

    if (busy) return;

    if (
      hasErrors({
        code: isVerificationCode(code) ? null : 'Enter the 6-digit code.',
      })
    ) {
      return;
    }

    void run(
      () => auth.verifyEmail({ email, code }),
      () => go('signin', 'Email verified. You can now sign in.'),
    );
  }

  function submitForgot(e: FormEvent) {
    e.preventDefault();

    if (busy) return;

    if (hasErrors({ email: validateEmail(email) })) return;

    void run(
      () => auth.requestPasswordReset({ email }),
      () =>
        go(
          'reset',
          'If an account exists for {email}, we sent a 6-digit code to it.',
        ),
    );
  }

  function submitReset(e: FormEvent) {
    e.preventDefault();

    if (busy) return;

    if (
      hasErrors({
        code: isVerificationCode(code) ? null : 'Enter the 6-digit code.',
        password: validatePassword(password),
        confirm: confirm === password ? null : 'Passwords do not match.',
      })
    ) {
      return;
    }

    void run(
      () => auth.resetPassword({ email, code, password, app }),
      () => go('signin', 'Password updated. Sign in with your new password.'),
    );
  }

  const emailField = (
    <Field
      label="Email"
      type="email"
      autoComplete="email"
      value={email}
      error={errors['email']}
      onChange={(e) => setEmail(e.target.value)}
    />
  );

  const codeField = (
    <Field
      label="Verification code"
      inputMode="numeric"
      autoComplete="one-time-code"
      maxLength={6}
      value={code}
      error={errors['code']}
      onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
    />
  );

  const resendButton = (
    <button type="button" className="link" disabled={busy || wait > 0} onClick={resend}>
      {wait > 0 ? t('Resend code in {n}s').replace('{n}', String(wait)) : t('Resend code')}
    </button>
  );

  const submitLabel = (idle: string) =>
    t(busy ? 'Please wait…' : idle);

  return (
    <main className="auth">
      <div className="auth__card">
        <header className="auth__header">
          <img
            className="auth__logo"
            src="/logo.png"
            alt="Twilight"
            draggable={false}
          />

          <h1 className="auth__title">
            {t(TITLES[view])}
          </h1>
        </header>

        {notice && (
          <p className="alert alert--ok" role="status">
            {t(notice).replace('{email}', email.trim())}
          </p>
        )}

        {error && (
          <p className="alert alert--error" role="alert">
            {t(error)}
          </p>
        )}

        {view === 'signin' && (
          <form
            className="auth__fields"
            onSubmit={submitSignIn}
            noValidate
          >
            {step === 'email' ? (
              <Field
                label="Email"
                type="email"
                autoComplete="username"
                autoFocus
                value={email}
                error={errors['email']}
                onChange={(e) => setEmail(e.target.value)}
              />
            ) : (
              <>
                <div className="auth__identity">
                  <span className="auth__identity-email">
                    {email.trim()}
                  </span>

                  <button
                    type="button"
                    className="link"
                    disabled={busy}
                    onClick={() => {
                      setStep('email');
                      setPassword('');
                      setErrors({});
                      setError(null);
                    }}
                  >
                    {t('Change')}
                  </button>
                </div>

                <Field
                  label="Password"
                  type="password"
                  autoComplete="current-password"
                  autoFocus
                  value={password}
                  error={errors['password']}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </>
            )}

            <button
              type="submit"
              className="btn btn--primary"
              disabled={busy}
            >
              {step === 'email'
                ? t('Continue')
                : submitLabel('Sign in')}
            </button>

            <div className="auth__links auth__links--center">
              {step === 'password' && (
                <button
                  type="button"
                  className="link"
                  disabled={busy}
                  onClick={() => go('forgot')}
                >
                  {t('Forgot password?')}
                </button>
              )}

              <span className="muted">
                {t('New here?')}{' '}
                <button
                  type="button"
                  className="link"
                  disabled={busy}
                  onClick={() => go('register')}
                >
                  {t('Create an account')}
                </button>
              </span>
            </div>
          </form>
        )}

        {view === 'mfa' && (
          <form className="auth__fields" onSubmit={submitCode} noValidate>
            <p className="auth__lead">{t('Open your authenticator app and type in the code for Twilight Games.')}</p>

            <Field
              label="6-digit code from your app"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              autoFocus
              value={code}
              error={errors['code']}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
            />

            <button type="submit" className="btn btn--primary" disabled={busy}>
              {submitLabel('Sign in')}
            </button>

            <div className="auth__links auth__links--center">
              <button type="button" className="link" disabled={busy} onClick={() => go('signin')}>
                {t('Back to sign in')}
              </button>
            </div>
          </form>
        )}

        {view === 'register' && (
          <form
            className="auth__fields"
            onSubmit={submitRegister}
            noValidate
          >
            <Field
              label="Username"
              autoComplete="username"
              value={username}
              error={errors['username']}
              onChange={(e) => setUsername(e.target.value)}
            />

            {emailField}

            <div className="auth__row">
              <Field
                label="Password"
                type="password"
                autoComplete="new-password"
                value={password}
                error={errors['password']}
                onChange={(e) => setPassword(e.target.value)}
              />

              <Field
                label="Confirm password"
                type="password"
                autoComplete="new-password"
                value={confirm}
                error={errors['confirm']}
                onChange={(e) => setConfirm(e.target.value)}
              />
            </div>

            <Captcha key={round} onToken={setCaptcha} />

            <button
              type="submit"
              className="btn btn--primary"
              disabled={busy}
            >
              {submitLabel('Create account')}
            </button>

            {legalReady && (
              <p className="agree">
                {t('By creating an account, you agree to our terms. Our privacy policy explains how we use your information.')}{' '}
                <Link href="/terms" target="_blank">{t('Terms of use')}</Link>{' · '}
                <Link href="/privacy" target="_blank">{t('Privacy policy')}</Link>
              </p>
            )}

            <div className="auth__links auth__links--center">
              <button
                type="button"
                className="link"
                disabled={busy}
                onClick={() => go('signin')}
              >
                {t('Already have an account? Sign in')}
              </button>
            </div>
          </form>
        )}

        {view === 'verify' && (
          <form
            className="auth__fields"
            onSubmit={submitVerify}
            noValidate
          >
            {emailField}
            {codeField}

            <button
              type="submit"
              className="btn btn--primary"
              disabled={busy}
            >
              {submitLabel('Verify email')}
            </button>

            <div className="auth__links auth__links--center">
              {resendButton}
              <button
                type="button"
                className="link"
                disabled={busy}
                onClick={() => go('signin')}
              >
                {t('Back to sign in')}
              </button>
            </div>
          </form>
        )}

        {view === 'forgot' && (
          <form
            className="auth__fields"
            onSubmit={submitForgot}
            noValidate
          >
            <p className="auth__lead">
              {t('Enter your email and we will send you a reset code.')}
            </p>

            {emailField}

            <button
              type="submit"
              className="btn btn--primary"
              disabled={busy}
            >
              {submitLabel('Send code')}
            </button>

            <div className="auth__links auth__links--center">
              <button
                type="button"
                className="link"
                disabled={busy}
                onClick={() => go('signin')}
              >
                {t('Back to sign in')}
              </button>
            </div>
          </form>
        )}

        {view === 'reset' && (
          <form
            className="auth__fields"
            onSubmit={submitReset}
            noValidate
          >
            {emailField}
            {codeField}

            <div className="auth__row">
              <Field
                label="New password"
                type="password"
                autoComplete="new-password"
                value={password}
                error={errors['password']}
                onChange={(e) => setPassword(e.target.value)}
              />

              <Field
                label="Confirm new password"
                type="password"
                autoComplete="new-password"
                value={confirm}
                error={errors['confirm']}
                onChange={(e) => setConfirm(e.target.value)}
              />
            </div>

            <Field
              label="Authenticator code (only if you use one)"
              inputMode="numeric"
              autoComplete="off"
              maxLength={6}
              value={app}
              onChange={(e) => setApp(e.target.value.replace(/\D/g, ''))}
            />

            <button
              type="submit"
              className="btn btn--primary"
              disabled={busy}
            >
              {submitLabel('Update password')}
            </button>

            <div className="auth__links auth__links--center">
              {resendButton}
              <button
                type="button"
                className="link"
                disabled={busy}
                onClick={() => go('signin')}
              >
                {t('Back to sign in')}
              </button>
            </div>
          </form>
        )}
      </div>
    </main>
  );
}
