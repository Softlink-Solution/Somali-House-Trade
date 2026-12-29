'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { api, ApiError } from '@/lib/api';
import { tr, readLocale, type Locale } from '@/lib/i18n';
import { AuthShell, AUTH_LINK } from '@/components/auth-shell';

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

  return (
    <AuthShell locale={locale} onLocale={setLocale}>
      <div className="text-center">
        <p className="text-muted">
          {state === 'working' && tr('auth.verify_email', locale)}
          {state === 'ok' && tr('auth.verified', locale)}
          {state === 'fail' && tr('auth.verify_invalid', locale)}
        </p>
        <Link href="/login" className={`mt-6 inline-block ${AUTH_LINK}`}>
          {tr('auth.signin', locale)}
        </Link>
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
