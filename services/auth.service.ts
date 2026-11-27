import { apiClient, ApiError } from '@/lib/api-client';
import {
  AuthData,
  AuthResponse,
  LoginCredentials,
  User,
  ApiResponse,
} from '@/types/auth';
import {
  setAuthCookies,
  clearAuthCookies,
  getAccessToken,
  getUser,
  setUserCookie,
} from '@/lib/cookies';

export const authService = {
  async login(credentials: LoginCredentials, rememberMe: boolean = true): Promise<AuthData> {
    const res = await apiClient<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
      skipAuth: true,
      showErrorToast: true,
      showSuccessToast: false,
    });

    if (!res.data || !res.data.user) {
      throw new ApiError('Invalid response received from server', 500);
    }

    const role = (res.data.user.role || '').toLowerCase();
    const isSuperAdmin = role === 'super_admin' || role === 'superadmin';

    if (!isSuperAdmin) {
      throw new ApiError(
        'Access Denied: You do not have Super Admin privileges to access this portal.',
        403
      );
    }

    setAuthCookies(res.data, rememberMe);
    return res.data;
  },

  async getMe(): Promise<User> {
    const res = await apiClient<ApiResponse<User>>('/auth/me', {
      method: 'GET',
      showErrorToast: false,
    });

    if (res.data) {
      setUserCookie(res.data);
      return res.data;
    }

    const current = getUser();
    if (current) return current;
    throw new ApiError('Failed to fetch user profile', 404);
  },

  async updateProfile(formData: FormData): Promise<User> {
    const res = await apiClient<ApiResponse<User>>('/users/profile', {
      method: 'PUT',
      body: formData,
      showSuccessToast: true,
      showErrorToast: true,
    });

    if (res.data) {
      setUserCookie(res.data);
      return res.data;
    }
    throw new ApiError('Failed to update profile', 500);
  },

  isAuthenticated(): boolean {
    return !!getAccessToken();
  },

  getCurrentUser(): User | null {
    return getUser();
  },

  async logout(redirectTo: string = '/'): Promise<void> {
    try {
      await apiClient('/auth/logout', {
        method: 'POST',
        skipAuth: false,
        showErrorToast: false,
      });
    } catch {
      // Ignore network errors on logout
    } finally {
      clearAuthCookies();
      if (typeof window !== 'undefined') {
        window.location.href = redirectTo;
      }
    }
  },
};
