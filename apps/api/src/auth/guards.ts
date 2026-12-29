import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request, Response } from 'express';
import type { Role } from '@sth/shared';
import { PrismaService } from '../prisma/prisma.service';
import { sha256 } from '../common/crypto';
import {
  SESSION_COOKIE,
  SESSION_TTL_MS,
  setSessionCookie,
  shouldSlideRenew,
} from '../common/session-cookie';
import {
  IS_PUBLIC_KEY,
  ROLES_KEY,
  ALLOW_WITHOUT_2FA_KEY,
  type AuthUser,
} from './decorators';

/** Requires a valid session cookie on every route unless @Public(). */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly prisma: PrismaService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      ctx.getHandler(),
      ctx.getClass(),
    ]);
    if (isPublic) return true;

    const req = ctx.switchToHttp().getRequest<Request>();
    const token = req.cookies?.[SESSION_COOKIE] as string | undefined;
    if (!token) throw new UnauthorizedException('Not authenticated');

    const session = await this.prisma.session.findUnique({
      where: { id: sha256(token) },
      include: { user: true },
    });
    if (!session || session.expiresAt.getTime() < Date.now()) {
      if (session) {
        await this.prisma.session.delete({ where: { id: session.id } }).catch(() => {});
      }
      throw new UnauthorizedException('Session expired');
    }

    // Sliding renewal: extend sessions that are past the halfway point.
    if (shouldSlideRenew(session.expiresAt)) {
      const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
      await this.prisma.session.update({
        where: { id: session.id },
        data: { expiresAt },
      });
      const res = ctx.switchToHttp().getResponse<Response>();
      setSessionCookie(res, token, expiresAt);
    }

    const u = session.user;
    req.user = {
      id: u.id,
      email: u.email,
      name: u.name,
      role: u.role as Role,
      locale: u.locale,
      emailVerifiedAt: u.emailVerifiedAt,
      twoFactorEnabled: u.twoFactorEnabled,
    } satisfies AuthUser;
    return true;
  }
}

/** Enforces @Roles(...) — run after AuthGuard (global guard order). */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(ctx: ExecutionContext): boolean {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      ctx.getHandler(),
      ctx.getClass(),
    ]);
    if (isPublic) return true;

    const required = this.reflector.getAllAndOverride<Role[] | undefined>(
      ROLES_KEY,
      [ctx.getHandler(), ctx.getClass()],
    );
    if (!required || required.length === 0) return true;

    const req = ctx.switchToHttp().getRequest<Request>();
    const user = req.user as AuthUser | undefined;
    if (!user) throw new UnauthorizedException('Not authenticated');
    if (user.role === 'SUPER_ADMIN') return true;
    if (!required.includes(user.role)) {
      throw new ForbiddenException('Insufficient role');
    }
    return true;
  }
}

const STAFF_ROLES = new Set<Role>([
  'SUPER_ADMIN',
  'ADMIN',
  'FINANCE',
  'SUPPORT',
  'TEACHER',
]);

/**
 * Mandatory 2FA for staff roles (PLAN.md §9: "mandatory for staff and
 * teachers"). A staff account without 2FA may only reach routes marked
 * @AllowWithout2fa() — session check, logout, locale, and the 2FA
 * setup/enable pair. Applies to every login path including social OAuth,
 * since enforcement is on the session, not the login method.
 */
@Injectable()
export class TwoFactorGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(ctx: ExecutionContext): boolean {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      ctx.getHandler(),
      ctx.getClass(),
    ]);
    if (isPublic) return true;

    const req = ctx.switchToHttp().getRequest<Request>();
    const user = req.user as AuthUser | undefined;
    if (!user || user.twoFactorEnabled || !STAFF_ROLES.has(user.role)) {
      return true;
    }

    const allow = this.reflector.getAllAndOverride<boolean>(
      ALLOW_WITHOUT_2FA_KEY,
      [ctx.getHandler(), ctx.getClass()],
    );
    if (allow) return true;

    throw new ForbiddenException({
      statusCode: 403,
      message: 'Two-factor authentication setup is required',
      code: 'TWO_FACTOR_SETUP_REQUIRED',
    });
  }
}
