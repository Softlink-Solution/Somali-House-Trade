import { Injectable } from '@nestjs/common';
import type { User } from '@prisma/client';
import { renderEmail } from './email.templates';
import { EmailQueueService } from './email.queue';
import { sha256, randomToken } from '../common/crypto';
import { PrismaService } from '../prisma/prisma.service';
import type { TokenType } from '@prisma/client';

const WEB_URL = () => process.env.WEB_APP_URL ?? 'http://localhost:3000';

/**
 * High-level transactional email API used by AuthService/AdminService.
 * Every method creates a single-use token row (where applicable), renders a
 * localized template and enqueues the send — the worker delivers it.
 */
@Injectable()
export class EmailService {
  constructor(
    private readonly queue: EmailQueueService,
    private readonly prisma: PrismaService,
  ) {}

  /** Creates an AuthToken row and returns the RAW token (only ever emailed). */
  async createToken(userId: string, type: TokenType, ttlMs: number) {
    const raw = randomToken(32);
    await this.prisma.authToken.create({
      data: {
        userId,
        type,
        tokenHash: sha256(raw),
        expiresAt: new Date(Date.now() + ttlMs),
      },
    });
    return raw;
  }

  async sendVerificationEmail(user: User): Promise<void> {
    const token = await this.createToken(user.id, 'EMAIL_VERIFY', 24 * 3600_000);
    const url = `${WEB_URL()}/verify-email?token=${token}`;
    const rendered = renderEmail(user.locale, {
      subjectKey: 'email.verify.subject',
      headingKey: 'email.verify.heading',
      bodyKey: 'email.verify.body',
      ctaKey: 'email.verify.cta',
      ctaUrl: url,
      ignoreKey: 'email.verify.ignore',
    });
    await this.queue.enqueue({
      to: user.email,
      subject: rendered.subject,
      html: rendered.html,
      text: rendered.text,
      idempotencyKey: `verify-${sha256(token)}`,
    });
  }

  async sendPasswordResetEmail(user: User): Promise<void> {
    const token = await this.createToken(user.id, 'PASSWORD_RESET', 3600_000);
    const url = `${WEB_URL()}/reset-password?token=${token}`;
    const rendered = renderEmail(user.locale, {
      subjectKey: 'email.reset.subject',
      headingKey: 'email.reset.heading',
      bodyKey: 'email.reset.body',
      ctaKey: 'email.reset.cta',
      ctaUrl: url,
      ignoreKey: 'email.reset.ignore',
    });
    await this.queue.enqueue({
      to: user.email,
      subject: rendered.subject,
      html: rendered.html,
      text: rendered.text,
      idempotencyKey: `reset-${sha256(token)}`,
    });
  }

  async sendInvitationEmail(opts: {
    email: string;
    locale?: string | null;
    role: 'TEACHER' | 'ADMIN' | 'FINANCE' | 'SUPPORT';
    token: string;
  }): Promise<void> {
    const url = `${WEB_URL()}/accept-invite?token=${opts.token}`;
    const teacher = opts.role === 'TEACHER';
    const rendered = renderEmail(opts.locale, {
      subjectKey: 'email.invite.subject',
      headingKey: 'email.invite.heading',
      bodyKey: teacher ? 'email.invite.teacher' : 'email.invite.staff',
      ctaKey: 'email.invite.cta',
      ctaUrl: url,
      ignoreKey: 'email.invite.expiry',
    });
    await this.queue.enqueue({
      to: opts.email,
      subject: rendered.subject,
      html: rendered.html,
      text: rendered.text,
      idempotencyKey: `invite-${sha256(opts.token)}`,
    });
  }
}
