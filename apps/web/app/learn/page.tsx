'use client';

import { RoleHome } from '@/components/role-home';

const SECTIONS = [
  { id: 'overview', titleKey: 'nav.my_learning' },
  { id: 'catalog', titleKey: 'nav.catalog' },
  { id: 'courses', titleKey: 'nav.courses' },
];

export default function LearnPage() {
  return <RoleHome titleKey="page.learn" sections={SECTIONS} />;
}
