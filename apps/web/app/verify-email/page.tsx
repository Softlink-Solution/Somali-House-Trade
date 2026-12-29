'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { api, ApiError } from '@/lib/api';
import { tr, readLocale, type Locale } from '@/lib/i18n';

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
    <main className="flex min-h-screen items-center justify-center px-6">
      <div className="w-full max-w-md rounded-2xl border border-navy/10 bg-white p-8 text-center shadow-sm">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/logo.png" alt="Somali Trade House" className="mx-auto mb-6 h-12 w-auto" />
        <p className="text-navy/70">
          {state === 'working' && tr('auth.verify_email', locale)}
          {state === 'ok' && tr('auth.verified', locale)}
          {state === 'fail' && tr('auth.verify_invalid', locale)}
        </p>
        <Link href="/login" className="mt-6 inline-block font-semibold text-blue hover:underline">
          {tr('auth.signin', locale)}
        </Link>
      </div>
    </main>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense>
      <VerifyEmail />
    </Suspense>
  );
}
