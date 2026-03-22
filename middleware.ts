import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const auth = request.cookies.get('auth')?.value
  const secret = process.env.APP_SECRET

  if (!secret) {
    console.error('APP_SECRET is not set in environment variables.')
    return NextResponse.next()
  }

  if (auth !== secret) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!login|_next/static|_next/image|favicon.ico).*)'],
}
