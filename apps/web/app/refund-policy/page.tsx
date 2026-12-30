import type { Metadata } from 'next';
import { InfoPage } from '@/components/public/info-page';

export const metadata: Metadata = { title: 'Refund Policy' };

export default function RefundPolicyPage() {
  return (
    <InfoPage
      titleKey="pub.refund_title"
      paragraphKeys={['pub.refund_p1', 'pub.refund_p2', 'pub.refund_p3']}
    />
  );
}
