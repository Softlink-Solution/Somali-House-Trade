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
const RETURN_COOKIE = 'sth_social_return';
const RETURN_COOKIE_TTL_S = 600;

/** Origins we are allowed to bounce the browser back to after OAuth. */
function allowedWebOrigins(): Set<string> {
  const origins = new Set([WEB_URL()]);
  for (const o of (process.env.API_CORS_ORIGINS ?? '').split(',')) {
    const t = o.trim();
    if (t) origins.add(t);
  }
  return origins;
}

/**
 * The web origin that started the OAuth flow, captured from the Referer of
 * the /auth/social/:provider navigation and returned via cookie on callback.
 * Falls back to WEB_APP_URL. Only allowlisted origins are honored.
 */
function returnOrigin(req: Request): string {
  const raw = req.cookies?.[RETURN_COOKIE];
  if (typeof raw === 'string' && allowedWebOrigins().has(raw)) return raw;
  return WEB_URL();
}

function redirectTo(res: Response, origin: string, path: string): void {
  if (res.headersSent || res.writableEnded) return;
  res.clearCookie(RETURN_COOKIE, { path: '/' });
  res.redirect(`${origin}${path}`);
}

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
    // Remember which web app started the flow so the callback can send the
    // browser back there (works for localhost AND the public Vercel domain).
    const referer = req.headers.referer;
    if (referer) {
      try {
        const origin = new URL(referer).origin;
        if (allowedWebOrigins().has(origin)) {
          res.cookie(RETURN_COOKIE, origin, {
            httpOnly: true,
            sameSite: 'lax',
            secure: origin.startsWith('https:'),
            maxAge: RETURN_COOKIE_TTL_S * 1000,
            path: '/',
          });
        }
      } catch {
        /* ignore malformed referer */
      }
    }
    // Per-request callbackURL: passport-oauth2 uses it for both the
    // authorization redirect and the token exchange, so the flow works on
    // localhost AND the public tunnel hostname with one deployment.
    const host = String(req.headers.host ?? 'localhost:3001');
    const isLocal = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host);
    const fwdProto = String(req.headers['x-forwarded-proto'] ?? '').split(',')[0].trim();
    const proto = fwdProto || (isLocal ? 'http' : 'https');
    const callbackURL = `${proto}://${host}/api/auth/social/${provider}/callback`;
    passport.authenticate(provider, {
      session: false,
      // Supported by passport-oauth2 at runtime (per-request override used
      // for both the authorize redirect and token exchange).
      callbackURL,
    } as passport.AuthenticateOptions)(req, res, () => {});
  }

  @Public() @Get(':provider/callback')
  callback(@Req() req: Request, @Res() res: Response) {
    const provider = this.provider(param(req));
    passport.authenticate(
      provider,
      { session: false },
      (err: unknown, passportUser: { id: string } | false, info?: unknown) => {
        void this.finish(provider, err, passportUser, info, req, res);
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
    info: unknown,
    req: Request,
    res: Response,
  ): Promise<void> {
    if (res.headersSent || res.writableEnded) return;
    const web = returnOrigin(req);
    const fail = () => redirectTo(res, web, `/login?error=${provider}`);
    const done = (path: string) => redirectTo(res, web, path);
    try {
      if (err) {
        this.logger.warn(
          `${provider} auth error: ${String(err)} info=${JSON.stringify(info)}`,
        );
        return fail();
      }
      if (!passportUser) {
        this.logger.warn(
          `${provider} auth failed (no user) info=${JSON.stringify(info)}`,
        );
        return fail();
      }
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
        return done(`/login?twoFactorToken=${twoFactorToken}`);
      }

      const session = await this.auth.completeLogin(user, req);
      setSessionCookie(res, session.token, session.expiresAt);
      done('/dashboard');
    } catch (e) {
      this.logger.error(`${provider} login failed: ${String(e)}`);
      fail();
    }
  }
}
