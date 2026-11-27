import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const PUBLIC_PATHS = ['/'];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.startsWith('/static') ||
    pathname.includes('.')
  ) {
    return NextResponse.next();
  }

  const token = request.cookies.get('mypgpms_superadmin_access_token')?.value;

  const isPublicPath = PUBLIC_PATHS.some(
    (path) => pathname === path || (path !== '/' && pathname.startsWith(path))
  );

  if (!token && !isPublicPath) {
    const loginUrl = new URL('/', request.url);
    loginUrl.searchParams.set('toast', 'auth_required');
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};
