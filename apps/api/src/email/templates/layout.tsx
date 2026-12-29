import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Img,
  Section,
  Text,
} from '@react-email/components';
import type { ReactNode } from 'react';
import { BRAND, t, type Locale } from '@sth/shared';

const NAVY = BRAND.colors.navy;
const BLUE = BRAND.colors.blue;
const GOLD = BRAND.colors.gold;
const SURFACE = BRAND.colors.surface;

export function EmailLayout({
  locale,
  preview,
  children,
}: {
  locale: Locale;
  preview: string;
  children: ReactNode;
}) {
  const webUrl = process.env.WEB_APP_URL ?? 'http://localhost:3000';
  return (
    <Html lang={locale}>
      <Head />
      <Body style={{ margin: 0, padding: 0, backgroundColor: SURFACE }}>
        {/* preview text (hidden) */}
        <div style={{ display: 'none', maxHeight: 0, overflow: 'hidden' }}>
          {preview}
        </div>
        <Container style={{ maxWidth: 560, margin: '0 auto', padding: '32px 16px' }}>
          <Section
            style={{
              backgroundColor: NAVY,
              borderRadius: '16px 16px 0 0',
              padding: '28px 32px',
              textAlign: 'center',
            }}
          >
            <Img
              src={`${webUrl}/brand/logo.png`}
              alt={BRAND.name}
              width="180"
              style={{ maxWidth: 180, height: 'auto' }}
            />
          </Section>
          <Section
            style={{
              backgroundColor: '#ffffff',
              padding: '32px',
              borderRadius: '0 0 16px 16px',
            }}
          >
            {children}
          </Section>
          <Text
            style={{
              textAlign: 'center',
              fontSize: 11,
              color: '#9ca3af',
              marginTop: 20,
            }}
          >
            {t(locale, 'app.name')} — {t(locale, 'app.tagline')}
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

export function EmailHeading({ children }: { children: ReactNode }) {
  return (
    <Heading
      style={{
        margin: '0 0 16px',
        fontSize: 22,
        color: NAVY,
      }}
    >
      {children}
    </Heading>
  );
}

export function EmailBody({ children }: { children: ReactNode }) {
  return (
    <Text style={{ margin: '0 0 24px', fontSize: 15, lineHeight: '1.6', color: '#1f2937' }}>
      {children}
    </Text>
  );
}

export function EmailButton({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Section style={{ textAlign: 'center', margin: '0 0 28px' }}>
      <a
        href={href}
        style={{
          display: 'inline-block',
          backgroundColor: GOLD,
          color: NAVY,
          fontWeight: 700,
          fontSize: 15,
          textDecoration: 'none',
          padding: '14px 32px',
          borderRadius: 10,
        }}
      >
        {children}
      </a>
    </Section>
  );
}

export function EmailLink({ href }: { href: string }) {
  return (
    <Text style={{ margin: '0 0 8px', fontSize: 12, color: '#6b7280', wordBreak: 'break-all' }}>
      {href}
    </Text>
  );
}

export function EmailFooter({ children }: { children?: ReactNode }) {
  return children ? (
    <>
      <Hr style={{ borderColor: '#e5e7eb', margin: '16px 0' }} />
      <Text style={{ margin: 0, fontSize: 12, color: '#9ca3af' }}>{children}</Text>
    </>
  ) : null;
}

export { NAVY, BLUE, GOLD, SURFACE };
