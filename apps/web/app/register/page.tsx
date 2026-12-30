'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api, ApiError, API_BASE } from '@/lib/api';
import { tr, readLocale, type Locale } from '@/lib/i18n';
import { AuthShell, AUTH_BUTTON, AUTH_INPUT, AUTH_LABEL, AUTH_LINK, AUTH_SOCIAL } from '@/components/auth-shell';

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

  return (
    <AuthShell locale={locale} onLocale={switchLocale}>
      <h1 className="font-heading text-[26px] font-bold tracking-tight text-ink">{tr('auth.signup', locale)}</h1>

      <form onSubmit={submit} className="mt-6 space-y-4">
        <label className={AUTH_LABEL}>
          {tr('auth.name', locale)}
          <input required minLength={2} value={name} onChange={(e) => setName(e.target.value)} className={AUTH_INPUT} />
        </label>
        <label className={AUTH_LABEL}>
          {tr('auth.email', locale)}
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={AUTH_INPUT} />
        </label>
        <label className={AUTH_LABEL}>
          {tr('auth.password', locale)}
          <input
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={AUTH_INPUT}
          />
        </label>
        {error && <p className="text-sm text-red-text">{error}</p>}
        <button type="submit" disabled={busy} className={AUTH_BUTTON}>
          {busy ? '…' : tr('auth.submit.signup', locale)}
        </button>
      </form>

      {(providers.google || providers.discord) && (
        <div className="mt-5 space-y-3">
          <p className="text-center text-xs text-muted">{tr('auth.or_divider', locale)}</p>
          {providers.google && (
            <a href={`${API_BASE}/auth/social/google`} className={AUTH_SOCIAL}>
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#F2F4F7] text-xs font-bold text-ink">G</span>
              {tr('auth.signup', locale)} — Google
            </a>
          )}
          {providers.discord && (
            <a href={`${API_BASE}/auth/social/discord`} className={AUTH_SOCIAL}>
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#5865F2] text-xs font-bold text-white">D</span>
              {tr('auth.signup', locale)} — Discord
            </a>
          )}
        </div>
      )}

      <p className="mt-6 text-center text-sm text-muted">
        {tr('auth.have_account', locale)}{' '}
        <Link href="/login" className={AUTH_LINK}>
          {tr('auth.signin', locale)}
        </Link>
      </p>
    </AuthShell>
  );
}
