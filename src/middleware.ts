import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const contentSecurityPolicy = [
  "default-src 'self'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
  "object-src 'none'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://basemaps.cartocdn.com https://tile.openstreetmap.org",
  "font-src 'self'",
  "connect-src 'self'",
].join('; ')

export function middleware(request: NextRequest) {
  const response = NextResponse.next()
  const { pathname } = request.nextUrl

  // Payload admin and its API use their own scripts. Public pages get the policy.
  if (!pathname.startsWith('/admin') && !pathname.startsWith('/api')) {
    response.headers.set('Content-Security-Policy', contentSecurityPolicy)
  }

  return response
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|icon.png).*)'],
}
