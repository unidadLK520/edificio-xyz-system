// frontend/lib/client-auth.ts
// Utilidad compartida de cierre de sesión en el cliente para los layouts

import { signOut } from 'next-auth/react'

/**
 * Cierra la sesión actual en el backend, limpia cookies/localStorage y cierra sesión en NextAuth.
 */
export async function logoutClient(): Promise<void> {
  try {
    const authToken = document.cookie
      .split('; ')
      .find((row) => row.startsWith('auth_token='))
      ?.split('=')[1]

    await fetch('/api/auth/logout', {
      method: 'POST',
      headers: authToken ? { Authorization: `Bearer ${authToken}` } : {},
    })
  } catch {
    // Continuar con limpieza local
  }

  if (typeof window !== 'undefined') {
    document.cookie.split(';').forEach((cookie) => {
      const eqPos = cookie.indexOf('=')
      const name = (eqPos >= 0 ? cookie.slice(0, eqPos) : cookie).trim()
      if (name) {
        document.cookie = `${name}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT`
      }
    })
    localStorage.removeItem('auth_token')
    localStorage.removeItem('user_role')
    localStorage.removeItem('user_profile')
    localStorage.removeItem('last_user_role')
    localStorage.setItem('logout_timestamp', Date.now().toString())
  }

  await signOut({ callbackUrl: '/login' })
}
