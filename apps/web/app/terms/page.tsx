import type { Metadata } from 'next';
import { InfoPage } from '@/components/public/info-page';

export const metadata: Metadata = { title: 'Terms of Service' };

export default function TermsPage() {
  return (
    <InfoPage
      titleKey="pub.terms_title"
      paragraphKeys={['pub.terms_p1', 'pub.terms_p2', 'pub.terms_p3', 'pub.terms_p4']}
    />
  );
}
