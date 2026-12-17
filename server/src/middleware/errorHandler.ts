import type { NextFunction, Request, Response } from 'express';
import mongoose from 'mongoose';
import { ZodError } from 'zod';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

interface MongoDuplicateError extends Error {
  code?: number;
  keyValue?: Record<string, unknown>;
}

export function notFoundHandler(req: Request, _res: Response, next: NextFunction): void {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404, 'ROUTE_NOT_FOUND'));
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  let statusCode = 500;
  let code = 'INTERNAL_ERROR';
  let message = 'Something went wrong. Please try again later.';
  let errors: Record<string, string[]> | undefined;

  if (err instanceof AppError) {
    statusCode = err.statusCode;
    code = err.code;
    message = err.message;
    errors = err.errors;
  } else if (err instanceof ZodError) {
    statusCode = 400;
    code = 'VALIDATION_ERROR';
    message = 'Validation failed. Please check your input.';
    errors = {};
    for (const issue of err.issues) {
      const pathKey = issue.path.join('.') || 'root';
      if (!errors[pathKey]) {
        errors[pathKey] = [];
      }
      errors[pathKey].push(issue.message);
    }
  } else if (err instanceof mongoose.Error.ValidationError) {
    statusCode = 400;
    code = 'MONGOOSE_VALIDATION_ERROR';
    message = 'Invalid data provided.';
    errors = {};
    for (const [field, fieldErr] of Object.entries(err.errors)) {
      errors[field] = [fieldErr.message];
    }
  } else if (err instanceof mongoose.Error.CastError) {
    statusCode = 400;
    code = 'INVALID_IDENTIFIER';
    message = `Invalid ${err.path}: ${String(err.value)}`;
  } else if (typeof err === 'object' && err !== null && (err as MongoDuplicateError).code === 11000) {
    statusCode = 409;
    code = 'DUPLICATE_RESOURCE';
    const keyValue = (err as MongoDuplicateError).keyValue ?? {};
    const fields = Object.keys(keyValue);
    message = fields.length > 0
      ? `A record with this ${fields.join(', ')} already exists.`
      : 'Resource already exists.';
  } else if (err instanceof Error && err.name === 'JsonWebTokenError') {
    statusCode = 401;
    code = 'INVALID_TOKEN';
    message = 'Authentication token is invalid.';
  } else if (err instanceof Error && err.name === 'TokenExpiredError') {
    statusCode = 401;
    code = 'TOKEN_EXPIRED';
    message = 'Authentication session has expired. Please sign in again.';
  } else if (err instanceof Error && !env.isProduction) {
    message = err.message;
  }

  if (statusCode >= 500 && !env.isTest) {
    console.error('[Nivaas Server Error]', err);
  }

  res.status(statusCode).json({
    success: false,
    code,
    message,
    ...(errors ? { errors } : {}),
  });
}
