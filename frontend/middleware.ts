// frontend/middleware.ts
// Middleware de autenticación y redirección para rutas protegidas

import { NextResponse, type NextRequest } from 'next/server'
import { jwtVerify } from 'jose'
import { getToken } from 'next-auth/jwt'
import {
  ADMIN_ONLY_PREFIXES,
  DIRECTORIO_PREFIXES,
  getHomeRouteForRole,
  isAdminRole,
  isDirectorioOrConsultaRole,
} from '@/lib/role-routes'

const jwtSecretEnv = process.env.JWT_SECRET

if (!jwtSecretEnv) {
  throw new Error(
    'JWT_SECRET no está definido. Configura la variable de entorno antes de iniciar la app.'
  )
}

const SECRET_KEY = new TextEncoder().encode(jwtSecretEnv)

function matchesPrefix(pathname: string, prefixes: string[]): boolean {
  return prefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`))
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.startsWith('/favicon.ico') ||
    pathname === '/login'
  ) {
    return NextResponse.next()
  }

  let userRole: string | null = null
  let tokenToSyncCookie: string | null = null

  // 1. Verificar si existe auth_token válido
  const token = request.cookies.get('auth_token')?.value
  if (token) {
    try {
      const verified = await jwtVerify(token, SECRET_KEY)
      userRole = (verified.payload as { rol?: string }).rol || null
    } catch {
      userRole = null
    }
  }

  // 2. Si no hay auth_token válido, verificar sesión de NextAuth (Google OAuth)
  if (!userRole) {
    const nextAuthToken = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET || jwtSecretEnv,
    })

    const backendToken =
      (nextAuthToken?.backendToken as string | undefined) ||
      (nextAuthToken?.token as string | undefined)

    if (backendToken) {
      try {
        const verified = await jwtVerify(backendToken, SECRET_KEY)
        userRole = (verified.payload as { rol?: string }).rol || null
        tokenToSyncCookie = backendToken
      } catch {
        userRole = null
      }
    }
  }

  // Si no hay ninguna sesión válida con rol verificado, redirigir al login
  if (!userRole) {
    const loginUrl = new URL('/login', request.url)
    const response = NextResponse.redirect(loginUrl)
    if (token) {
      response.cookies.delete('auth_token')
    }
    return response
  }

  // 3. Control de acceso por rol según la ruta solicitada
  if (matchesPrefix(pathname, ADMIN_ONLY_PREFIXES) && !isAdminRole(userRole)) {
    const targetUrl = new URL(getHomeRouteForRole(userRole), request.url)
    const redirectRes = NextResponse.redirect(targetUrl)
    if (tokenToSyncCookie) {
      redirectRes.cookies.set('auth_token', tokenToSyncCookie, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        path: '/',
        maxAge: 60 * 60 * 8,
        sameSite: 'lax',
      })
    }
    return redirectRes
  }

  if (
    matchesPrefix(pathname, DIRECTORIO_PREFIXES) &&
    !isAdminRole(userRole) &&
    !isDirectorioOrConsultaRole(userRole)
  ) {
    const targetUrl = new URL(getHomeRouteForRole(userRole), request.url)
    const redirectRes = NextResponse.redirect(targetUrl)
    if (tokenToSyncCookie) {
      redirectRes.cookies.set('auth_token', tokenToSyncCookie, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        path: '/',
        maxAge: 60 * 60 * 8,
        sameSite: 'lax',
      })
    }
    return redirectRes
  }

  const response = NextResponse.next()
  if (tokenToSyncCookie && request.cookies.get('auth_token')?.value !== tokenToSyncCookie) {
    response.cookies.set('auth_token', tokenToSyncCookie, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 8,
      sameSite: 'lax',
    })
  }
  return response
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)']
}

