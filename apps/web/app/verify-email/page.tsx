'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { CheckCircle, CircleNotch, WarningCircle } from '@phosphor-icons/react';
import { api } from '@/lib/api';
import { tr, readLocale, type Locale } from '@/lib/i18n';
import { AuthShell, AUTH_BUTTON, AUTH_LINK } from '@/components/auth-shell';

function VerifyEmail() {
  const params = useSearchParams();
  const token = params.get('token') ?? '';
  const [locale, setLocale] = useState<Locale>('en');
  const [state, setState] = useState<'working' | 'ok' | 'fail'>('working');

  useEffect(() => {
    setLocale(readLocale());
    if (!token) {
      setState('fail');
      return;
    }
    api('/auth/verify-email', {
      method: 'POST',
      body: JSON.stringify({ token }),
    })
      .then(() => setState('ok'))
      .catch(() => setState('fail'));
  }, [token]);

  const Icon = state === 'working' ? CircleNotch : state === 'ok' ? CheckCircle : WarningCircle;
  const iconClass =
    state === 'working' ? 'text-blue' : state === 'ok' ? 'text-green-text' : 'text-red-text';

  return (
    <AuthShell locale={locale} onLocale={setLocale}>
      <div className="text-center">
        <span className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-surface ${iconClass}`}>
          <Icon className={`h-7 w-7 ${state === 'working' ? 'animate-spin' : ''}`} weight="duotone" />
        </span>
        <h1 className="mt-5 font-heading text-[26px] font-bold tracking-tight text-ink">
          {tr('auth.verify_title', locale)}
        </h1>
        <p className="mt-2 text-[15px] text-muted">
          {state === 'working' && tr('auth.verify_email', locale)}
          {state === 'ok' && tr('auth.verified', locale)}
          {state === 'fail' && tr('auth.verify_invalid', locale)}
        </p>
        <Link href="/login" className={`mt-8 inline-flex ${AUTH_BUTTON} w-auto px-8`}>
          {tr('auth.signin', locale)}
        </Link>
        <p className="mt-4 text-sm">
          <Link href="/" className={AUTH_LINK}>
            {tr('auth.back_site', locale)}
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense>
      <VerifyEmail />
    </Suspense>
  );
}
