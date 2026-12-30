import type { Metadata } from 'next';
import { Mail, Clock } from 'lucide-react';
import { pageLocale } from '@/lib/catalog-api';
import { PublicShell } from '@/components/public/public-shell';
import { t } from '@/lib/i18n';

export const metadata: Metadata = { title: 'Contact' };

export default async function ContactPage() {
  const locale = await pageLocale();
  return (
    <PublicShell locale={locale}>
      <div className="mx-auto max-w-3xl px-4 py-14 min-[768px]:px-6">
        <h1 className="font-heading text-2xl font-bold text-ink min-[768px]:text-3xl">{t(locale, 'pub.contact_title')}</h1>
        <p className="mt-2 text-[15px] text-muted">{t(locale, 'pub.contact_sub')}</p>
        <div className="mt-8 grid grid-cols-1 gap-4 min-[640px]:grid-cols-2">
          <div className="rounded-xl border border-border bg-card p-5">
            <Mail className="h-6 w-6 text-blue" />
            <h2 className="mt-3 text-sm font-semibold text-ink">{t(locale, 'pub.contact_email')}</h2>
            <a href="mailto:hello@somali.softlinksolution.org" className="mt-1 block text-sm text-blue hover:underline">
              hello@somali.softlinksolution.org
            </a>
          </div>
          <div className="rounded-xl border border-border bg-card p-5">
            <Clock className="h-6 w-6 text-blue" />
            <h2 className="mt-3 text-sm font-semibold text-ink">{t(locale, 'pub.contact_hours')}</h2>
            <p className="mt-1 text-sm text-muted">{t(locale, 'pub.contact_response')}</p>
          </div>
        </div>
      </div>
    </PublicShell>
  );
}
