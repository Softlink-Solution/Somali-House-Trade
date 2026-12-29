import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import DiscordOAuth2Strategy from 'passport-discord';
import { AuthService } from './auth.service';

type VerifyCallback = (err?: unknown, user?: unknown, info?: object) => void;
type DiscordProfile = DiscordOAuth2Strategy.Profile;

/** Discord OAuth2 — env-gated; routes 404 when credentials are absent. */
@Injectable()
export class DiscordStrategy extends PassportStrategy(
  DiscordOAuth2Strategy,
  'discord',
) {
  constructor(private readonly auth: AuthService) {
    super({
      clientID: process.env.DISCORD_CLIENT_ID ?? '',
      clientSecret: process.env.DISCORD_CLIENT_SECRET ?? '',
      callbackURL: `${process.env.API_PUBLIC_URL ?? 'http://localhost:3001'}/api/auth/social/discord/callback`,
      scope: ['identify', 'email'],
      passReqToCallback: false,
    });
  }

  async validate(
    _accessToken: string,
    _refreshToken: string,
    profile: DiscordProfile,
    done: VerifyCallback,
  ): Promise<void> {
    try {
      const user = await this.auth.findOrCreateSocialUser('discord', {
        id: profile.id,
        email: profile.email,
        name: profile.global_name ?? profile.username,
        emailVerified: profile.verified,
      });
      done(null, { id: user.id });
    } catch (err) {
      done(err as Error);
    }
  }
}
