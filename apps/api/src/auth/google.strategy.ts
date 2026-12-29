import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Profile, Strategy, VerifyCallback } from 'passport-google-oauth20';
import { AuthService } from './auth.service';

/** Google OAuth2 — env-gated; routes 404 when credentials are absent. */
@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
  constructor(private readonly auth: AuthService) {
    super({
      clientID: process.env.GOOGLE_CLIENT_ID ?? '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? '',
      callbackURL: `${process.env.API_PUBLIC_URL ?? 'http://localhost:3001'}/api/auth/social/google/callback`,
      scope: ['profile', 'email'],
      passReqToCallback: false,
    });
  }

  async validate(
    _accessToken: string,
    _refreshToken: string,
    profile: Profile,
    done: VerifyCallback,
  ): Promise<void> {
    try {
      const email = profile.emails?.[0]?.value;
      const user = await this.auth.findOrCreateSocialUser('google', {
        id: profile.id,
        email,
        name: profile.displayName,
        emailVerified: profile.emails?.[0]?.verified ?? undefined,
      });
      done(null, { id: user.id });
    } catch (err) {
      done(err as Error);
    }
  }
}
