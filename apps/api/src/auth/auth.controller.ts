import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  Req,
  Res,
  UnauthorizedException,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { ApiTags } from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { AuthService } from './auth.service';
import {
  AllowWithout2fa,
  CurrentUser,
  Public,
  type AuthUser,
} from './decorators';
import {
  SESSION_COOKIE,
  setSessionCookie,
} from '../common/session-cookie';
import {
  AcceptInviteDto,
  ForgotPasswordDto,
  LoginDto,
  RegisterDto,
  ResetPasswordDto,
  TwoFactorCodeDto,
  TwoFactorVerifyDto,
  UpdateLocaleDto,
  VerifyEmailDto,
} from './dto';

/**
 * Auth endpoints. Everything is @Public unless noted — the global AuthGuard
 * still requires a session for non-public routes (e.g. /auth/me, /auth/2fa/*).
 * Auth routes are throttled harder than the global 300/min baseline.
 */
@ApiTags('auth')
@Controller('auth')
@Throttle({ default: { ttl: 60_000, limit: 20 } })
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Public() @Post('register')
  async register(@Body() dto: RegisterDto) {
    const user = await this.auth.register(dto);
    return { user };
  }

  @Public() @Post('login') @HttpCode(200)
  async login(@Body() dto: LoginDto, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const result = await this.auth.login(dto, req);
    if ('twoFactorToken' in result) {
      return { twoFactorRequired: true, twoFactorToken: result.twoFactorToken };
    }
    setSessionCookie(res, result.token, result.expiresAt);
    return { twoFactorRequired: false, user: result.user };
  }

  @Public() @Post('2fa/verify') @HttpCode(200)
  async verifyTwoFactor(
    @Body() dto: TwoFactorVerifyDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.auth.completeTwoFactor(dto.twoFactorToken, dto.code, req);
    setSessionCookie(res, result.token, result.expiresAt);
    return { user: result.user };
  }

  @Public() @Get('providers')
  providers() {
    return {
      google: !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET),
      discord: !!(process.env.DISCORD_CLIENT_ID && process.env.DISCORD_CLIENT_SECRET),
    };
  }

  @AllowWithout2fa()
  @Get('me')
  async me(@CurrentUser() user: AuthUser) {
    return { user };
  }

  @AllowWithout2fa()
  @Post('logout') @HttpCode(204)
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    await this.auth.logout(req.cookies?.[SESSION_COOKIE]);
    setSessionCookie(res, null);
  }

  @Public() @Post('verify-email') @HttpCode(204)
  async verifyEmail(@Body() dto: VerifyEmailDto) {
    await this.auth.verifyEmail(dto.token);
  }

  @Public() @Post('forgot-password') @HttpCode(204)
  async forgotPassword(@Body() dto: ForgotPasswordDto) {
    await this.auth.forgotPassword(dto.email);
  }

  @Public() @Post('reset-password') @HttpCode(204)
  async resetPassword(@Body() dto: ResetPasswordDto) {
    await this.auth.resetPassword(dto);
  }

  @Public() @Post('accept-invite') @HttpCode(200)
  async acceptInvite(
    @Body() dto: AcceptInviteDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.auth.acceptInvite(dto, req);
    setSessionCookie(res, result.token, result.expiresAt);
    return { user: result.user };
  }

  // ── 2FA management (authenticated) ──────────────────────────────────

  @AllowWithout2fa()
  @Post('2fa/setup')
  async setup2fa(@CurrentUser() user: AuthUser) {
    return this.auth.setupTwoFactor(user);
  }

  @AllowWithout2fa()
  @Post('2fa/enable')
  async enable2fa(@CurrentUser() user: AuthUser, @Body() dto: TwoFactorCodeDto) {
    return this.auth.enableTwoFactor(user, dto.code);
  }

  @Post('2fa/disable') @HttpCode(204)
  async disable2fa(@CurrentUser() user: AuthUser, @Body() dto: TwoFactorCodeDto) {
    await this.auth.disableTwoFactor(user, dto.code);
  }

  @AllowWithout2fa()
  @Post('locale')
  async setLocale(@CurrentUser() user: AuthUser, @Body() dto: UpdateLocaleDto) {
    return { locale: await this.auth.setLocale(user.id, dto.locale) };
  }
}
