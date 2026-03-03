import apiClient from '@/services/apiClient';
import type { RegisterDto, LoginDto, ForgotPasswordDto, ResetPasswordDto } from '@family-tree/shared-types';

export const authApi = {
  register: (data: RegisterDto) => apiClient.post('/auth/register', data),
  login: (data: LoginDto) => apiClient.post('/auth/login', data),
  logout: () => apiClient.post('/auth/logout'),
  refresh: (refreshToken: string) => apiClient.post('/auth/refresh', { refreshToken }),
  verifyEmail: (token: string) => apiClient.get(`/auth/verify-email/${token}`),
  forgotPassword: (data: ForgotPasswordDto) => apiClient.post('/auth/forgot-password', data),
  resetPassword: (data: ResetPasswordDto) => apiClient.post('/auth/reset-password', data),
  getMe: () => apiClient.get('/auth/me'),
};
