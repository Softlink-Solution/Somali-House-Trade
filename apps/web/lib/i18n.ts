import { t, ti, tc, resolveLocale, LOCALES, type Locale } from '@sth/shared';

export { t, ti, tc, LOCALES };
export type { Locale };

const COOKIE = 'sth_locale';

/** Resolve UI locale: saved cookie → browser language → English. */
export function readLocale(): Locale {
  if (typeof document === 'undefined') return 'en';
  const m = document.cookie.match(new RegExp(`(?:^|;\\s*)${COOKIE}=(en|so)`));
  if (m) return m[1] as Locale;
  return navigator.language?.toLowerCase().startsWith('so') ? 'so' : 'en';
}

export function setLocale(locale: Locale): void {
  document.cookie = `${COOKIE}=${locale};path=/;max-age=31536000;samesite=lax`;
}

/** Shorthand: translate for the current page locale. */
export function tr(key: string, locale?: Locale): string {
  return t(locale ?? readLocale(), key);
}
