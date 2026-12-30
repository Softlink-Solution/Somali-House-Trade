'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { api, ApiError } from '@/lib/api';
import { tr, readLocale, type Locale } from '@/lib/i18n';
import { AuthShell, AUTH_BUTTON, AUTH_INPUT, AUTH_LABEL, AUTH_LINK } from '@/components/auth-shell';

function ResetForm() {
  const params = useSearchParams();
  const token = params.get('token') ?? '';
  const [locale, setLocale] = useState<Locale>('en');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => setLocale(readLocale()), []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (password !== confirm) {
      setError(tr('auth.error_generic', locale));
      return;
    }
    setBusy(true);
    try {
      await api('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ token, password }),
      });
      setDone(true);
    } catch (err) {
      setError(
        err instanceof ApiError && err.status === 400
          ? tr('auth.reset_invalid', locale)
          : tr('auth.error_generic', locale),
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell locale={locale} onLocale={setLocale}>
      <h1 className="font-heading text-[26px] font-bold tracking-tight text-ink">
        {tr('auth.reset_title', locale)}
      </h1>
      {!token ? (
        <p className="mt-4 text-sm text-red-text">{tr('auth.reset_invalid', locale)}</p>
      ) : done ? (
        <p className="mt-4 text-sm text-muted">{tr('auth.reset_done', locale)}</p>
      ) : (
        <form onSubmit={submit} className="mt-6 space-y-4">
          <label className={AUTH_LABEL}>
            {tr('auth.password', locale)}
            <input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} className={AUTH_INPUT} />
          </label>
          <label className={AUTH_LABEL}>
            {tr('auth.password_confirm', locale)}
            <input type="password" required minLength={8} value={confirm} onChange={(e) => setConfirm(e.target.value)} className={AUTH_INPUT} />
          </label>
          {error && <p className="text-sm text-red-text">{error}</p>}
          <button type="submit" disabled={busy} className={AUTH_BUTTON}>
            {tr('auth.reset_submit', locale)}
          </button>
        </form>
      )}
      <p className="mt-6 text-center text-sm">
        <Link href="/login" className={AUTH_LINK}>
          {tr('auth.signin', locale)}
        </Link>
      </p>
    </AuthShell>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense>
      <ResetForm />
    </Suspense>
  );
}
