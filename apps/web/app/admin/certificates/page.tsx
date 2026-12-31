'use client';

import { useCallback, useEffect, useState } from 'react';
import { SealCheck, ShieldWarning } from '@phosphor-icons/react';
import { t, type Locale } from '@/lib/i18n';
import { AppShell } from '@/components/app-shell';
import { api, ApiError } from '@/lib/api';
import { readLocale } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';

interface AdminCert {
  id: string;
  certNo: string;
  studentName: string;
  courseTitle: string;
  teacherName: string;
  courseSlug: string;
  issuedAt: string;
  revokedAt: string | null;
  revokedReason: string | null;
  user: { email: string };
}

export default function AdminCertificatesPage() {
  const [locale, setLocale] = useState<Locale>('en');
  const [certs, setCerts] = useState<AdminCert[] | null>(null);
  const [error, setError] = useState('');
  const [revoking, setRevoking] = useState<AdminCert | null>(null);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);

  const reload = useCallback(() => {
    api<AdminCert[]>('/admin/certificates').then(setCerts).catch((e) => setError(e instanceof ApiError ? e.message : 'err'));
  }, []);

  useEffect(() => { setLocale(readLocale()); reload(); }, [reload]);

  async function doRevoke() {
    if (!revoking || !reason.trim()) return;
    setBusy(true);
    try {
      await api(`/admin/certificates/${revoking.id}/revoke`, {
        method: 'POST',
        body: JSON.stringify({ reason: reason.trim() }),
      });
      setRevoking(null);
      setReason('');
      reload();
    } catch (e) {
      alert(e instanceof ApiError ? e.message : 'err');
    } finally {
      setBusy(false);
    }
  }

  if (error) {
    return (
      <AppShell titleKey="cert.admin_title">
        <div className="rounded-2xl border border-border bg-card p-8 text-center text-sm text-red-600">{error}</div>
      </AppShell>
    );
  }
  if (!certs) {
    return (
      <AppShell titleKey="cert.admin_title">
        <div className="rounded-2xl border border-border bg-card p-8 text-center text-sm text-muted">{t(locale, 'common.loading')}</div>
      </AppShell>
    );
  }

  return (
    <AppShell titleKey="cert.admin_title">
      <div className="space-y-4">
        {certs.length === 0 ? (
          <p className="rounded-2xl border border-border bg-card p-8 text-center text-sm text-muted">{t(locale, 'common.empty')}</p>
        ) : (
          <ul className="space-y-3">
            {certs.map((c) => (
              <li key={c.id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-card px-5 py-4">
                <span className={cn(
                  'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
                  c.revokedAt ? 'bg-red-100 text-red-600' : 'bg-tint-gold text-gold',
                )}>
                  {c.revokedAt ? <ShieldWarning className="h-5 w-5" /> : <SealCheck className="h-5 w-5" weight="duotone" />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-ink">{c.courseTitle}</p>
                  <p className="truncate text-xs text-muted">
                    {c.studentName} · {c.user.email} · {c.teacherName}
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-muted">
                    {c.certNo} · {new Date(c.issuedAt).toLocaleDateString(locale === 'so' ? 'so-SO' : 'en-US')}
                    {c.revokedReason ? ` · ${c.revokedReason}` : ''}
                  </p>
                </div>
                {c.revokedAt ? (
                  <Badge variant="outline" className="border-red-200 text-red-600">{t(locale, 'cert.status_revoked')}</Badge>
                ) : (
                  <Button size="sm" variant="outline" className="text-red-600" onClick={() => { setRevoking(c); setReason(''); }}>
                    {t(locale, 'cert.revoke')}
                  </Button>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      <Dialog open={!!revoking} onOpenChange={(o) => !o && setRevoking(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading">{t(locale, 'cert.revoke')}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted">{t(locale, 'cert.revoke_confirm')}</p>
            <p className="font-mono text-xs text-muted">{revoking?.certNo} — {revoking?.courseTitle}</p>
            <div>
              <label className="mb-1.5 block text-xs font-bold text-muted">{t(locale, 'cert.revoke_reason')}</label>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                rows={3}
                className="w-full rounded-xl border border-input bg-card px-3 py-2.5 text-sm text-ink outline-none transition-shadow focus:ring-2 focus:ring-blue/30"
              />
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <Button variant="outline" onClick={() => setRevoking(null)}>{t(locale, 'common.cancel')}</Button>
              <Button variant="destructive" onClick={doRevoke} disabled={busy || !reason.trim()}>
                {t(locale, 'cert.revoke')}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
