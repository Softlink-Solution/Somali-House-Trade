'use client';

import { BookOpen, LayoutDashboard, Settings, ShieldCheck, Users } from 'lucide-react';
import { RoleHome } from '@/components/role-home';
import type { NavItem } from '@/components/app-shell';

const NAV: NavItem[] = [
  { href: '/admin', labelKey: 'nav.overview', icon: LayoutDashboard },
  { href: '/admin#users', labelKey: 'nav.users', icon: Users },
  { href: '/admin#courses', labelKey: 'nav.courses', icon: BookOpen },
  { href: '/admin#content', labelKey: 'nav.content', icon: BookOpen },
  { href: '/admin#reports', labelKey: 'nav.reports', icon: ShieldCheck },
  { href: '/admin#settings', labelKey: 'nav.settings', icon: Settings },
];

const SECTIONS = [
  { id: 'overview', titleKey: 'nav.overview' },
  { id: 'users', titleKey: 'nav.users' },
  { id: 'courses', titleKey: 'nav.courses' },
  { id: 'content', titleKey: 'nav.content' },
  { id: 'reports', titleKey: 'nav.reports' },
  { id: 'settings', titleKey: 'nav.settings' },
];

export default function AdminPage() {
  return <RoleHome titleKey="page.admin" nav={NAV} sections={SECTIONS} />;
}
