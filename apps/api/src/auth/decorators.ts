import {
  createParamDecorator,
  SetMetadata,
  type ExecutionContext,
} from '@nestjs/common';
import type { Role } from '@sth/shared';

export const IS_PUBLIC_KEY = 'isPublic';
/** Marks a route as reachable without a session. */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);

export const ROLES_KEY = 'roles';
/** Restricts a route to the listed roles (SUPER_ADMIN always allowed). */
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);

export const ALLOW_WITHOUT_2FA_KEY = 'allowWithout2fa';
/**
 * Staff roles (SUPER_ADMIN/ADMIN/FINANCE/SUPPORT/TEACHER) must have 2FA
 * enabled before reaching any route — except those marked with this.
 */
export const AllowWithout2fa = () => SetMetadata(ALLOW_WITHOUT_2FA_KEY, true);

/** Authenticated user attached to the request by AuthGuard. */
export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: Role;
  locale: string;
  emailVerifiedAt: Date | null;
  twoFactorEnabled: boolean;
}

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthUser => {
    const req = ctx.switchToHttp().getRequest();
    return req.user as AuthUser;
  },
);
