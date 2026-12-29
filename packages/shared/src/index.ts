/**
 * Somali Trade House — shared constants and types used by apps/web and apps/api.
 * Source of truth for brand values: docs/PLAN.md section 10.
 */

export const BRAND = {
  name: 'Somali Trade House',
  shortName: 'STH',
  tagline: 'The House of Somali Traders',
  colors: {
    navy: '#001C53',
    blue: '#0178D7',
    gold: '#DC8E06',
    surface: '#F6F8FC',
  },
} as const;

/** User roles — enforcement lives in apps/api (docs/PLAN.md section 4). */
export const ROLES = [
  'SUPER_ADMIN',
  'ADMIN',
  'FINANCE',
  'SUPPORT',
  'TEACHER',
  'STUDENT',
] as const;

export type Role = (typeof ROLES)[number];

export * from './i18n';
