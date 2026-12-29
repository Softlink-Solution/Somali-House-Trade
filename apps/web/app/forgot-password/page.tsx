'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { api } from '@/lib/api';
import { tr, readLocale, type Locale } from '@/lib/i18n';

function ForgotForm() {
  const params = useSearchParams();
  const [locale, setLocale] = useState<Locale>('en');
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(params.get('sent') === '1');
  const [busy, setBusy] = useState(false);

  useEffect(() => setLocale(readLocale()), []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    await api('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }).catch(() => {});
    setSent(true);
    setBusy(false);
  }

  const input =
    'mt-1 w-full rounded-lg border border-navy/15 px-3 py-2 text-navy focus:border-blue focus:outline-none';

  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <div className="w-full max-w-md rounded-2xl border border-navy/10 bg-white p-8 shadow-sm">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/logo.png" alt="Somali Trade House" className="mb-6 h-12 w-auto" />
        <h1 className="font-heading text-xl font-bold text-navy">
          {tr('auth.forgot', locale)}
        </h1>
        {sent ? (
          <p className="mt-4 text-sm text-navy/70">{tr('auth.reset_sent', locale)}</p>
        ) : (
          <form onSubmit={submit} className="mt-6 space-y-4">
            <label className="block text-sm font-medium text-navy/80">
              {tr('auth.email', locale)}
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={input} />
            </label>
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

export default function ForgotPasswordPage() {
  return (
    <Suspense>
      <ForgotForm />
    </Suspense>
  );
}
