'use client';

import { BookOpen, CreditCard, LayoutDashboard, Settings } from 'lucide-react';
import { RoleHome } from '@/components/role-home';
import type { NavItem } from '@/components/app-shell';

const NAV: NavItem[] = [
  { href: '/teacher', labelKey: 'nav.overview', icon: LayoutDashboard },
  { href: '/teacher#courses', labelKey: 'nav.courses', icon: BookOpen },
  { href: '/teacher#content', labelKey: 'nav.content', icon: BookOpen },
  { href: '/teacher#finance', labelKey: 'nav.finance', icon: CreditCard },
  { href: '/teacher#settings', labelKey: 'nav.settings', icon: Settings },
];

const SECTIONS = [
  { id: 'overview', titleKey: 'nav.overview' },
  { id: 'courses', titleKey: 'nav.courses' },
  { id: 'content', titleKey: 'nav.content' },
  { id: 'finance', titleKey: 'nav.finance' },
  { id: 'settings', titleKey: 'nav.settings' },
];

export default function TeacherPage() {
  return <RoleHome titleKey="page.teacher" nav={NAV} sections={SECTIONS} />;
}
