import bcrypt from 'bcrypt';
import type { CookieOptions, Response } from 'express';
import { env } from '../config/env.js';
import { User, type IUser } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { generateSecureToken, hashToken, signAuthToken } from '../utils/tokenUtils.js';
import type {
  ForgotPasswordInput,
  LoginInput,
  RegisterInput,
  ResetPasswordInput,
  UpdatePasswordInput,
  UpdateProfileInput,
} from '../validators/authValidators.js';
import { sendPasswordResetEmail, sendWelcomeEmail } from './emailService.js';

const BCRYPT_SALT_ROUNDS = 12;
const RESET_TOKEN_TTL_MS = 30 * 60 * 1000; // 30 minutes

export function getAuthCookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: env.isProduction ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  };
}

export function attachAuthCookie(res: Response, user: IUser): string {
  const token = signAuthToken({
    sub: user._id.toString(),
    role: user.role,
    email: user.email,
  });
  res.cookie(env.COOKIE_NAME, token, getAuthCookieOptions());
  return token;
}

export function clearAuthCookie(res: Response): void {
  res.clearCookie(env.COOKIE_NAME, {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: env.isProduction ? 'none' : 'lax',
    path: '/',
  });
}

export async function registerUser(input: RegisterInput): Promise<IUser> {
  const existing = await User.findOne({ email: input.email });
  if (existing) {
    throw new AppError(
      'An account with this email address already exists.',
      409,
      'EMAIL_ALREADY_EXISTS'
    );
  }

  const passwordHash = await bcrypt.hash(input.password, BCRYPT_SALT_ROUNDS);

  const user = await User.create({
    name: input.name,
    email: input.email,
    passwordHash,
    phone: input.phone,
    role: input.role,
    city: input.city,
    agencyName: input.agencyName,
    reraId: input.reraId,
    lastLoginAt: new Date(),
  });

  // Fire-and-forget welcome email so transient SMTP hiccups don't block registration
  sendWelcomeEmail(user.email, user.name, user.role).catch((err) => {
    if (!env.isTest) {
      console.error('[Nivaas] Failed to send welcome email:', err);
    }
  });

  return user;
}

export async function loginUser(input: LoginInput): Promise<IUser> {
  const user = await User.findOne({ email: input.email }).select('+passwordHash');
  if (!user) {
    throw new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS');
  }

  if (!user.isActive) {
    throw new AppError(
      'Your account has been suspended. Please contact support.',
      403,
      'ACCOUNT_SUSPENDED'
    );
  }

  const isPasswordValid = await bcrypt.compare(input.password, user.passwordHash);
  if (!isPasswordValid) {
    throw new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS');
  }

  user.lastLoginAt = new Date();
  await user.save();

  return user;
}

export async function requestPasswordReset(input: ForgotPasswordInput): Promise<void> {
  const user = await User.findOne({ email: input.email });
  if (!user || !user.isActive) {
    // Uniform silent success prevents account enumeration
    return;
  }

  const { rawToken, tokenHash } = generateSecureToken();
  user.resetPasswordTokenHash = tokenHash;
  user.resetPasswordExpires = new Date(Date.now() + RESET_TOKEN_TTL_MS);
  await user.save();

  await sendPasswordResetEmail(user.email, user.name, rawToken);
}

export async function resetUserPassword(input: ResetPasswordInput): Promise<void> {
  const tokenHash = hashToken(input.token);

  const user = await User.findOne({
    resetPasswordTokenHash: tokenHash,
    resetPasswordExpires: { $gt: new Date() },
  }).select('+resetPasswordTokenHash +resetPasswordExpires +passwordHash');

  if (!user) {
    throw new AppError(
      'Password reset link is invalid or has expired.',
      400,
      'INVALID_OR_EXPIRED_RESET_TOKEN'
    );
  }

  user.passwordHash = await bcrypt.hash(input.password, BCRYPT_SALT_ROUNDS);
  user.resetPasswordTokenHash = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();
}

export async function updateUserProfile(
  userId: string,
  input: UpdateProfileInput
): Promise<IUser> {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User not found.', 404, 'USER_NOT_FOUND');
  }

  if (input.name !== undefined) user.name = input.name;
  if (input.phone !== undefined) user.phone = input.phone;
  if (input.bio !== undefined) user.bio = input.bio;
  if (input.agencyName !== undefined) user.agencyName = input.agencyName;
  if (input.reraId !== undefined) user.reraId = input.reraId;
  if (input.city !== undefined) user.city = input.city;

  await user.save();
  return user;
}

export async function updateUserPassword(
  userId: string,
  input: UpdatePasswordInput
): Promise<void> {
  const user = await User.findById(userId).select('+passwordHash');
  if (!user) {
    throw new AppError('User not found.', 404, 'USER_NOT_FOUND');
  }

  const isCurrentValid = await bcrypt.compare(input.currentPassword, user.passwordHash);
  if (!isCurrentValid) {
    throw new AppError('Current password is incorrect.', 400, 'INVALID_CURRENT_PASSWORD');
  }

  user.passwordHash = await bcrypt.hash(input.newPassword, BCRYPT_SALT_ROUNDS);
  await user.save();
}
