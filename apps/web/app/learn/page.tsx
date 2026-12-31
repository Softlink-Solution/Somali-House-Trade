'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Medal, ArrowRight, BookOpen, DownloadSimple, GraduationCap, Lifebuoy, ShieldCheck } from '@phosphor-icons/react';
import { AppShell } from '@/components/app-shell';
import { FadeUp, KPI_SPAN, RoleGrid, SampleBadge } from '@/components/role-dashboard';
import { KpiCard } from '@/components/widgets/kpi-card';
import { ContinueCards } from '@/components/widgets/continue-cards';
import { ProgressRing } from '@/components/widgets/progress-ring';
import { ExamList } from '@/components/widgets/exam-list';
import { ChatCard } from '@/components/widgets/chat-card';
import { QuickActions } from '@/components/widgets/quick-actions';
import { studentKpis, USE_SAMPLE_DATA } from '@/lib/sample-data';
import { certificatePdfUrl, getCertificates, getMyCourses, type Certificate, type LearnCourseCard } from '@/lib/learn-api';
import { t, ti, tr, readLocale, type Locale } from '@/lib/i18n';
import { cn } from '@/lib/utils';

const STUDENT_ACTIONS = [
  { icon: BookOpen, labelKey: 'nav.courses', href: '/courses' },
  { icon: GraduationCap, labelKey: 'nav.teachers', href: '/teachers' },
  { icon: Lifebuoy, labelKey: 'pub.nav_contact', href: '/contact' },
  { icon: ShieldCheck, labelKey: 'nav.security', href: '/security' },
];

