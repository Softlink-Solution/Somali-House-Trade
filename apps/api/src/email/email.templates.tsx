import { render } from '@react-email/render';
import type { ReactElement } from 'react';
import { resolveLocale, t, type Locale } from '@sth/shared';
import {
  EmailBody,
  EmailButton,
  EmailFooter,
  EmailHeading,
  EmailLayout,
  EmailLink,
} from './templates/layout';
import { VerifyEmail } from './templates/verify';
import { ResetPassword } from './templates/reset';
import { InviteEmail } from './templates/invite';

export interface RenderedEmail {
  subject: string;
  html: string;
  text: string;
}

async function renderBoth(
  locale: string | null | undefined,
  subjectKey: string,
  element: ReactElement,
): Promise<RenderedEmail> {
  const loc: Locale = resolveLocale(locale);
  const [html, text] = await Promise.all([
    render(element),
    render(element, { plainText: true }),
  ]);
  return { subject: t(loc, subjectKey), html, text };
}

export function renderVerifyEmail(
  locale: string | null | undefined,
  url: string,
): Promise<RenderedEmail> {
  const loc = resolveLocale(locale);
  return renderBoth(loc, 'email.verify.subject', (
    <VerifyEmail locale={loc} url={url} />
  ));
}

export function renderResetEmail(
  locale: string | null | undefined,
  url: string,
): Promise<RenderedEmail> {
  const loc = resolveLocale(locale);
  return renderBoth(loc, 'email.reset.subject', (
    <ResetPassword locale={loc} url={url} />
  ));
}

export function renderInviteEmail(
  locale: string | null | undefined,
  url: string,
  role: 'TEACHER' | 'ADMIN' | 'FINANCE' | 'SUPPORT',
): Promise<RenderedEmail> {
  const loc = resolveLocale(locale);
  return renderBoth(loc, 'email.invite.subject', (
    <InviteEmail locale={loc} url={url} role={role} />
  ));
}
