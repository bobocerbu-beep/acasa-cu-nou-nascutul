import { NextResponse, type NextRequest } from 'next/server';
import { COOKIE_SESIUNE, verificaToken } from '@/lib/sesiune';

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const esteLogin = pathname === '/admin/autentificare' || pathname === '/api/admin/autentificare';
  if (esteLogin) return NextResponse.next();

  const sesiune = await verificaToken(req.cookies.get(COOKIE_SESIUNE)?.value);
  if (sesiune) return NextResponse.next();

  if (pathname.startsWith('/api/')) return NextResponse.json({ eroare: 'Neautentificat' }, { status: 401 });
  const url = req.nextUrl.clone();
  url.pathname = '/admin/autentificare';
  url.search = '';
  return NextResponse.redirect(url);
}

export const config = { matcher: ['/admin/:path*', '/api/admin/:path*'] };
