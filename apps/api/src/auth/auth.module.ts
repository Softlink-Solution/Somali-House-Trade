import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { PassportModule } from '@nestjs/passport';
import { AuthController } from './auth.controller';
import { SocialController } from './social.controller';
import { AuthService } from './auth.service';
import { AuthGuard, RolesGuard, TwoFactorGuard } from './guards';
import { GoogleStrategy } from './google.strategy';
import { DiscordStrategy } from './discord.strategy';

const googleEnabled = !!(
  process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
);
const discordEnabled = !!(
  process.env.DISCORD_CLIENT_ID && process.env.DISCORD_CLIENT_SECRET
);

@Module({
  imports: [PassportModule],
  controllers: [AuthController, SocialController],
  providers: [
    AuthService,
    AuthGuard,
    RolesGuard,
    TwoFactorGuard,
    // Social strategies only exist when credentials are configured —
    // the routes 404 otherwise (see SocialController).
    ...(googleEnabled ? [GoogleStrategy] : []),
    ...(discordEnabled ? [DiscordStrategy] : []),
    { provide: APP_GUARD, useClass: AuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
    { provide: APP_GUARD, useClass: TwoFactorGuard },
  ],
  exports: [AuthService],
})
export class AuthModule {}
