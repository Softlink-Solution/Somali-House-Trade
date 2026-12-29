'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api, ApiError, API_BASE } from '@/lib/api';
import { tr, readLocale, setLocale, LOCALES, type Locale } from '@/lib/i18n';

type Providers = { google: boolean; discord: boolean };

export default function RegisterPage() {
  const router = useRouter();
  const [locale, setLoc] = useState<Locale>('en');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [providers, setProviders] = useState<Providers>({ google: false, discord: false });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setLoc(readLocale());
    api<Providers>('/auth/providers')
      .then(setProviders)
      .catch(() => setProviders({ google: true, discord: true }));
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
      await api('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, password, locale }),
      });
      router.push('/login?registered=1');
    } catch (err) {
      setError(
        err instanceof ApiError && err.status === 409
          ? tr('auth.error_invalid', locale)
          : tr('auth.error_generic', locale),
      );
    } finally {
      setBusy(false);
    }
  }

  const input =
    'mt-1 w-full rounded-lg border border-navy/15 px-3 py-2 text-navy focus:border-blue focus:outline-none';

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

        <h1 className="font-heading text-xl font-bold text-navy">{tr('auth.signup', locale)}</h1>

        <form onSubmit={submit} className="mt-6 space-y-4">
          <label className="block text-sm font-medium text-navy/80">
            {tr('auth.name', locale)}
            <input required minLength={2} value={name} onChange={(e) => setName(e.target.value)} className={input} />
          </label>
          <label className="block text-sm font-medium text-navy/80">
            {tr('auth.email', locale)}
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={input} />
          </label>
          <label className="block text-sm font-medium text-navy/80">
            {tr('auth.password', locale)}
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={input}
            />
          </label>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-lg bg-gold px-4 py-2.5 font-bold text-navy transition hover:brightness-95 disabled:opacity-50"
          >
            {busy ? '…' : tr('auth.submit.signup', locale)}
          </button>
        </form>

        {(providers.google || providers.discord) && (
          <div className="mt-4 space-y-2">
            <p className="text-center text-xs text-navy/50">{tr('auth.or_divider', locale)}</p>
            {providers.google && (
              <a
                href={`${API_BASE}/auth/social/google`}
                className="block w-full rounded-lg border border-navy/15 px-4 py-2.5 text-center text-sm font-medium text-navy hover:bg-surface"
              >
                {tr('auth.signup', locale)} — Google
              </a>
            )}
            {providers.discord && (
              <a
                href={`${API_BASE}/auth/social/discord`}
                className="block w-full rounded-lg border border-navy/15 px-4 py-2.5 text-center text-sm font-medium text-navy hover:bg-surface"
              >
                {tr('auth.signup', locale)} — Discord
              </a>
            )}
          </div>
        )}

        <p className="mt-6 text-center text-sm text-navy/60">
          {tr('auth.have_account', locale)}{' '}
          <Link href="/login" className="font-semibold text-blue hover:underline">
            {tr('auth.signin', locale)}
          </Link>
        </p>
      </div>
    </main>
  );
}
