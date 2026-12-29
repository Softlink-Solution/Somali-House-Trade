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

export function InviteEmail({
  locale,
  url,
  role,
}: {
  locale: Locale;
  url: string;
  role: 'TEACHER' | 'ADMIN' | 'FINANCE' | 'SUPPORT';
}) {
  const bodyKey = role === 'TEACHER' ? 'email.invite.teacher' : 'email.invite.staff';
  return (
    <EmailLayout locale={locale} preview={t(locale, 'email.invite.heading')}>
      <EmailHeading>{t(locale, 'email.invite.heading')}</EmailHeading>
      <EmailBody>{t(locale, bodyKey)}</EmailBody>
      <EmailButton href={url}>{t(locale, 'email.invite.cta')}</EmailButton>
      <EmailLink href={url} />
      <EmailFooter>{t(locale, 'email.invite.expiry')}</EmailFooter>
    </EmailLayout>
  );
}
