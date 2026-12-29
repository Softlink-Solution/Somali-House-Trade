'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api, ApiError, API_BASE } from '@/lib/api';
import { tr, readLocale, type Locale } from '@/lib/i18n';
import { AuthShell, AUTH_BUTTON, AUTH_INPUT, AUTH_LABEL, AUTH_LINK, AUTH_SOCIAL } from '@/components/auth-shell';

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
    <AuthShell locale={locale} onLocale={switchLocale}>
      <h1 className="font-heading text-2xl font-bold text-ink">{tr('auth.signin', locale)}</h1>

      <form onSubmit={submit} className="mt-6 space-y-4">
        {!twoFactorToken && (
          <>
            <label className={AUTH_LABEL}>
              {tr('auth.email', locale)}
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={AUTH_INPUT}
              />
            </label>
            <label className={AUTH_LABEL}>
              {tr('auth.password', locale)}
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={AUTH_INPUT}
              />
            </label>
          </>
        )}

        {twoFactorToken && (
          <>
            <p className="text-sm text-muted">{tr('auth.twofactor_hint', locale)}</p>
            <label className={AUTH_LABEL}>
              {tr('auth.twofactor', locale)}
              <input
                inputMode="numeric"
                autoComplete="one-time-code"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className={AUTH_INPUT}
              />
            </label>
          </>
        )}

        {error && <p className="text-sm text-red-text">{error}</p>}

        <button type="submit" disabled={busy} className={AUTH_BUTTON}>
          {busy ? '…' : twoFactorToken ? tr('auth.verify', locale) : tr('auth.submit.signin', locale)}
        </button>
      </form>

      {(providers.google || providers.discord) && !twoFactorToken && (
        <div className="mt-5 space-y-3">
          <p className="text-center text-xs text-muted">{tr('auth.or_divider', locale)}</p>
          {providers.google && (
            <a href={`${API_BASE}/auth/social/google`} className={AUTH_SOCIAL}>
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#F2F4F7] text-xs font-bold text-ink">G</span>
              {tr('auth.signin', locale)} — Google
            </a>
          )}
          {providers.discord && (
            <a href={`${API_BASE}/auth/social/discord`} className={AUTH_SOCIAL}>
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#5865F2] text-xs font-bold text-white">D</span>
              {tr('auth.signin', locale)} — Discord
            </a>
          )}
        </div>
      )}

      <p className="mt-6 text-center text-sm text-muted">
        {tr('auth.no_account', locale)}{' '}
        <Link href="/register" className={AUTH_LINK}>
          {tr('auth.signup', locale)}
        </Link>
      </p>
      <p className="mt-3 text-center text-sm">
        <Link href="/forgot-password" className={AUTH_LINK}>
          {tr('auth.forgot', locale)}
        </Link>
      </p>
    </AuthShell>
  );
}
