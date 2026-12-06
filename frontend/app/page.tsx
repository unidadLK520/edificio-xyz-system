// frontend\app\page.tsx
import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'
import { getHomeRouteForRole } from '@/lib/role-routes'

export default async function RootPage() {
  const session = await getSession()

  if (!session) {
    redirect('/login')
  }

  redirect(getHomeRouteForRole(session.rol))
}
