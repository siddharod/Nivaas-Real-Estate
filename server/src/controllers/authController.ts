import type { Request, Response } from 'express';
import type { AuthenticatedRequest } from '../middleware/auth.js';
import {
  attachAuthCookie,
  clearAuthCookie,
  loginUser,
  registerUser,
  requestPasswordReset,
  resetUserPassword,
} from '../services/authService.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import type {
  ForgotPasswordInput,
  LoginInput,
  RegisterInput,
  ResetPasswordInput,
} from '../validators/authValidators.js';

export const register = asyncHandler(async (req: Request, res: Response) => {
  const user = await registerUser(req.body as RegisterInput);
  attachAuthCookie(res, user);

  sendSuccess(
    res,
    { user: user.toPublicJSON() },
    { statusCode: 201, message: 'Account created successfully.' }
  );
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const user = await loginUser(req.body as LoginInput);
  attachAuthCookie(res, user);

  sendSuccess(
    res,
    { user: user.toPublicJSON() },
    { message: 'Signed in successfully.' }
  );
});

export const logout = asyncHandler(async (_req: Request, res: Response) => {
  clearAuthCookie(res);
  sendSuccess(res, null, { message: 'Signed out successfully.' });
});

export const getCurrentUser = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      throw new AppError('Authentication required.', 401, 'UNAUTHORIZED');
    }

    sendSuccess(res, { user: req.user.toPublicJSON() });
  }
);

export const forgotPassword = asyncHandler(async (req: Request, res: Response) => {
  await requestPasswordReset(req.body as ForgotPasswordInput);

  sendSuccess(res, null, {
    message:
      'If an account exists for that email, a password reset link has been sent.',
  });
});

export const resetPassword = asyncHandler(async (req: Request, res: Response) => {
  await resetUserPassword(req.body as ResetPasswordInput);
  clearAuthCookie(res);

  sendSuccess(res, null, {
    message: 'Password has been reset successfully. Please sign in.',
  });
});
