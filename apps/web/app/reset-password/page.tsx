'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { api, ApiError } from '@/lib/api';
import { tr, readLocale, type Locale } from '@/lib/i18n';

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

  const input =
    'mt-1 w-full rounded-lg border border-navy/15 px-3 py-2 text-navy focus:border-blue focus:outline-none';

  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <div className="w-full max-w-md rounded-2xl border border-navy/10 bg-white p-8 shadow-sm">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/logo.png" alt="Somali Trade House" className="mb-6 h-12 w-auto" />
        <h1 className="font-heading text-xl font-bold text-navy">
          {tr('auth.reset_title', locale)}
        </h1>
        {!token ? (
          <p className="mt-4 text-sm text-red-600">{tr('auth.reset_invalid', locale)}</p>
        ) : done ? (
          <p className="mt-4 text-sm text-navy/70">{tr('auth.reset_done', locale)}</p>
        ) : (
          <form onSubmit={submit} className="mt-6 space-y-4">
            <label className="block text-sm font-medium text-navy/80">
              {tr('auth.password', locale)}
              <input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} className={input} />
            </label>
            <label className="block text-sm font-medium text-navy/80">
              {tr('auth.password', locale)} ({'confirm'})
              <input type="password" required minLength={8} value={confirm} onChange={(e) => setConfirm(e.target.value)} className={input} />
            </label>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-lg bg-gold px-4 py-2.5 font-bold text-navy hover:brightness-95 disabled:opacity-50"
            >
              {tr('auth.reset_submit', locale)}
            </button>
          </form>
        )}
        <p className="mt-6 text-center text-sm">
          <Link href="/login" className="font-semibold text-blue hover:underline">
            {tr('auth.signin', locale)}
          </Link>
        </p>
      </div>
    </main>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense>
      <ResetForm />
    </Suspense>
  );
}
