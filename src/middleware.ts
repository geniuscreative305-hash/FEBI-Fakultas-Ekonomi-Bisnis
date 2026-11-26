import { NextRequest, NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

const ADMIN_COOKIE_NAME = 'febi_adm_session';

const DECOY_PREFIXES = [
  '/admin',
  '/wp-admin',
  '/wp-login.php',
  '/administrator',
  '/phpmyadmin',
  '/.env',
  '/xmlrpc.php',
];

function getAdminPath(): string {
  return (
    process.env.ADMIN_SECRET_PATH ||
    process.env.NEXT_PUBLIC_ADMIN_PORTAL_PATH ||
    'portal-kendali-febi-x92k'
  ).replace(/^\/+/, '');
}

async function hasValidAdminCookie(req: NextRequest): Promise<boolean> {
  const token = req.cookies.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return false;
  try {
    const secret =
      process.env.JWT_SECRET ||
      'febi_fallback_dev_secret_please_set_jwt_secret_in_env_file';
    await jwtVerify(token, new TextEncoder().encode(secret));
    return true;
  } catch {
    return false;
  }
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // 1. Tangkap percobaan akses ke /.env atau xmlrpc.php -> arahkan ke trap API
  if (pathname === '/.env' || pathname === '/xmlrpc.php') {
    const trapUrl = req.nextUrl.clone();
    trapUrl.pathname = '/api/security/trap';
    trapUrl.searchParams.set('target', pathname);
    return NextResponse.rewrite(trapUrl);
  }

  // 2. Biarkan decoy routes (/admin, /wp-admin, dll) ditangani oleh app/(decoy)
  if (DECOY_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`))) {
    return NextResponse.next();
  }

  // 3. Proteksi API Admin (kecuali login)
  if (pathname.startsWith('/api/admin/') && !pathname.startsWith('/api/admin/auth/login')) {
    const valid = await hasValidAdminCookie(req);
    if (!valid) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.next();
  }

  // 4. Proteksi Stealth Admin Route
  const secretPath = getAdminPath();
  const adminBase = `/${secretPath}`;
  if (pathname === adminBase || pathname.startsWith(`${adminBase}/`)) {
    const isLoginPage = pathname === `${adminBase}/login`;
    const valid = await hasValidAdminCookie(req);

    if (!valid && !isLoginPage) {
      const loginUrl = req.nextUrl.clone();
      loginUrl.pathname = `${adminBase}/login`;
      return NextResponse.redirect(loginUrl);
    }

    if (valid && isLoginPage) {
      const dashUrl = req.nextUrl.clone();
      dashUrl.pathname = adminBase;
      return NextResponse.redirect(dashUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|images/|uploads/).*)',
  ],
};
