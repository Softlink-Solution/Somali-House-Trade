'use client';

import { LifeBuoy, LayoutDashboard, ShieldCheck, Users } from 'lucide-react';
import { RoleHome } from '@/components/role-home';
import type { NavItem } from '@/components/app-shell';

const NAV: NavItem[] = [
  { href: '/support', labelKey: 'nav.overview', icon: LayoutDashboard },
  { href: '/support#support', labelKey: 'nav.support', icon: LifeBuoy },
  { href: '/support#users', labelKey: 'nav.users', icon: Users },
  { href: '/support#reports', labelKey: 'nav.reports', icon: ShieldCheck },
];

const SECTIONS = [
  { id: 'overview', titleKey: 'nav.overview' },
  { id: 'support', titleKey: 'nav.support' },
  { id: 'users', titleKey: 'nav.users' },
  { id: 'reports', titleKey: 'nav.reports' },
];

export default function SupportPage() {
  return <RoleHome titleKey="page.support" nav={NAV} sections={SECTIONS} />;
}
