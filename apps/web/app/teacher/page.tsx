'use client';

import { RoleHome } from '@/components/role-home';

const SECTIONS = [
  { id: 'overview', titleKey: 'nav.overview' },
  { id: 'courses', titleKey: 'nav.courses' },
  { id: 'content', titleKey: 'nav.content' },
  { id: 'finance', titleKey: 'nav.finance' },
  { id: 'settings', titleKey: 'nav.settings' },
];

export default function TeacherPage() {
  return <RoleHome titleKey="page.teacher" sections={SECTIONS} />;
}
