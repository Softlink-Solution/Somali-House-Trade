'use client';

import { useEffect, useState } from 'react';
import { BookOpen, GraduationCap, LifeBuoy, ShieldCheck } from 'lucide-react';
import { AppShell } from '@/components/app-shell';
import { FadeUp, KPI_SPAN, RoleGrid, SampleBadge } from '@/components/role-dashboard';
import { KpiCard } from '@/components/widgets/kpi-card';
import { ContinueCards } from '@/components/widgets/continue-cards';
import { ProgressRing } from '@/components/widgets/progress-ring';
import { ExamList } from '@/components/widgets/exam-list';
import { ChatCard } from '@/components/widgets/chat-card';
import { QuickActions } from '@/components/widgets/quick-actions';
import { studentKpis, USE_SAMPLE_DATA } from '@/lib/sample-data';
import { tr, readLocale, type Locale } from '@/lib/i18n';

const STUDENT_ACTIONS = [
  { icon: BookOpen, labelKey: 'nav.courses', href: '/courses' },
  { icon: GraduationCap, labelKey: 'nav.teachers', href: '/teachers' },
  { icon: LifeBuoy, labelKey: 'pub.nav_contact', href: '/contact' },
  { icon: ShieldCheck, labelKey: 'nav.security', href: '/security' },
];

function LearnGrid() {
  const [locale, setLocale] = useState<Locale>('en');
  useEffect(() => setLocale(readLocale()), []);

  return (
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
      <LearnGrid />
    </AppShell>
  );
}
