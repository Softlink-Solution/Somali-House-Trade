'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { api, ApiError } from '@/lib/api';
import { roleHome } from '@/components/app-shell';
import { tr, readLocale } from '@/lib/i18n';

interface Me {
  user: { role: string };
}

export default function DashboardPage() {
  const router = useRouter();

  useEffect(() => {
    api<Me>('/auth/me')
      .then((r) => router.replace(roleHome(r.user.role)))
      .catch((e) => {
        if (e instanceof ApiError && e.status === 401) router.replace('/login');
        else router.replace('/');
      });
  }, [router]);

  return (
    <main className="flex min-h-screen items-center justify-center">
      <p className="text-sm text-navy/60 dark:text-foreground/60">
        {tr('common.loading', readLocale())}
      </p>
    </main>
  );
}
