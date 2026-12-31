'use client';

import { useEffect, useState } from 'react';
import { BookOpen, ClipboardCheck, Image as ImageIcon, MessageSquare, PencilRuler } from 'lucide-react';
import { AppShell } from '@/components/app-shell';
import { FadeUp, KPI_SPAN, RoleGrid, SampleBadge } from '@/components/role-dashboard';
import { KpiCard } from '@/components/widgets/kpi-card';
import { ProgressLines } from '@/components/widgets/progress-lines';
import { GradingQueue } from '@/components/widgets/grading-queue';
import { MessagesCard } from '@/components/widgets/messages-card';
import { QuickActions } from '@/components/widgets/quick-actions';
import { teacherKpis, USE_SAMPLE_DATA } from '@/lib/sample-data';
import { tr, readLocale, type Locale } from '@/lib/i18n';

const TEACHER_ACTIONS = [
  { icon: ClipboardCheck, labelKey: 'quick.grade', href: '/teacher#grading' },
  { icon: MessageSquare, labelKey: 'quick.message', href: '/teacher#messages' },
  { icon: ImageIcon, labelKey: 'page.teacher_images', href: '/teacher/images' },
  { icon: PencilRuler, labelKey: 'bld.title', href: '/teacher/courses' },
  { icon: BookOpen, labelKey: 'nav.courses', href: '/courses' },
];

function TeacherGrid() {
  const [locale, setLocale] = useState<Locale>('en');
  useEffect(() => setLocale(readLocale()), []);

  return (
    <RoleGrid>
      {/* Row 1-2: KPIs 1-9, messages 10-12 spanning both rows */}
      {teacherKpis().map((k, i) => (
        <FadeUp key={k.id} index={i} className={KPI_SPAN}>
          <KpiCard kpi={k} dot={i} />
        </FadeUp>
      ))}
      <FadeUp index={3} id="messages" className="col-span-12 min-w-0 min-[1280px]:col-span-3 min-[1280px]:row-span-2">
        <MessagesCard title={tr('widget.messages', locale)} />
      </FadeUp>

      {/* Row 2: grading queue inside cols 1-9 (10-12 held by messages) */}
      <FadeUp index={4} id="grading" className="col-span-12 min-w-0 min-[1280px]:col-span-9">
        <GradingQueue title={tr('widget.grading', locale)} />
      </FadeUp>

      {/* Row 3: progress lines + quick actions */}
      <FadeUp index={5} className="col-span-12 min-w-0 min-[1280px]:col-span-8">
        <ProgressLines title={tr('widget.progress_lines', locale)} />
      </FadeUp>
      <FadeUp index={6} className="col-span-12 min-w-0 min-[1280px]:col-span-4">
        <QuickActions title={tr('quick.title', locale)} actions={TEACHER_ACTIONS} />
      </FadeUp>
    </RoleGrid>
  );
}

export default function TeacherPage() {
  const [locale, setLocale] = useState<Locale>('en');
  useEffect(() => setLocale(readLocale()), []);

  return (
    <AppShell
      titleKey="page.teacher"
      headerExtra={USE_SAMPLE_DATA ? <SampleBadge /> : undefined}
    >
      <TeacherGrid />
    </AppShell>
  );
}
