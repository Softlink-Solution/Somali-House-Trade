'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api, ApiError } from '@/lib/api';
import { tr, readLocale, type Locale } from '@/lib/i18n';

interface Me {
  user: {
    id: string;
    name: string;
    role: string;
    twoFactorEnabled: boolean;
  };
}

interface Setup {
  secret: string;
  otpauthUrl: string;
  qrDataUrl: string;
}

export default function SecurityPage() {
  const router = useRouter();
  const [locale, setLocale] = useState<Locale>('en');
  const [me, setMe] = useState<Me['user'] | null>(null);
  const [setup, setSetup] = useState<Setup | null>(null);
  const [code, setCode] = useState('');
  const [recoveryCodes, setRecoveryCodes] = useState<string[] | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setLocale(readLocale());
    api<Me>('/auth/me')
      .then((r) => setMe(r.user))
      .catch((e) => {
        if (e instanceof ApiError && e.status === 401) router.replace('/login');
        else if (e instanceof ApiError && e.status === 403) router.replace('/dashboard');
      });
  }, [router]);

  async function startSetup() {
    setError('');
    setBusy(true);
    try {
      setSetup(await api<Setup>('/auth/2fa/setup', { method: 'POST' }));
    } catch {
      setError(tr('auth.error_generic', locale));
    } finally {
      setBusy(false);
    }
  }

  async function enable(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await api<{ recoveryCodes: string[] }>('/auth/2fa/enable', {
        method: 'POST',
        body: JSON.stringify({ code }),
      });
      setRecoveryCodes(res.recoveryCodes);
      setSetup(null);
      setMe((m) => (m ? { ...m, twoFactorEnabled: true } : m));
    } catch {
      setError(tr('auth.error_generic', locale));
    } finally {
      setBusy(false);
    }
  }

  async function disable(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await api('/auth/2fa/disable', {
        method: 'POST',
        body: JSON.stringify({ code }),
      });
      setMe((m) => (m ? { ...m, twoFactorEnabled: false } : m));
      setCode('');
    } catch {
      setError(tr('auth.error_generic', locale));
    } finally {
      setBusy(false);
    }
  }

  if (!me) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p className="text-navy/60">{tr('common.loading', locale)}</p>
      </main>
    );
  }

  const input =
    'mt-1 w-full rounded-lg border border-navy/15 px-3 py-2 text-navy focus:border-blue focus:outline-none';

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col px-6 py-10">
      <header className="flex items-center justify-between">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/logo.png" alt="Somali Trade House" className="h-10 w-auto" />
        <Link href="/dashboard" className="text-sm font-semibold text-blue hover:underline">
          {tr('auth.back_dashboard', locale)}
        </Link>
      </header>

      <section className="mt-8 rounded-2xl border border-navy/10 bg-white p-8 shadow-sm">
        <h1 className="font-heading text-xl font-bold text-navy">
          {tr('auth.security_2fa', locale)}
        </h1>
        <p className="mt-2 text-sm">
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              me.twoFactorEnabled ? 'bg-blue text-white' : 'bg-gold text-navy'
            }`}
          >
            {me.twoFactorEnabled ? tr('auth.2fa_enabled', locale) : tr('auth.2fa_off', locale)}
          </span>
        </p>

        {recoveryCodes && (
          <div className="mt-6 rounded-xl border border-gold/40 bg-gold/10 p-4">
            <p className="text-sm font-semibold text-navy">{tr('auth.recovery_codes', locale)}</p>
            <p className="mt-1 text-xs text-navy/70">{tr('auth.recovery_warning', locale)}</p>
            <div className="mt-3 grid grid-cols-2 gap-2 font-mono text-sm">
              {recoveryCodes.map((c) => (
                <code key={c} className="rounded bg-white px-2 py-1 text-center">
                  {c}
                </code>
              ))}
            </div>
          </div>
        )}

        {!me.twoFactorEnabled && !setup && !recoveryCodes && (
          <button
            onClick={startSetup}
            disabled={busy}
            className="mt-6 rounded-lg bg-gold px-4 py-2.5 font-bold text-navy hover:brightness-95 disabled:opacity-50"
          >
            {tr('auth.setup_2fa', locale)}
          </button>
        )}

        {setup && (
          <form onSubmit={enable} className="mt-6 space-y-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={setup.qrDataUrl} alt={tr('auth.qr_alt', locale)} className="h-44 w-44 rounded-lg border" />
            <p className="text-xs text-navy/60">{tr('auth.manual_key', locale)}</p>
            <code className="block rounded bg-surface px-3 py-2 font-mono text-sm">{setup.secret}</code>
            <label className="block text-sm font-medium text-navy/80">
              {tr('auth.twofactor', locale)}
              <input
                inputMode="numeric"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className={input}
              />
            </label>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <button
              type="submit"
              disabled={busy}
              className="rounded-lg bg-gold px-4 py-2.5 font-bold text-navy hover:brightness-95 disabled:opacity-50"
            >
              {tr('auth.enable_2fa', locale)}
            </button>
          </form>
        )}

        {me.twoFactorEnabled && !setup && (
          <form onSubmit={disable} className="mt-6 space-y-4 border-t border-navy/10 pt-6">
            <label className="block text-sm font-medium text-navy/80">
              {tr('auth.twofactor', locale)}
              <input
                inputMode="numeric"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className={input}
              />
            </label>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <button
              type="submit"
              disabled={busy}
              className="rounded-lg border border-red-300 px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
            >
              {tr('auth.disable_2fa', locale)}
            </button>
          </form>
        )}
      </section>
    </main>
  );
}
