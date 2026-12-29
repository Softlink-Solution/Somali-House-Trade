'use client';

import { BookOpen, LayoutDashboard, GraduationCap } from 'lucide-react';
import { RoleHome } from '@/components/role-home';
import type { NavItem } from '@/components/app-shell';

const NAV: NavItem[] = [
  { href: '/learn', labelKey: 'nav.my_learning', icon: LayoutDashboard },
  { href: '/learn#catalog', labelKey: 'nav.catalog', icon: BookOpen },
  { href: '/learn#courses', labelKey: 'nav.courses', icon: GraduationCap },
];

const SECTIONS = [
  { id: 'overview', titleKey: 'nav.my_learning' },
  { id: 'catalog', titleKey: 'nav.catalog' },
  { id: 'courses', titleKey: 'nav.courses' },
];

export default function LearnPage() {
  return <RoleHome titleKey="page.learn" nav={NAV} sections={SECTIONS} />;
}
