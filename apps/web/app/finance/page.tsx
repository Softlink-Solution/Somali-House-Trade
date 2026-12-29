'use client';

import { RoleHome } from '@/components/role-home';

const SECTIONS = [
  { id: 'overview', titleKey: 'nav.overview' },
  { id: 'finance', titleKey: 'nav.finance' },
  { id: 'reports', titleKey: 'nav.reports' },
];

export default function FinancePage() {
  return <RoleHome titleKey="page.finance" sections={SECTIONS} />;
}
