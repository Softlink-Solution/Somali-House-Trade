import type { Role } from '@sth/shared';

/**
 * Role → area permission matrix (docs/PLAN.md section 4).
 * SUPER_ADMIN is implicitly allowed everywhere — enforced in RolesGuard.
 * This table documents intent and is asserted by tests; controllers declare
 * their allowed roles via @Roles(...) which must stay consistent with it.
 */
export const AREA_ROLES: Record<string, Role[]> = {
  'admin.users': ['ADMIN'],
  'admin.invites': ['ADMIN'],
  'admin.courses': ['ADMIN'],
  'admin.content': ['ADMIN'],
  'admin.reviews': ['ADMIN'],
  'teacher.own': ['TEACHER'],
  'student.enrollments': ['STUDENT'],
  'finance.payments': ['FINANCE'],
  'finance.payouts': ['FINANCE'],
  'support.tickets': ['SUPPORT', 'ADMIN'],
};
