'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api, ApiError } from '@/lib/api';
import { tr, readLocale, setLocale, type Locale } from '@/lib/i18n';
import { AuthShell, AUTH_BUTTON, AUTH_INPUT, AUTH_LABEL, AUTH_LINK } from '@/components/auth-shell';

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
  const [locale, setLoc] = useState<Locale>('en');
  const [me, setMe] = useState<Me['user'] | null>(null);
  const [setup, setSetup] = useState<Setup | null>(null);
  const [code, setCode] = useState('');
  const [recoveryCodes, setRecoveryCodes] = useState<string[] | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setLoc(readLocale());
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
      <AuthShell locale={locale} onLocale={setLoc}>
        <p className="text-muted">{tr('common.loading', locale)}</p>
      </AuthShell>
    );
  }

  return (
    <AuthShell locale={locale} onLocale={setLoc} wide>
      <Link href="/dashboard" className={`mb-4 inline-block text-sm ${AUTH_LINK}`}>
        {tr('auth.back_dashboard', locale)}
      </Link>
      <h1 className="font-heading text-2xl font-bold text-ink">
        {tr('auth.security_2fa', locale)}
      </h1>
      <p className="mt-3">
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
          <p className="text-sm font-semibold text-ink">{tr('auth.recovery_codes', locale)}</p>
          <p className="mt-1 text-xs text-muted">{tr('auth.recovery_warning', locale)}</p>
          <div className="mt-3 grid grid-cols-2 gap-2 font-mono text-sm">
            {recoveryCodes.map((c) => (
              <code key={c} className="rounded bg-card px-2 py-1 text-center text-ink">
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
          className={`${AUTH_BUTTON} mt-6`}
        >
          {tr('auth.setup_2fa', locale)}
        </button>
      )}

      {setup && (
        <form onSubmit={enable} className="mt-6 space-y-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={setup.qrDataUrl} alt={tr('auth.qr_alt', locale)} className="h-44 w-44 rounded-lg border" />
          <p className="text-xs text-muted">{tr('auth.manual_key', locale)}</p>
          <code className="block rounded bg-shell px-3 py-2 font-mono text-sm text-ink">{setup.secret}</code>
          <label className={AUTH_LABEL}>
            {tr('auth.twofactor', locale)}
            <input
              inputMode="numeric"
              required
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className={AUTH_INPUT}
            />
          </label>
          {error && <p className="text-sm text-red-text">{error}</p>}
          <button type="submit" disabled={busy} className={AUTH_BUTTON}>
            {tr('auth.enable_2fa', locale)}
          </button>
        </form>
      )}

      {me.twoFactorEnabled && !setup && (
        <form onSubmit={disable} className="mt-6 space-y-4 border-t border-border pt-6">
          <label className={AUTH_LABEL}>
            {tr('auth.twofactor', locale)}
            <input
              inputMode="numeric"
              required
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className={AUTH_INPUT}
            />
          </label>
          {error && <p className="text-sm text-red-text">{error}</p>}
          <button
            type="submit"
            disabled={busy}
            className="flex h-11 w-full items-center justify-center rounded-lg border border-red/30 px-4 text-[15px] font-semibold text-red-text transition hover:bg-red/5 disabled:opacity-50"
          >
            {tr('auth.disable_2fa', locale)}
          </button>
        </form>
      )}
    </AuthShell>
  );
}
