export type UserRole = 'buyer' | 'seller' | 'agent' | 'admin';

export interface UserAvatar {
  url: string;
  fileId: string;
}

export interface NotificationPreferences {
  emailAlerts: boolean;
  appointmentUpdates: boolean;
  messageAlerts: boolean;
  verificationUpdates: boolean;
  savedSearchAlerts: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  avatar: UserAvatar | null;
  bio: string;
  agencyName: string;
  reraId: string;
  city: string;
  isVerified: boolean;
  isActive: boolean;
  notificationPreferences?: NotificationPreferences;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiSuccessResponse<T> {
  success: true;
  message?: string;
  data: T;
  meta?: PaginationMeta;
}

export interface ApiErrorResponse {
  success: false;
  code?: string;
  message: string;
  errors?: Record<string, string[]>;
}
