export interface User {
  id: number;
  name: string;
  email: string;
  phone: string;
  gender?: string;
  address?: string;
  city?: string | null;
  state?: string | null;
  pincode?: string | null;
  profile_photo?: string | null;
  profile_photo_url?: string | null;
  status: string;
  role: string;
  created_at: string;
  updated_at: string;
}

export interface AuthData {
  user: User;
  access_token: string;
  refresh_token: string;
}

export interface PaginationMeta {
  total?: number;
  total_records?: number;
  page: number;
  limit: number;
  total_pages: number;
  has_next?: boolean;
  has_prev?: boolean;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  id?: number | string | null;
  data?: T;
  meta?: PaginationMeta;
  pagination?: PaginationMeta;
  errors?: Record<string, string[]> | Array<{ field?: string; message: string }>;
}

export type AuthResponse = ApiResponse<AuthData>;

export interface LoginCredentials {
  email: string;
  password: string;
}