function MyCourses({ locale }: { locale: Locale }) {
  const [courses, setCourses] = useState<LearnCourseCard[] | null>(null);

  useEffect(() => {
    getMyCourses().then(setCourses).catch(() => setCourses([]));
  }, []);

  if (!courses || courses.length === 0) return null;

  return (
    <section className="mb-8">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-heading text-lg font-bold text-ink">{t(locale, 'learn.my_courses')}</h2>
        <Link href="/courses" className="text-sm font-semibold text-blue hover:underline">
          {t(locale, 'learn.browse')}
        </Link>
      </div>
      <div className="grid grid-cols-1 gap-4 min-[640px]:grid-cols-2 min-[1024px]:grid-cols-3">
        {courses.map((e) => (
          <Link
            key={e.enrollmentId}
            href={`/learn/${e.course.slug}`}
            className="group rounded-2xl border border-border bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-blue/40 hover:shadow-card"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate font-heading text-[15px] font-bold text-ink transition-colors group-hover:text-blue">
                  {e.course.title}
                </p>
                <p className="mt-1 text-xs text-muted">{e.course.teacher.name}</p>
              </div>
              {e.status === 'COMPLETED' ? (
                <span className="shrink-0 rounded-full bg-tint-green px-2.5 py-1 text-[11px] font-bold text-green-text">
                  {t(locale, 'learn.completed')}
                </span>
              ) : (
                <span className="shrink-0 rounded-full bg-tint-blue px-2.5 py-1 text-[11px] font-bold text-blue">
                  {t(locale, 'learn.enrolled')}
                </span>
              )}
            </div>
            <div className="mt-4">
              <div className="flex items-center justify-between text-[11px] font-semibold text-muted">
                <span>{ti(locale, 'learn.progress', { done: String(e.progress.completed), total: String(e.progress.total) })}</span>
                <span className="num">{e.progress.pct}%</span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface">
                <div
                  className={cn('h-full rounded-full transition-all', e.status === 'COMPLETED' ? 'bg-green-500' : 'bg-blue')}
                  style={{ width: `${e.progress.pct}%` }}
                />
              </div>
            </div>
            <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-blue">
              {e.progress.pct > 0 && e.status !== 'COMPLETED' ? t(locale, 'learn.continue') : t(locale, 'learn.continue_learning')}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

function MyCertificates({ locale }: { locale: Locale }) {
  const [certs, setCerts] = useState<Certificate[] | null>(null);

  useEffect(() => {
    getCertificates().then(setCerts).catch(() => setCerts([]));
  }, []);

  if (!certs || certs.length === 0) return null;

  return (
    <section className="mb-8">
      <h2 className="mb-4 font-heading text-lg font-bold text-ink">{t(locale, 'cert.title')}</h2>
      <div className="grid grid-cols-1 gap-4 min-[640px]:grid-cols-2 min-[1024px]:grid-cols-3">
        {certs.map((c) => (
          <div key={c.id} className="rounded-2xl border border-border bg-card p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-tint-gold text-gold">
                  <Medal className="h-5 w-5" weight="duotone" />
                </span>
                <div className="min-w-0">
                  <p className="truncate font-heading text-[15px] font-bold text-ink">{c.courseTitle}</p>
                  <p className="mt-0.5 truncate text-xs text-muted">{c.studentName} · {c.teacherName}</p>
                </div>
              </div>
              {c.revokedAt && (
                <span className="shrink-0 rounded-full bg-red-100 px-2.5 py-1 text-[11px] font-bold text-red-700">
                  {t(locale, 'cert.revoked')}
                </span>
              )}
            </div>
            <p className="mt-3 font-mono text-[11px] text-muted">{c.certNo}</p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <a
                href={certificatePdfUrl(c.id, locale === 'so' ? 'so' : 'en')}
                className="inline-flex h-8 items-center gap-1.5 rounded-full bg-blue px-3 text-xs font-bold text-white transition-colors hover:bg-blue/90"
              >
                <DownloadSimple className="h-3.5 w-3.5" /> {t(locale, locale === 'so' ? 'cert.download_so' : 'cert.download_en')}
              </a>
              <a
                href={`/verify/${c.certNo}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border px-3 text-xs font-bold text-ink transition-colors hover:bg-surface"
              >
                {t(locale, 'cert.verify')}
              </a>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function LearnGrid({ locale }: { locale: Locale }) {
  return (
    <>
      <MyCourses locale={locale} />
      <MyCertificates locale={locale} />
      <RoleGrid>
        {/* Row 1-2: KPIs 1-9, progress ring 10-12 spanning both rows */}
        {studentKpis().map((k, i) => (
          <FadeUp key={k.id} index={i} className={KPI_SPAN}>
            <KpiCard kpi={k} dot={i} />
          </FadeUp>
        ))}
        <FadeUp index={3} className="col-span-12 min-w-0 min-[1280px]:col-span-3">
          <ProgressRing title={tr('widget.ring', locale)} />
        </FadeUp>

        {/* Row 2: continue learning + upcoming exams */}
        <FadeUp index={4} className="col-span-12 min-w-0 min-[1280px]:col-span-8">
          <ContinueCards title={tr('widget.continue', locale)} />
        </FadeUp>
        <FadeUp index={5} className="col-span-12 min-w-0 min-[1280px]:col-span-4">
          <ExamList title={tr('widget.exams', locale)} />
        </FadeUp>

        {/* Row 3: teacher chat + quick actions */}
        <FadeUp index={6} className="col-span-12 min-w-0 min-[1280px]:col-span-8">
          <ChatCard title={tr('widget.chat', locale)} />
        </FadeUp>
        <FadeUp index={7} className="col-span-12 min-w-0 min-[1280px]:col-span-4">
          <QuickActions title={tr('quick.title', locale)} actions={STUDENT_ACTIONS} />
        </FadeUp>
      </RoleGrid>
    </>
  );
}

export default function LearnPage() {
  const [locale, setLocale] = useState<Locale>('en');
  useEffect(() => setLocale(readLocale()), []);

  return (
    <AppShell
      titleKey="page.learn"
      headerExtra={USE_SAMPLE_DATA ? <SampleBadge /> : undefined}
    >
      <LearnGrid locale={locale} />
    </AppShell>
  );
}
