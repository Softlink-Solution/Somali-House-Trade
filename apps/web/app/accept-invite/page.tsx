'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { api, ApiError } from '@/lib/api';
import { tr, readLocale, type Locale } from '@/lib/i18n';
import { AuthShell, AUTH_BUTTON, AUTH_INPUT, AUTH_LABEL } from '@/components/auth-shell';

function AcceptInvite() {
  const params = useSearchParams();
  const router = useRouter();
  const token = params.get('token') ?? '';
  const [locale, setLocale] = useState<Locale>('en');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => setLocale(readLocale()), []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await api('/auth/accept-invite', {
        method: 'POST',
        body: JSON.stringify({ token, name, password }),
      });
      router.push('/dashboard');
      router.refresh();
    } catch (err) {
      setError(
        err instanceof ApiError && err.status === 400
          ? tr('auth.invite_invalid', locale)
          : tr('auth.error_generic', locale),
      );
      setBusy(false);
    }
  }

  return (
    <AuthShell locale={locale} onLocale={setLocale}>
      <h1 className="font-heading text-[26px] font-bold tracking-tight text-ink">
        {tr('auth.invite_title', locale)}
      </h1>
      {!token ? (
        <p className="mt-4 text-sm text-red-text">{tr('auth.invite_invalid', locale)}</p>
      ) : (
        <form onSubmit={submit} className="mt-6 space-y-4">
          <label className={AUTH_LABEL}>
            {tr('auth.name', locale)}
            <input required minLength={2} value={name} onChange={(e) => setName(e.target.value)} className={AUTH_INPUT} />
          </label>
          <label className={AUTH_LABEL}>
            {tr('auth.password', locale)}
            <input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} className={AUTH_INPUT} />
          </label>
          {error && <p className="text-sm text-red-text">{error}</p>}
          <button type="submit" disabled={busy} className={AUTH_BUTTON}>
            {busy ? '…' : tr('auth.invite_submit', locale)}
          </button>
        </form>
      )}
    </AuthShell>
  );
}

export default function AcceptInvitePage() {
  return (
    <Suspense>
      <AcceptInvite />
    </Suspense>
  );
}
