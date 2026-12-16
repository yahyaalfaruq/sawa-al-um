import { NextRequest, NextResponse } from 'next/server';

const STATIC_EXT_REGEX = /\.[a-zA-Z0-9]+$/;

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Abaikan aset statis, file publik, dan endpoint internal Next.js
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.startsWith('/images') ||
    pathname === '/favicon.ico' ||
    STATIC_EXT_REGEX.test(pathname)
  ) {
    return NextResponse.next();
  }

  const rawHost =
    request.headers.get('x-forwarded-host') ||
    request.headers.get('host') ||
    '';
  const host = rawHost.toLowerCase().split(':')[0];

  // Subdomain pendataan.* -> rewrite ke /pendataan
  if (host.startsWith('pendataan.')) {
    if (!pathname.startsWith('/pendataan')) {
      const targetUrl = request.nextUrl.clone();
      targetUrl.pathname = `/pendataan${pathname === '/' ? '' : pathname}`;
      return NextResponse.rewrite(targetUrl);
    }
    return NextResponse.next();
  }

  // Subdomain siakad.* -> rewrite ke /siakad
  if (host.startsWith('siakad.')) {
    if (!pathname.startsWith('/siakad')) {
      const targetUrl = request.nextUrl.clone();
      targetUrl.pathname = `/siakad${pathname === '/' ? '' : pathname}`;
      return NextResponse.rewrite(targetUrl);
    }
    return NextResponse.next();
  }

  // Subdomain wali.* -> rewrite ke /wali
  if (host.startsWith('wali.')) {
    if (!pathname.startsWith('/wali')) {
      const targetUrl = request.nextUrl.clone();
      targetUrl.pathname = `/wali${pathname === '/' ? '' : pathname}`;
      return NextResponse.rewrite(targetUrl);
    }
    return NextResponse.next();
  }

  // Domain utama (sawaisc.com / localhost:3000) -> rute normal ((public), /pendataan, /siakad, /wali)
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)']
};
