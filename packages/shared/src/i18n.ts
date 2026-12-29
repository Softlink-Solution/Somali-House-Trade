/**
 * Somali Trade House — i18n (English + Somali) from Phase 1.
 * Dictionaries cover auth emails and shared UI strings; feature modules add
 * their own keys in later phases. `t()` falls back to English, then the key.
 */

export const LOCALES = ['en', 'so'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'en';

export function isLocale(v: unknown): v is Locale {
  return typeof v === 'string' && (LOCALES as readonly string[]).includes(v);
}

export function resolveLocale(v: unknown): Locale {
  return isLocale(v) ? v : DEFAULT_LOCALE;
}

type Dict = Record<string, string>;

const en: Dict = {
  'app.name': 'Somali Trade House',
  'app.tagline': 'The House of Somali Traders',

  // Auth emails
  'email.verify.subject': 'Verify your Somali Trade House email',
  'email.verify.heading': 'Verify your email',
  'email.verify.body':
    'Welcome to Somali Trade House. Confirm your email address to secure your account.',
  'email.verify.cta': 'Verify email',
  'email.verify.ignore': 'If you did not create this account, ignore this email.',
  'email.reset.subject': 'Reset your Somali Trade House password',
  'email.reset.heading': 'Reset your password',
  'email.reset.body':
    'We received a request to reset your password. This link expires in 1 hour.',
  'email.reset.cta': 'Reset password',
  'email.reset.ignore':
    'If you did not request this, ignore this email — your password stays unchanged.',
  'email.invite.subject': "You've been invited to Somali Trade House",
  'email.invite.heading': "You're invited",
  'email.invite.staff':
    'You have been invited to join the Somali Trade House team. Accept the invitation to set up your account.',
  'email.invite.teacher':
    'You have been invited to teach on Somali Trade House. Accept the invitation to set up your teacher account.',
  'email.invite.cta': 'Accept invitation',
  'email.invite.expiry': 'This invitation expires in 7 days.',

  // Auth pages
  'auth.signin': 'Sign in',
  'auth.signup': 'Create account',
  'auth.email': 'Email',
  'auth.password': 'Password',
  'auth.name': 'Full name',
  'auth.submit.signin': 'Sign in',
  'auth.submit.signup': 'Create account',
  'auth.have_account': 'Already have an account?',
  'auth.no_account': "Don't have an account?",
  'auth.twofactor': 'Two-factor code',
  'auth.twofactor_hint': 'Enter the 6-digit code from your authenticator app',
  'auth.verify': 'Verify',
  'auth.logout': 'Sign out',
  'auth.dashboard': 'Dashboard',
  'auth.welcome': 'Welcome back',
  'auth.error_generic': 'Something went wrong. Please try again.',
  'auth.error_invalid': 'Invalid email or password.',
  'auth.role': 'Role',

  // Common
  'common.loading': 'Loading…',
};

const so: Dict = {
  'app.name': 'Soomaali Trade House',
  'app.tagline': 'Guriga Ganacsatada Somalia',

  // Auth emails
  'email.verify.subject': 'Xaqiiji email-kaaga Somali Trade House',
  'email.verify.heading': 'Xaqiiji email-kaaga',
  'email.verify.body':
    'Ku soo dhawoow Somali Trade House. Xaqiiji cinwaanka email-kaaga si aad u difaacdo xisaabtaada.',
  'email.verify.cta': 'Xaqiiji email-ka',
  'email.verify.ignore': 'Haddii aadan furin xisaabtan, iska daa email-kan.',
  'email.reset.subject': 'Bedeli erayga sirta ah ee Somali Trade House',
  'email.reset.heading': 'Bedeli erayga sirta ah',
  'email.reset.body':
    'Waxaanu helnay codsi aad ku bedeshay eraygaaga sirta ah. Isku xirka waa la joojin doonaa hal saacad gudihiis.',
  'email.reset.cta': 'Bedeli erayga sirta ah',
  'email.reset.ignore':
    'Haddii aadan codsan eray bixin, iska daa email-kan — eraygaaga waxba isma beddelo.',
  'email.invite.subject': 'Waxaad lagoo casuumay Somali Trade House',
  'email.invite.heading': 'Waad casuumay',
  'email.invite.staff':
    'Waad casuumay inaad ku biirto kooxda Somali Trade House. Qaado casuumaadda si aad u dejiso xisaabtaada.',
  'email.invite.teacher':
    'Waad casuumay inaad waxbarasho ka sameyso Somali Trade House. Qaado casuumaadda si aad u dejiso xisaabtaada macallin.',
  'email.invite.cta': 'Qaado casuumaadda',
  'email.invite.expiry': 'Casuumaaddan waxay 7 maalmood ka baxaysaa.',

  // Auth pages
  'auth.signin': 'Soo gal',
  'auth.signup': 'Samee xisaab',
  'auth.email': 'Email',
  'auth.password': 'Erayga sirta ah',
  'auth.name': 'Magaca oo dhan',
  'auth.submit.signin': 'Soo gal',
  'auth.submit.signup': 'Samee xisaab',
  'auth.have_account': 'Xisaab hore mise ma lihid?',
  'auth.no_account': 'Xisaab ma lihid?',
  'auth.twofactor': 'Koodhka labo-factor',
  'auth.twofactor_hint': 'Geli koodhka 6-lambarka ah ee app-kaaga',
  'auth.verify': 'Xaqiiji',
  'auth.logout': 'Ka bax',
  'auth.dashboard': 'Dashboard-ka',
  'auth.welcome': 'Soo dhawoow markale',
  'auth.error_generic': 'Khalad ayaa dhacay. Fadlan isku day mar kale.',
  'auth.error_invalid': 'Email ama eray sir ah waa khaldan.',
  'auth.role': 'Doorasho',

  // Common
  'common.loading': 'Waa la dejinayaa…',
};

const dictionaries: Record<Locale, Dict> = { en, so };

/** Translate a key for a locale, falling back to English then the key itself. */
export function t(locale: string | null | undefined, key: string): string {
  const loc = resolveLocale(locale);
  return dictionaries[loc][key] ?? dictionaries.en[key] ?? key;
}

/** Interpolate {name} placeholders into a translated string. */
export function ti(
  locale: string | null | undefined,
  key: string,
  vars: Record<string, string>,
): string {
  return Object.entries(vars).reduce(
    (s, [k, v]) => s.replaceAll(`{${k}}`, v),
    t(locale, key),
  );
}
