'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Medal, CheckCircle, CircleNotch, SealCheck, XCircle } from '@phosphor-icons/react';
import { API_BASE } from '@/lib/api';
import { t, ti, readLocale, type Locale } from '@/lib/i18n';
import { PublicShell } from '@/components/public/public-shell';
import { cn } from '@/lib/utils';

interface VerifyResult {
  certNo: string;
  status: 'valid' | 'revoked';
  studentName: string;
  courseTitle: string;
  teacherName: string;
  issuedAt: string;
}

export default function VerifyCertificatePage() {
  const params = useParams<{ certNo: string }>();
  const certNo = decodeURIComponent(params.certNo ?? '');
  const [locale, setLocale] = useState<Locale>('en');
  const [state, setState] = useState<'loading' | 'ok' | 'invalid'>('loading');
  const [data, setData] = useState<VerifyResult | null>(null);

  useEffect(() => {
    setLocale(readLocale());
    fetch(`${API_BASE}/certificates/verify/${encodeURIComponent(certNo)}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d) => { setData(d); setState('ok'); })
      .catch(() => setState('invalid'));
  }, [certNo]);

  const valid = data?.status === 'valid';

  return (
    <PublicShell locale={locale}>
      <main className="mx-auto max-w-xl px-4 py-16 min-[768px]:py-24">
        <div className="rounded-3xl border border-border bg-card p-8 text-center shadow-card min-[768px]:p-12">
          {state === 'loading' && (
            <CircleNotch className="mx-auto h-10 w-10 animate-spin text-blue" />
          )}

          {state === 'invalid' && (
            <>
              <XCircle className="mx-auto h-12 w-12 text-red-500" weight="duotone" />
              <h1 className="mt-4 font-heading text-xl font-bold text-ink">{t(locale, 'cert.invalid')}</h1>
            </>
          )}

          {state === 'ok' && data && (
            <>
              <span className={cn(
                'mx-auto flex h-16 w-16 items-center justify-center rounded-full',
                valid ? 'bg-tint-green text-green-text' : 'bg-red-100 text-red-600',
              )}>
                {valid
                  ? <SealCheck className="h-8 w-8" weight="duotone" />
                  : <XCircle className="h-8 w-8" weight="duotone" />}
              </span>
              <h1 className={cn('mt-4 font-heading text-2xl font-bold', valid ? 'text-ink' : 'text-red-600')}>
                {valid ? t(locale, 'cert.valid') : t(locale, 'cert.revoked_status')}
              </h1>
              <p className="mt-1 font-mono text-xs text-muted">{data.certNo}</p>

              <dl className="mt-8 space-y-4 rounded-2xl border border-border bg-surface/60 p-6 text-left">
                <div className="flex items-start gap-3">
                  <Medal className="mt-0.5 h-5 w-5 shrink-0 text-gold" weight="duotone" />
                  <div>
                    <dt className="text-[11px] font-bold uppercase tracking-wide text-muted">{t(locale, 'cert.student')}</dt>
                    <dd className="text-sm font-semibold text-ink">{data.studentName}</dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle className="mt-0.5 h-5 w-5 shrink-0 text-blue" weight="duotone" />
                  <div>
                    <dt className="text-[11px] font-bold uppercase tracking-wide text-muted">{t(locale, 'cert.course')}</dt>
                    <dd className="text-sm font-semibold text-ink">{data.courseTitle}</dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <SealCheck className="mt-0.5 h-5 w-5 shrink-0 text-blue" weight="duotone" />
                  <div>
                    <dt className="text-[11px] font-bold uppercase tracking-wide text-muted">{t(locale, 'cert.teacher')}</dt>
                    <dd className="text-sm font-semibold text-ink">{data.teacherName}</dd>
                  </div>
                </div>
                <div>
                  <dt className="text-[11px] font-bold uppercase tracking-wide text-muted">{t(locale, 'cert.date')}</dt>
                  <dd className="text-sm font-semibold text-ink">
                    {new Date(data.issuedAt).toLocaleDateString(locale === 'so' ? 'so-SO' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                  </dd>
                </div>
              </dl>
            </>
          )}

          <Link
            href="/courses"
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-blue px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-blue/90"
          >
            {t(locale, 'learn.browse')}
          </Link>
        </div>
        {state === 'ok' && data && (
          <p className="mt-4 text-center text-xs text-muted">
            {ti(locale, 'cert.issued', { date: new Date(data.issuedAt).toLocaleDateString(locale === 'so' ? 'so-SO' : 'en-US') })}
          </p>
        )}
      </main>
    </PublicShell>
  );
}
