import type { Metadata } from 'next';
import { InfoPage } from '@/components/public/info-page';

export const metadata: Metadata = { title: 'About' };

export default function AboutPage() {
  return (
    <InfoPage
      titleKey="pub.about_title"
      paragraphKeys={[
        'pub.about_p1',
        'pub.about_p2',
        'pub.about_p3',
        'pub.about_values_t',
        'pub.about_v1_t', 'pub.about_v1_d',
        'pub.about_v2_t', 'pub.about_v2_d',
        'pub.about_v3_t', 'pub.about_v3_d',
        'pub.about_v4_t', 'pub.about_v4_d',
      ]}
    />
  );
}
