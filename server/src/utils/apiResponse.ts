import type { Response } from 'express';

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiSuccessPayload<T> {
  success: true;
  message?: string;
  data: T;
  meta?: PaginationMeta;
}

export function sendSuccess<T>(
  res: Response,
  data: T,
  options?: {
    statusCode?: number;
    message?: string;
    meta?: PaginationMeta;
  }
): Response<ApiSuccessPayload<T>> {
  const statusCode = options?.statusCode ?? 200;
  const payload: ApiSuccessPayload<T> = {
    success: true,
    data,
  };

  if (options?.message) {
    payload.message = options.message;
  }
  if (options?.meta) {
    payload.meta = options.meta;
  }

  return res.status(statusCode).json(payload);
}
