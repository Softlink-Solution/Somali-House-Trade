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

export function ResetPassword({ locale, url }: { locale: Locale; url: string }) {
  return (
    <EmailLayout locale={locale} preview={t(locale, 'email.reset.heading')}>
      <EmailHeading>{t(locale, 'email.reset.heading')}</EmailHeading>
      <EmailBody>{t(locale, 'email.reset.body')}</EmailBody>
      <EmailButton href={url}>{t(locale, 'email.reset.cta')}</EmailButton>
      <EmailLink href={url} />
      <EmailFooter>{t(locale, 'email.reset.ignore')}</EmailFooter>
    </EmailLayout>
  );
}
