import {
  IsEmail,
  IsIn,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import { LOCALES } from '@sth/shared';

const PASSWORD_RULE =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,128}$/;

export class RegisterDto {
  @IsString() @MinLength(2) @MaxLength(120)
  name!: string;

  @IsEmail() @MaxLength(254)
  email!: string;

  @Matches(PASSWORD_RULE, {
    message: 'Password must be 8-128 chars with upper, lower and digit',
  })
  password!: string;

  @IsOptional() @IsIn([...LOCALES])
  locale?: string;
}

export class LoginDto {
  @IsEmail() @MaxLength(254)
  email!: string;

  @IsString() @MinLength(1) @MaxLength(128)
  password!: string;
}

export class TwoFactorVerifyDto {
  @IsString() @MinLength(10) @MaxLength(128)
  twoFactorToken!: string;

  /** TOTP code (6 digits) or a recovery code. */
  @IsString() @MinLength(6) @MaxLength(64)
  code!: string;
}

export class VerifyEmailDto {
  @IsString() @MinLength(20) @MaxLength(128)
  token!: string;
}

export class ForgotPasswordDto {
  @IsEmail() @MaxLength(254)
  email!: string;
}

export class ResetPasswordDto {
  @IsString() @MinLength(20) @MaxLength(128)
  token!: string;

  @Matches(PASSWORD_RULE, {
    message: 'Password must be 8-128 chars with upper, lower and digit',
  })
  password!: string;
}

export class AcceptInviteDto {
  @IsString() @MinLength(20) @MaxLength(128)
  token!: string;

  @IsString() @MinLength(2) @MaxLength(120)
  name!: string;

  @Matches(PASSWORD_RULE, {
    message: 'Password must be 8-128 chars with upper, lower and digit',
  })
  password!: string;
}

export class TwoFactorCodeDto {
  @IsString() @MinLength(6) @MaxLength(64)
  code!: string;
}

export class UpdateLocaleDto {
  @IsIn([...LOCALES])
  locale!: string;
}
