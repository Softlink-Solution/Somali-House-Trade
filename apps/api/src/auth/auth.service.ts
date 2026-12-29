import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { hash, verify } from '@node-rs/argon2';
import { OAuth2Client } from 'google-auth-library';
import type { Request } from 'express';
import type { Role, User } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { EmailService } from '../email/email.service';
import { AuditService } from '../audit/audit.service';
import { sha256, randomToken, encryptSecret, decryptSecret } from '../common/crypto';
import { SESSION_TTL_MS } from '../common/session-cookie';
import type { AuthUser } from './decorators';
import type {
  AcceptInviteDto,
  LoginDto,
  RegisterDto,
  ResetPasswordDto,
} from './dto';
import * as OTPAuth from 'otpauth';
import * as QRCode from 'qrcode';

const ARGON2_OPTS = { memoryCost: 19456, timeCost: 2, parallelism: 1 } as const;
const TWO_FACTOR_PENDING_TTL_S = 300;

export interface SessionResult {
  user: AuthUser;
  token: string;
  expiresAt: Date;
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly email: EmailService,
    private readonly audit: AuditService,
  ) {}

  // ── Registration / login ────────────────────────────────────────────

  async register(dto: RegisterDto): Promise<AuthUser> {
    const email = dto.email.trim().toLowerCase();
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new ConflictException('An account with this email already exists');
    }
    const passwordHash = await hash(dto.password, ARGON2_OPTS);
    const user = await this.prisma.user.create({
      data: {
        email,
        name: dto.name.trim(),
        passwordHash,
        locale: dto.locale ?? 'en',
      },
    });
    await this.email.sendVerificationEmail(user);
    await this.audit.log({
      actorId: user.id,
      action: 'auth.register',
      entity: 'user',
      entityId: user.id,
    });
    return toAuthUser(user);
  }

  /**
   * Returns either a completed session or a pending-2FA token.
   * Social logins reuse completeLogin() so 2FA is never bypassed.
   */
  async login(dto: LoginDto, req: Request): Promise<SessionResult | { twoFactorToken: string }> {
    const email = dto.email.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({ where: { email } });
    const ok =
      user?.passwordHash != null &&
      (await verify(user.passwordHash, dto.password, ARGON2_OPTS).catch(() => false));
    if (!user || !ok) {
      await this.audit.log({
        action: 'auth.login.failed',
        entity: 'user',
        metadata: { email },
        ip: reqIp(req),
      });
      throw new UnauthorizedException('Invalid email or password');
    }
    if (user.twoFactorEnabled) {
      const twoFactorToken = randomToken(24);
      await this.redis.connection.set(
        `2fa:${sha256(twoFactorToken)}`,
        user.id,
        'EX',
        TWO_FACTOR_PENDING_TTL_S,
      );
      return { twoFactorToken };
    }
    return this.completeLogin(user, req);
  }

  async completeTwoFactor(
    twoFactorToken: string,
    code: string,
    req: Request,
  ): Promise<SessionResult> {
    const key = `2fa:${sha256(twoFactorToken)}`;
    const userId = await this.redis.connection.get(key);
    if (!userId) throw new ConflictLike('Two-factor challenge expired');
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user?.twoFactorEnabled) throw new ConflictLike('Two-factor not enabled');

    const valid = await this.checkTwoFactorCode(user, code);
    if (!valid) {
      await this.audit.log({
        actorId: user.id,
        action: 'auth.2fa.failed',
        entity: 'user',
        entityId: user.id,
        ip: reqIp(req),
      });
      throw new ConflictLike('Invalid two-factor code');
    }
    await this.redis.connection.del(key);
    return this.completeLogin(user, req);
  }

  async completeLogin(user: User, req: Request): Promise<SessionResult> {
    const token = randomToken(32);
    const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
    await this.prisma.session.create({
      data: {
        id: sha256(token),
        userId: user.id,
        ip: reqIp(req),
        userAgent: req.headers['user-agent']?.slice(0, 300),
        expiresAt,
      },
    });
    await this.audit.log({
      actorId: user.id,
      action: 'auth.login',
      entity: 'user',
      entityId: user.id,
      ip: reqIp(req),
    });
    return { user: toAuthUser(user), token, expiresAt };
  }

  async setLocale(userId: string, locale: string): Promise<string> {
    const u = await this.prisma.user.update({
      where: { id: userId },
      data: { locale },
      select: { locale: true },
    });
    return u.locale;
  }

  async logout(sessionToken: string | undefined): Promise<void> {
    if (sessionToken) {
      await this.prisma.session.deleteMany({ where: { id: sha256(sessionToken) } });
    }
  }

  // ── Email verification / password reset ─────────────────────────────

  async verifyEmail(token: string): Promise<void> {
    const record = await this.consumeToken(token, 'EMAIL_VERIFY');
    if (!record.user.emailVerifiedAt) {
      await this.prisma.user.update({
        where: { id: record.userId },
        data: { emailVerifiedAt: new Date() },
      });
    }
    await this.audit.log({
      actorId: record.userId,
      action: 'auth.email_verified',
      entity: 'user',
      entityId: record.userId,
    });
  }

  async forgotPassword(email: string): Promise<void> {
    const user = await this.prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() },
    });
    // Always succeed silently — never reveal whether the email exists.
    if (user) await this.email.sendPasswordResetEmail(user);
  }

  async resetPassword(dto: ResetPasswordDto): Promise<void> {
    const record = await this.consumeToken(dto.token, 'PASSWORD_RESET');
    const passwordHash = await hash(dto.password, ARGON2_OPTS);
    await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: record.userId },
        data: { passwordHash },
      }),
      // Revoke every existing session — a reset must kick out old logins.
      this.prisma.session.deleteMany({ where: { userId: record.userId } }),
    ]);
    await this.audit.log({
      actorId: record.userId,
      action: 'auth.password_reset',
      entity: 'user',
      entityId: record.userId,
    });
  }

  private async consumeToken(token: string, type: 'EMAIL_VERIFY' | 'PASSWORD_RESET') {
    const record = await this.prisma.authToken.findUnique({
      where: { tokenHash: sha256(token) },
      include: { user: true },
    });
    if (
      !record ||
      record.type !== type ||
      record.usedAt ||
      record.expiresAt.getTime() < Date.now()
    ) {
      throw new ConflictLike('This link is invalid or has expired');
    }
    await this.prisma.authToken.update({
      where: { id: record.id },
      data: { usedAt: new Date() },
    });
    return record;
  }

  // ── Invitations (staff + teachers are invite-only) ──────────────────

  async acceptInvite(dto: AcceptInviteDto, req: Request): Promise<SessionResult> {
    const invite = await this.prisma.invitation.findUnique({
      where: { tokenHash: sha256(dto.token) },
    });
    if (
      !invite ||
      invite.acceptedAt ||
      invite.expiresAt.getTime() < Date.now()
    ) {
      throw new ConflictLike('This invitation is invalid or has expired');
    }
    const email = invite.email.toLowerCase();
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) throw new ConflictException('An account with this email already exists');

    const passwordHash = await hash(dto.password, ARGON2_OPTS);
    const user = await this.prisma.$transaction(async (tx) => {
      const u = await tx.user.create({
        data: {
          email,
          name: dto.name.trim(),
          passwordHash,
          role: invite.role,
          locale: 'en',
          emailVerifiedAt: new Date(), // admin-vouched invite
        },
      });
      if (invite.role === 'TEACHER') {
        await tx.teacherProfile.create({ data: { userId: u.id } });
      }
      await tx.invitation.update({
        where: { id: invite.id },
        data: { acceptedAt: new Date() },
      });
      return u;
    });

    await this.audit.log({
      actorId: user.id,
      action: 'auth.invite_accepted',
      entity: 'invitation',
      entityId: invite.id,
      metadata: { role: invite.role },
      ip: reqIp(req),
    });
    return this.completeLogin(user, req);
  }

  // ── 2FA ─────────────────────────────────────────────────────────────

  async setupTwoFactor(user: AuthUser) {
    const secret = new OTPAuth.Secret({ size: 20 });
    const totp = new OTPAuth.TOTP({
      issuer: 'Somali Trade House',
      label: user.email,
      secret,
    });
    const otpauthUrl = totp.toString();
    const qrDataUrl = await QRCode.toDataURL(otpauthUrl);
    // Store the pending secret encrypted; it only becomes active on enable.
    await this.redis.connection.set(
      `2fa-setup:${user.id}`,
      encryptSecret(secret.base32),
      'EX',
      600,
    );
    return { secret: secret.base32, otpauthUrl, qrDataUrl };
  }

  async enableTwoFactor(user: AuthUser, code: string) {
    const pending = await this.redis.connection.get(`2fa-setup:${user.id}`);
    if (!pending) throw new ConflictLike('Setup session expired — start again');
    const secretB32 = decryptSecret(pending);
    const totp = new OTPAuth.TOTP({
      issuer: 'Somali Trade House',
      label: user.email,
      secret: OTPAuth.Secret.fromBase32(secretB32),
    });
    const delta = totp.validate({ token: code.trim(), window: 1 });
    if (delta === null) throw new ConflictLike('Invalid code — check your authenticator');

    const recoveryCodes = Array.from({ length: 10 }, () =>
      `${randomToken(3).slice(0, 4).toUpperCase()}-${randomToken(3).slice(0, 4).toUpperCase()}`,
    );
    const hashed = await Promise.all(recoveryCodes.map((c) => hash(c, ARGON2_OPTS)));
    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        twoFactorEnabled: true,
        twoFactorSecret: encryptSecret(secretB32),
        recoveryCodes: JSON.stringify(hashed),
      },
    });
    await this.redis.connection.del(`2fa-setup:${user.id}`);
    await this.audit.log({
      actorId: user.id,
      action: 'auth.2fa_enabled',
      entity: 'user',
      entityId: user.id,
    });
    return { recoveryCodes }; // shown ONCE — only hashes are stored
  }

  async disableTwoFactor(user: AuthUser, code: string) {
    const dbUser = await this.prisma.user.findUniqueOrThrow({ where: { id: user.id } });
    if (!(await this.checkTwoFactorCode(dbUser, code))) {
      throw new ConflictLike('Invalid two-factor code');
    }
    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        twoFactorEnabled: false,
        twoFactorSecret: null,
        recoveryCodes: null,
      },
    });
    await this.audit.log({
      actorId: user.id,
      action: 'auth.2fa_disabled',
      entity: 'user',
      entityId: user.id,
    });
  }

  private async checkTwoFactorCode(user: User, code: string): Promise<boolean> {
    const trimmed = code.trim().replace(/\s+/g, '');
    // TOTP path
    if (user.twoFactorSecret && /^\d{6}$/.test(trimmed)) {
      try {
        const secretB32 = decryptSecret(user.twoFactorSecret);
        const totp = new OTPAuth.TOTP({
          issuer: 'Somali Trade House',
          label: user.email,
          secret: OTPAuth.Secret.fromBase32(secretB32),
        });
        if (totp.validate({ token: trimmed, window: 1 }) !== null) return true;
      } catch {
        /* fall through to recovery codes */
      }
    }
    // Recovery-code path (single use — removed on success)
    if (user.recoveryCodes) {
      const hashes: string[] = JSON.parse(user.recoveryCodes);
      const normalized = trimmed.toUpperCase();
      for (let i = 0; i < hashes.length; i++) {
        if (await verify(hashes[i], normalized, ARGON2_OPTS).catch(() => false)) {
          hashes.splice(i, 1);
          await this.prisma.user.update({
            where: { id: user.id },
            data: { recoveryCodes: JSON.stringify(hashes) },
          });
          await this.audit.log({
            actorId: user.id,
            action: 'auth.2fa_recovery_used',
            entity: 'user',
            entityId: user.id,
          });
          return true;
        }
      }
    }
    return false;
  }

  // ── Social login (Google / Discord) ─────────────────────────────────

  /** Called by passport verify callbacks. Creates or links the account. */
  async findOrCreateSocialUser(
    provider: 'google' | 'discord',
    profile: { id: string; email?: string; name?: string; emailVerified?: boolean },
  ): Promise<User> {
    const account = await this.prisma.oAuthAccount.findUnique({
      where: {
        provider_providerId: { provider, providerId: profile.id },
      },
      include: { user: true },
    });
    if (account) return account.user;

    if (!profile.email) {
      throw new ConflictLike(`${provider} did not provide an email address`);
    }
    const email = profile.email.toLowerCase();
    let user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) {
      user = await this.prisma.user.create({
        data: {
          email,
          name: profile.name ?? email.split('@')[0],
          role: 'STUDENT', // social sign-ups always start as students
          emailVerifiedAt: profile.emailVerified ? new Date() : null,
        },
      });
      await this.audit.log({
        actorId: user.id,
        action: 'auth.social_register',
        entity: 'user',
        entityId: user.id,
        metadata: { provider },
      });
    }
    await this.prisma.oAuthAccount.create({
      data: { userId: user.id, provider, providerId: profile.id },
    });
    return user;
  }

  /** Verify a Google ID token directly (mobile/SPA fallback path). */
  async verifyGoogleIdToken(idToken: string): Promise<User> {
    const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
    const ticket = await client.verifyIdToken({
      idToken,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();
    if (!payload?.sub || !payload.email) {
      throw new UnauthorizedException('Invalid Google token');
    }
    return this.findOrCreateSocialUser('google', {
      id: payload.sub,
      email: payload.email,
      name: payload.name,
      emailVerified: payload.email_verified === true,
    });
  }
}

/** Client-facing auth error → HTTP 400 (invalid/expired tokens, bad codes). */
export class ConflictLike extends BadRequestException {}

function toAuthUser(u: User): AuthUser {
  return {
    id: u.id,
    email: u.email,
    name: u.name,
    role: u.role as Role,
    locale: u.locale,
    emailVerifiedAt: u.emailVerifiedAt,
    twoFactorEnabled: u.twoFactorEnabled,
  };
}

function reqIp(req: Request): string | undefined {
  const fwd = req.headers['cf-connecting-ip'];
  if (typeof fwd === 'string') return fwd;
  return req.ip;
}
