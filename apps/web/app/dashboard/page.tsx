'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { api, ApiError } from '@/lib/api';
import { tr, readLocale, type Locale } from '@/lib/i18n';

interface Me {
  user: {
    id: string;
    email: string;
    name: string;
    role: string;
    locale: string;
    emailVerifiedAt: string | null;
    twoFactorEnabled: boolean;
  };
}

const ROLE_HOME: Record<string, string> = {
  SUPER_ADMIN: '/admin',
  ADMIN: '/admin',
  FINANCE: '/finance',
  SUPPORT: '/support',
  TEACHER: '/teacher',
  STUDENT: '/learn',
};

export default function DashboardPage() {
  const router = useRouter();
  const [locale, setLocaleState] = useState<Locale>('en');
  const [me, setMe] = useState<Me['user'] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setLocaleState(readLocale());
    api<Me>('/auth/me')
      .then((r) => setMe(r.user))
      .catch((e) => {
        if (e instanceof ApiError && e.status === 401) router.replace('/login');
        else setError(tr('auth.error_generic'));
      });
  }, [router]);

  async function logout() {
    await api('/auth/logout', { method: 'POST' }).catch(() => {});
    router.replace('/');
    router.refresh();
  }

  if (!me) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p className="text-navy/60">{tr('common.loading', locale)}</p>
      </main>
    );
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col px-6 py-10">
      <header className="flex items-center justify-between">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/logo.png" alt="Somali Trade House" className="h-10 w-auto" />
        <button
          onClick={logout}
          className="rounded-lg border border-navy/15 px-4 py-2 text-sm font-medium text-navy hover:bg-surface"
        >
          {tr('auth.logout', locale)}
        </button>
      </header>

      <section className="mt-10 rounded-2xl border border-navy/10 bg-white p-8 shadow-sm">
        <p className="text-sm text-navy/50">{tr('auth.welcome', locale)}</p>
        <h1 className="mt-1 font-heading text-2xl font-bold text-navy">{me.name}</h1>
        <p className="mt-1 text-sm text-navy/60">{me.email}</p>
        <div className="mt-4 flex flex-wrap gap-2 text-xs">
          <span className="rounded-full bg-navy px-3 py-1 font-semibold text-white">{me.role}</span>
          {me.twoFactorEnabled && (
            <span className="rounded-full bg-blue px-3 py-1 font-semibold text-white">2FA</span>
          )}
          {!me.emailVerifiedAt && (
            <span className="rounded-full bg-gold px-3 py-1 font-semibold text-navy">unverified</span>
          )}
        </div>
        {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
      </section>

      <section className="mt-6 rounded-2xl border border-navy/10 bg-white p-8 shadow-sm">
        <h2 className="font-heading text-lg font-bold text-navy">{tr('auth.dashboard', locale)}</h2>
        <p className="mt-2 text-sm text-navy/60">
          Role-scoped areas arrive in later phases. Your area:{' '}
          <Link href={ROLE_HOME[me.role] ?? '/'} className="font-semibold text-blue hover:underline">
            {ROLE_HOME[me.role] ?? '/'}
          </Link>
        </p>
      </section>
    </main>
  );
}
