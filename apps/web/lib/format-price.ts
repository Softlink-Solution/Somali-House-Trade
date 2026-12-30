import { t, type Locale } from '@sth/shared';

export function formatPrice(cents: number, locale: Locale): string {
  if (cents === 0) return t(locale, 'pub.free');
  return `$${(cents / 100).toFixed(cents % 100 === 0 ? 0 : 2)}`;
}
