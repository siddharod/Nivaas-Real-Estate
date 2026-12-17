import { apiClient } from './client';
import type { ApiSuccessResponse, User } from '../types/auth';

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  phone?: string;
  role: 'buyer' | 'seller' | 'agent';
  city?: string;
  agencyName?: string;
  reraId?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface UpdateProfileRequest {
  name?: string;
  phone?: string;
  bio?: string;
  agencyName?: string;
  reraId?: string;
  city?: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export const authApi = {
  async register(payload: RegisterRequest) {
    const { data } = await apiClient.post<ApiSuccessResponse<{ user: User }>>(
      '/auth/register',
      payload
    );
    return data;
  },

  async login(payload: LoginRequest) {
    const { data } = await apiClient.post<ApiSuccessResponse<{ user: User }>>(
      '/auth/login',
      payload
    );
    return data;
  },

  async logout() {
    const { data } = await apiClient.post<ApiSuccessResponse<null>>('/auth/logout');
    return data;
  },

  async getMe() {
    const { data } = await apiClient.get<ApiSuccessResponse<{ user: User }>>('/auth/me');
    return data;
  },

  async forgotPassword(email: string) {
    const { data } = await apiClient.post<ApiSuccessResponse<null>>(
      '/auth/forgot-password',
      { email }
    );
    return data;
  },

  async resetPassword(token: string, password: string) {
    const { data } = await apiClient.post<ApiSuccessResponse<null>>(
      '/auth/reset-password',
      { token, password }
    );
    return data;
  },

  async updateProfile(payload: UpdateProfileRequest) {
    const { data } = await apiClient.patch<ApiSuccessResponse<{ user: User }>>(
      '/users/profile',
      payload
    );
    return data;
  },

  async changePassword(payload: ChangePasswordRequest) {
    const { data } = await apiClient.patch<ApiSuccessResponse<null>>(
      '/users/password',
      payload
    );
    return data;
  },
};
