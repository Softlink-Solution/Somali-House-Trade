'use client';

import { CreditCard, LayoutDashboard, ShieldCheck } from 'lucide-react';
import { RoleHome } from '@/components/role-home';
import type { NavItem } from '@/components/app-shell';

const NAV: NavItem[] = [
  { href: '/finance', labelKey: 'nav.overview', icon: LayoutDashboard },
  { href: '/finance#finance', labelKey: 'nav.finance', icon: CreditCard },
  { href: '/finance#reports', labelKey: 'nav.reports', icon: ShieldCheck },
];

const SECTIONS = [
  { id: 'overview', titleKey: 'nav.overview' },
  { id: 'finance', titleKey: 'nav.finance' },
  { id: 'reports', titleKey: 'nav.reports' },
];

export default function FinancePage() {
  return <RoleHome titleKey="page.finance" nav={NAV} sections={SECTIONS} />;
}
