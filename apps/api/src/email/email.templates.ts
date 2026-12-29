import { BRAND, t } from '@sth/shared';
import type { Locale } from '@sth/shared';

export interface RenderedEmail {
  subject: string;
  html: string;
  text: string;
}

interface EmailContent {
  subjectKey: string;
  headingKey: string;
  bodyKey: string;
  ctaKey: string;
  ctaUrl: string;
  ignoreKey?: string;
}

/**
 * Branded, mobile-friendly HTML email. React Email templates replace this
 * renderer later; the shell (logo, colors, footer) already matches brand.
 */
export function renderEmail(
  locale: Locale | string | null | undefined,
  content: EmailContent,
): RenderedEmail {
  const loc = (locale === 'so' ? 'so' : 'en') as Locale;
  const webUrl = process.env.WEB_APP_URL ?? 'http://localhost:3000';
  const logoUrl = `${webUrl}/brand/logo.png`;

  const subject = t(loc, content.subjectKey);
  const heading = t(loc, content.headingKey);
  const body = t(loc, content.bodyKey);
  const cta = t(loc, content.ctaKey);
  const ignore = content.ignoreKey ? t(loc, content.ignoreKey) : '';

  const html = `<!doctype html>
<html lang="${loc}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(subject)}</title></head>
<body style="margin:0;padding:0;background:${BRAND.colors.surface};font-family:Inter,Arial,sans-serif;color:#1f2937;">
  <div style="max-width:560px;margin:0 auto;padding:32px 16px;">
    <div style="background:${BRAND.colors.navy};border-radius:16px 16px 0 0;padding:28px 32px;text-align:center;">
      <img src="${logoUrl}" alt="${BRAND.name}" width="180" style="max-width:180px;height:auto;">
    </div>
    <div style="background:#ffffff;padding:32px;border-radius:0 0 16px 16px;">
      <h1 style="margin:0 0 16px;font-family:'Plus Jakarta Sans',Arial,sans-serif;font-size:22px;color:${BRAND.colors.navy};">${escapeHtml(heading)}</h1>
      <p style="margin:0 0 24px;font-size:15px;line-height:1.6;">${escapeHtml(body)}</p>
      <p style="margin:0 0 28px;text-align:center;">
        <a href="${content.ctaUrl}" style="display:inline-block;background:${BRAND.colors.gold};color:${BRAND.colors.navy};font-weight:700;font-size:15px;text-decoration:none;padding:14px 32px;border-radius:10px;">${escapeHtml(cta)}</a>
      </p>
      <p style="margin:0 0 8px;font-size:12px;color:#6b7280;word-break:break-all;">${escapeHtml(content.ctaUrl)}</p>
      ${ignore ? `<p style="margin:16px 0 0;font-size:12px;color:#9ca3af;">${escapeHtml(ignore)}</p>` : ''}
    </div>
    <p style="text-align:center;font-size:11px;color:#9ca3af;margin-top:20px;">${escapeHtml(t(loc, 'app.name'))} — ${escapeHtml(t(loc, 'app.tagline'))}</p>
  </div>
</body>
</html>`;

  const text = [
    heading,
    '',
    body,
    '',
    `${cta}: ${content.ctaUrl}`,
    ignore ? `\n${ignore}` : '',
    '',
    `— ${t(loc, 'app.name')}`,
  ].join('\n');

  return { subject, html, text };
}

function escapeHtml(s: string): string {
  return s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}
