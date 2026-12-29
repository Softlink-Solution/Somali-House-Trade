import type { Locale } from '@sth/shared';
import { t } from '@sth/shared';
import {
  EmailBody,
  EmailButton,
  EmailFooter,
  EmailHeading,
  EmailLayout,
  EmailLink,
} from './layout';

export function VerifyEmail({ locale, url }: { locale: Locale; url: string }) {
  return (
    <EmailLayout locale={locale} preview={t(locale, 'email.verify.heading')}>
      <EmailHeading>{t(locale, 'email.verify.heading')}</EmailHeading>
      <EmailBody>{t(locale, 'email.verify.body')}</EmailBody>
      <EmailButton href={url}>{t(locale, 'email.verify.cta')}</EmailButton>
      <EmailLink href={url} />
      <EmailFooter>{t(locale, 'email.verify.ignore')}</EmailFooter>
    </EmailLayout>
  );
}
