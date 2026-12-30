import type { Metadata } from 'next';
import { InfoPage } from '@/components/public/info-page';

export const metadata: Metadata = { title: 'Privacy Policy' };

export default function PrivacyPage() {
  return (
    <InfoPage
      titleKey="pub.privacy_title"
      paragraphKeys={['pub.privacy_p1', 'pub.privacy_p2', 'pub.privacy_p3', 'pub.privacy_p4']}
    />
  );
}
