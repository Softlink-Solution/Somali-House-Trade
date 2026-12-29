'use client';

import { RoleHome } from '@/components/role-home';

const SECTIONS = [
  { id: 'overview', titleKey: 'nav.overview' },
  { id: 'support', titleKey: 'nav.support' },
  { id: 'users', titleKey: 'nav.users' },
  { id: 'reports', titleKey: 'nav.reports' },
];

export default function SupportPage() {
  return <RoleHome titleKey="page.support" sections={SECTIONS} />;
}
