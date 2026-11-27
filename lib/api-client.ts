import {
  getAccessToken,
  clearAuthCookies,
} from '@/lib/cookies';
import { config } from '@/lib/config';
import { toast } from '@/lib/toast';

const API_BASE_URL = config.api.baseUrl;

function redirectToLogin(): void {
  if (typeof window !== 'undefined' && window.location.pathname !== '/') {
    window.location.replace(new URL('/?toast=session_expired', window.location.origin).href);
  }
}

export class ApiError extends Error {
  status: number;
  data: unknown;

  constructor(message: string, status: number, data?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

export interface RequestOptions extends RequestInit {
  skipAuth?: boolean;
  _retry?: boolean;
  showSuccessToast?: boolean;
  showErrorToast?: boolean;
  cacheTtlMs?: number;
  skipCache?: boolean;
}

const inFlightRequests = new Map<string, Promise<unknown>>();
const apiCache = new Map<string, { data: unknown; expiresAt: number }>();

export function invalidateApiCache(prefix?: string | RegExp): void {
  if (!prefix) {
    apiCache.clear();
    return;
  }
  for (const key of apiCache.keys()) {
    if (typeof prefix === 'string' ? key.includes(prefix) : prefix.test(key)) {
      apiCache.delete(key);
    }
  }
}

export function extractErrorMessage(data: unknown, status: number): string {
  if (typeof data === 'string' && data.trim()) {
    if (!data.trim().startsWith('<')) {
      return data.trim();
    }
  }

  if (data && typeof data === 'object') {
    const obj = data as Record<string, unknown>;

    const rawErrors = obj.errors ?? (Array.isArray(obj.error) ? obj.error : undefined);

    if (Array.isArray(rawErrors) && rawErrors.length > 0) {
      const msgs = rawErrors
        .map((e) => {
          if (typeof e === 'string') return e.trim();
          if (e && typeof e === 'object') {
            const errObj = e as Record<string, unknown>;
            return String(errObj.message || errObj.msg || errObj.error || '').trim();
          }
          return '';
        })
        .filter(Boolean);

      if (msgs.length > 0) {
        return msgs[0];
      }
    } else if (rawErrors && typeof rawErrors === 'object' && !Array.isArray(rawErrors)) {
      for (const val of Object.values(rawErrors)) {
        if (typeof val === 'string' && val.trim()) {
          return val.trim();
        }
        if (Array.isArray(val) && val.length > 0) {
          const first = String(val[0]).trim();
          if (first) return first;
        }
      }
    }

    if (typeof obj.message === 'string' && obj.message.trim()) {
      return obj.message.trim();
    }
    if (typeof obj.error === 'string' && obj.error.trim()) {
      return obj.error.trim();
    }
  }

  switch (status) {
    case 400: return 'Invalid request. Please check your input.';
    case 401: return 'Authentication required or session expired.';
    case 403: return 'Access denied. Super Admin privileges required.';
    case 404: return 'Requested resource not found.';
    case 409: return 'A conflict occurred. Record may already exist.';
    case 422: return 'Validation error. Please verify submitted values.';
    case 500: return 'Internal server error. Please try again.';
    default: return `Request failed (status code ${status}).`;
  }
}

export async function apiClient<T>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<T> {
  const {
    skipAuth = false,
    _retry = false,
    showSuccessToast = false,
    showErrorToast = true,
    cacheTtlMs = 0,
    skipCache = false,
    ...fetchOptions
  } = options;

  const method = (fetchOptions.method || 'GET').toUpperCase();
  const isGet = method === 'GET';
  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE_URL}${endpoint}`;
  const cacheKey = `${url}:${options.headers ? JSON.stringify(options.headers) : ''}`;

  if (isGet && !skipCache && cacheTtlMs > 0) {
    const cached = apiCache.get(cacheKey);
    if (cached && Date.now() < cached.expiresAt) {
      return cached.data as T;
    }
  }

  if (isGet && !skipCache && inFlightRequests.has(cacheKey)) {
    return inFlightRequests.get(cacheKey) as Promise<T>;
  }

  const executeRequest = async (): Promise<T> => {
    const token = getAccessToken();

    const headers: Record<string, string> = {
      ...(fetchOptions.headers as Record<string, string>),
    };

    if (!(fetchOptions.body instanceof FormData) && !headers['Content-Type']) {
      headers['Content-Type'] = 'application/json';
    }

    if (!skipAuth && token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    try {
      const response = await fetch(url, {
        ...fetchOptions,
        headers,
      });

      if (response.status === 401 && !skipAuth && !_retry) {
        // Immediate logout on 401 without attempting token refresh
        clearAuthCookies();
        redirectToLogin();
        // Throw to abort further processing
        throw new ApiError('Session expired', 401);
      }

      const contentType = response.headers.get('content-type') || '';
      let data: unknown;

      if (contentType.includes('application/json')) {
        data = await response.json();
      } else if (contentType.includes('text/')) {
        data = await response.text();
      } else {
        data = await response.blob();
      }

      if (!response.ok) {
        const errorMsg = extractErrorMessage(data, response.status);
        if (showErrorToast) {
          toast.error(errorMsg);
        }
        throw new ApiError(errorMsg, response.status, data);
      }

      if (showSuccessToast && data && typeof data === 'object') {
        const resObj = data as Record<string, unknown>;
        if (typeof resObj.message === 'string' && resObj.message.trim()) {
          toast.success(resObj.message.trim());
        }
      }

      if (isGet && cacheTtlMs > 0) {
        apiCache.set(cacheKey, {
          data,
          expiresAt: Date.now() + cacheTtlMs,
        });
      }

      if (!isGet) {
        invalidateApiCache();
      }

      return data as T;
    } catch (err) {
      if (err instanceof ApiError) {
        throw err;
      }
      const genericMsg = err instanceof Error ? err.message : 'Network error occurred.';
      if (showErrorToast) {
        toast.error(genericMsg);
      }
      throw new ApiError(genericMsg, 0, err);
    }
  };

  if (isGet && !skipCache) {
    const reqPromise = executeRequest().finally(() => {
      inFlightRequests.delete(cacheKey);
    });
    inFlightRequests.set(cacheKey, reqPromise);
    return reqPromise;
  }

  return executeRequest();
}
