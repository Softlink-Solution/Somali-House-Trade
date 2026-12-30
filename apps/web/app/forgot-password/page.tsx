'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { api } from '@/lib/api';
import { tr, readLocale, type Locale } from '@/lib/i18n';
import { AuthShell, AUTH_BUTTON, AUTH_INPUT, AUTH_LABEL, AUTH_LINK } from '@/components/auth-shell';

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

  return (
    <AuthShell locale={locale} onLocale={setLocale}>
      <h1 className="font-heading text-[26px] font-bold tracking-tight text-ink">
        {tr('auth.forgot', locale)}
      </h1>
      {sent ? (
        <p className="mt-4 text-sm text-muted">{tr('auth.reset_sent', locale)}</p>
      ) : (
        <form onSubmit={submit} className="mt-6 space-y-4">
          <label className={AUTH_LABEL}>
            {tr('auth.email', locale)}
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={AUTH_INPUT} />
          </label>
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

export default function ForgotPasswordPage() {
  return (
    <Suspense>
      <ForgotForm />
    </Suspense>
  );
}
