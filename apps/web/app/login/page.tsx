'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api, ApiError, API_BASE } from '@/lib/api';
import { tr, readLocale, setLocale, LOCALES, type Locale } from '@/lib/i18n';

type Providers = { google: boolean; discord: boolean };

export default function LoginPage() {
  const router = useRouter();
  const [locale, setLoc] = useState<Locale>('en');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [twoFactorToken, setTwoFactorToken] = useState<string | null>(null);
  const [providers, setProviders] = useState<Providers>({ google: false, discord: false });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setLoc(readLocale());
    api<Providers>('/auth/providers')
      .then(setProviders)
      .catch(() => setProviders({ google: true, discord: true }));
    const params = new URLSearchParams(window.location.search);
    const err = params.get('error');
    if (err) setError(tr('auth.error_generic'));
    const tft = params.get('twoFactorToken');
    if (tft) setTwoFactorToken(tft);
  }, []);

  function switchLocale(l: Locale) {
    setLocale(l);
    setLoc(l);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (twoFactorToken) {
        await api('/auth/2fa/verify', {
          method: 'POST',
          body: JSON.stringify({ twoFactorToken, code }),
        });
      } else {
        const res = await api<{ twoFactorRequired: boolean; twoFactorToken?: string }>(
          '/auth/login',
          { method: 'POST', body: JSON.stringify({ email, password }) },
        );
        if (res.twoFactorRequired && res.twoFactorToken) {
          setTwoFactorToken(res.twoFactorToken);
          return;
        }
      }
      router.push('/dashboard');
      router.refresh();
    } catch (err) {
      setError(
        err instanceof ApiError && err.status === 401
          ? tr('auth.error_invalid')
          : tr('auth.error_generic'),
      );
    } finally {
 setBusy(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <div className="w-full max-w-md rounded-2xl border border-navy/10 bg-white p-8 shadow-sm">
        <div className="mb-6 flex items-center justify-between">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/logo.png" alt="Somali Trade House" className="h-12 w-auto" />
          <div className="flex gap-1 text-xs">
            {LOCALES.map((l) => (
              <button
                key={l}
                onClick={() => switchLocale(l)}
                className={`rounded px-2 py-1 uppercase ${locale === l ? 'bg-navy text-white' : 'bg-surface text-navy/60'}`}
              >
                {l}
              </button>
            ))}
          </div>
        </div>

        <h1 className="font-heading text-xl font-bold text-navy">{tr('auth.signin', locale)}</h1>

        <form onSubmit={submit} className="mt-6 space-y-4">
          {!twoFactorToken && (
            <>
              <label className="block text-sm font-medium text-navy/80">
                {tr('auth.email', locale)}
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-navy/15 px-3 py-2 text-navy focus:border-blue focus:outline-none"
                />
              </label>
              <label className="block text-sm font-medium text-navy/80">
                {tr('auth.password', locale)}
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-navy/15 px-3 py-2 text-navy focus:border-blue focus:outline-none"
                />
              </label>
            </>
          )}

          {twoFactorToken && (
            <>
              <p className="text-sm text-navy/70">{tr('auth.twofactor_hint', locale)}</p>
              <label className="block text-sm font-medium text-navy/80">
                {tr('auth.twofactor', locale)}
                <input
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-navy/15 px-3 py-2 text-navy focus:border-blue focus:outline-none"
                />
              </label>
            </>
          )}

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-lg bg-gold px-4 py-2.5 font-bold text-navy transition hover:brightness-95 disabled:opacity-50"
          >
            {busy ? '…' : twoFactorToken ? tr('auth.verify', locale) : tr('auth.submit.signin', locale)}
          </button>
        </form>

        {(providers.google || providers.discord) && !twoFactorToken && (
          <div className="mt-4 space-y-2">
            {providers.google && (
              <a
                href={`${API_BASE}/auth/social/google`}
                className="block w-full rounded-lg border border-navy/15 px-4 py-2.5 text-center text-sm font-medium text-navy hover:bg-surface"
              >
                {tr('auth.signin', locale)} — Google
              </a>
            )}
            {providers.discord && (
              <a
                href={`${API_BASE}/auth/social/discord`}
                className="block w-full rounded-lg border border-navy/15 px-4 py-2.5 text-center text-sm font-medium text-navy hover:bg-surface"
              >
                {tr('auth.signin', locale)} — Discord
              </a>
            )}
          </div>
        )}

        <p className="mt-6 text-center text-sm text-navy/60">
          {tr('auth.no_account', locale)}{' '}
          <Link href="/register" className="font-semibold text-blue hover:underline">
            {tr('auth.signup', locale)}
          </Link>
        </p>
        <p className="mt-3 text-center text-sm">
          <Link href="/forgot-password" className="font-semibold text-blue hover:underline">
            {tr('auth.forgot', locale)}
          </Link>
        </p>
      </div>
    </main>
  );
}
