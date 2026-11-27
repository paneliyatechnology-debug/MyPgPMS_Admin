/**
 * Super Admin Application Configuration
 */

const rawBackendUrl = (process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000/api/v1').trim();

const apiBaseUrl = rawBackendUrl
  ? rawBackendUrl.replace(/\/+$/, '').endsWith('/api/v1')
    ? rawBackendUrl.replace(/\/+$/, '')
    : `${rawBackendUrl.replace(/\/+$/, '')}/api/v1`
  : 'http://localhost:5000/api/v1';

const backendUrl = rawBackendUrl
  ? rawBackendUrl.replace(/\/api\/v1\/?$/, '').replace(/\/+$/, '')
  : 'http://localhost:5000';

const socketUrl = (process.env.NEXT_PUBLIC_SOCKET_URL || backendUrl || 'http://localhost:5000').replace(/\/+$/, '');

const appName = process.env.NEXT_PUBLIC_APP_NAME || 'MYPGPMS Super Admin';

export const config = {
  backendUrl,
  socketUrl,
  api: {
    baseUrl: apiBaseUrl,
  },
  app: {
    name: appName,
  },
  isProduction: process.env.NODE_ENV === 'production',
} as const;
