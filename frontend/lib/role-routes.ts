// frontend/lib/role-routes.ts
// Mapeo centralizado de rutas iniciales y permisos de navegación por rol

export function normalizeRole(rol?: string | null): string {
  return (rol || '').trim().toUpperCase()
}

export function isAdminRole(rol?: string | null): boolean {
  const r = normalizeRole(rol)
  return r === 'ADMINISTRADOR' || r.includes('ADMIN')
}

export function isDirectorioOrConsultaRole(rol?: string | null): boolean {
  const r = normalizeRole(rol)
  return r === 'DIRECTORIO' || r.includes('DIRECTORIO') || r === 'CONSULTA' || r.includes('CONSULTA')
}

export function getHomeRouteForRole(rol?: string | null): string {
  const r = normalizeRole(rol)
  if (r === 'ADMINISTRADOR' || r.includes('ADMIN')) {
    return '/departamentos'
  }
  if (r === 'DIRECTORIO' || r.includes('DIRECTORIO')) {
    return '/reportes'
  }
  if (r === 'CONSULTA' || r.includes('CONSULTA')) {
    return '/auditoria'
  }
  return '/mi-cuenta'
}

export const ADMIN_ONLY_PREFIXES = [
  '/usuarios',
  '/residentes',
  '/departamentos',
  '/expensas',
  '/egresos',
  '/ingresos',
  '/flujo-caja',
  '/conciliacion-bancaria',
  '/personal',
]

export const DIRECTORIO_PREFIXES = ['/reportes', '/auditoria', '/indicadores']
