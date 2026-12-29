import {
  Controller,
  Get,
  Logger,
  NotFoundException,
  Req,
  Res,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import passport from 'passport';
import type { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { Public } from './decorators';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { setSessionCookie } from '../common/session-cookie';
import { randomToken, sha256 } from '../common/crypto';

const WEB_URL = () => process.env.WEB_APP_URL ?? 'http://localhost:3000';
const TWO_FACTOR_PENDING_TTL_S = 300;

type Provider = 'google' | 'discord';

function param(req: Request): string {
  const p = req.params.provider;
  return Array.isArray(p) ? p[0] : p;
}

function providerEnabled(provider: Provider): boolean {
  return provider === 'google'
    ? !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET)
    : !!(process.env.DISCORD_CLIENT_ID && process.env.DISCORD_CLIENT_SECRET);
}

/**
 * Social sign-in (Google / Discord). Env-gated: 404 until credentials are
 * configured. Social login NEVER bypasses 2FA — users with TOTP enabled are
 * redirected to the same pending-challenge flow as password login.
 */
@ApiTags('auth')
@Controller('auth/social')
export class SocialController {
  private readonly logger = new Logger(SocialController.name);

  constructor(
    private readonly auth: AuthService,
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  @Public() @Get(':provider')
  start(@Req() req: Request, @Res() res: Response) {
    const provider = this.provider(param(req));
    passport.authenticate(provider, { session: false })(req, res, () => {});
  }

  @Public() @Get(':provider/callback')
  callback(@Req() req: Request, @Res() res: Response) {
    const provider = this.provider(param(req));
    passport.authenticate(
      provider,
      { session: false },
      (err: unknown, passportUser: { id: string } | false) => {
        void this.finish(provider, err, passportUser, req, res);
      },
    )(req, res, () => {});
  }

  private provider(raw: string): Provider {
    const provider = raw as Provider;
    if (!providerEnabled(provider)) {
      throw new NotFoundException();
    }
    return provider;
  }

  private async finish(
    provider: Provider,
    err: unknown,
    passportUser: { id: string } | false,
    req: Request,
    res: Response,
  ): Promise<void> {
    const fail = () => {
      if (res.headersSent || res.writableEnded) return;
      res.redirect(`${WEB_URL()}/login?error=${provider}`);
    };
    try {
      if (err) {
        this.logger.warn(`${provider} auth error: ${String(err)}`);
        return fail();
      }
      if (!passportUser) return fail();
      const user = await this.prisma.user.findUnique({
        where: { id: passportUser.id },
      });
      if (!user) return fail();

      if (user.twoFactorEnabled) {
        // Same pending-challenge contract as password login.
        const twoFactorToken = randomToken(24);
        await this.redis.connection.set(
          `2fa:${sha256(twoFactorToken)}`,
          user.id,
          'EX',
          TWO_FACTOR_PENDING_TTL_S,
        );
        res.redirect(`${WEB_URL()}/login?twoFactorToken=${twoFactorToken}`);
        return;
      }

      const session = await this.auth.completeLogin(user, req);
      setSessionCookie(res, session.token, session.expiresAt);
      res.redirect(`${WEB_URL()}/dashboard`);
    } catch (e) {
      this.logger.error(`${provider} login failed: ${String(e)}`);
      fail();
    }
  }
}
