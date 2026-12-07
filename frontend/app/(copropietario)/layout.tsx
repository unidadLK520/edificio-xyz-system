// frontend/app/(copropietario)/layout.tsx
// Layout adaptativo para vistas compartidas (Comunicados, Mi Cuenta, Reservas)
// Detecta dinámicamente el rol (ADMINISTRADOR, DIRECTORIO, CONSULTA, COPROPIETARIO) para no atrapar al usuario

'use client'

import React, { useState, useMemo } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { logoutClient } from '@/lib/client-auth'
import ThemeToggle from '@/components/ThemeToggle'
import edificioBg from '@/public/images/edificio_bg.jpg'
import {
  Building2,
  Receipt,
  CalendarCheck,
  Megaphone,
  LogOut,
  Menu,
  X,
  KeyRound,
  Users,
  Wallet,
  Users2,
  UserCog,
  LineChart,
  Landmark,
  FileBarChart,
  Briefcase,
  ShieldAlert,
  FolderOpen,
  CalendarDays,
  BarChart3,
  AlertTriangle
} from 'lucide-react'

const ADMIN_NAV_LINKS = [
  { href: '/indicadores', label: 'Panel de Indicadores', icon: BarChart3 },
  { href: '/usuarios', label: 'Gestión de Usuarios', icon: UserCog },
  { href: '/residentes', label: 'Residentes', icon: Users },
  { href: '/departamentos', label: 'Departamentos e Inventario', icon: Building2 },
  { href: '/expensas', label: 'Expensas', icon: Receipt },
  { href: '/egresos', label: 'Ingresos y Egresos', icon: Wallet },
  { href: '/flujo-caja', label: 'Flujo de Caja', icon: LineChart },
  { href: '/conciliacion-bancaria', label: 'Conciliación Bancaria', icon: Landmark },
  { href: '/personal', label: 'Personal', icon: Users2 },
  { href: '/reportes', label: 'Reportes Financieros', icon: FileBarChart },
  { href: '/documentos', label: 'Gestor Documental', icon: FolderOpen },
  { href: '/agenda', label: 'Agenda y Calendario', icon: CalendarDays },
  { href: '/comunicados', label: 'Comunicados', icon: Megaphone },
  { href: '/reservas', label: 'Reservas de Áreas', icon: CalendarCheck },
  { href: '/incidentes', label: 'Reporte de Incidentes', icon: AlertTriangle }
]

const DIRECTORIO_NAV_LINKS = [
  { href: '/indicadores', label: 'Panel de Indicadores', icon: BarChart3 },
  { href: '/reportes', label: 'Reportes y Finanzas', icon: FileBarChart },
  { href: '/auditoria', label: 'Auditoría y Trazabilidad', icon: ShieldAlert },
  { href: '/documentos', label: 'Gestor Documental', icon: FolderOpen },
  { href: '/agenda', label: 'Agenda y Calendario', icon: CalendarDays },
  { href: '/comunicados', label: 'Comunicados Oficiales', icon: Megaphone },
  { href: '/incidentes', label: 'Reporte de Incidentes', icon: AlertTriangle }
]

const CONSULTA_NAV_LINKS = [
  { href: '/indicadores', label: 'Panel de Indicadores', icon: BarChart3 },
  { href: '/reportes', label: 'Reportes y Finanzas', icon: FileBarChart },
  { href: '/auditoria', label: 'Auditoría y Trazabilidad', icon: ShieldAlert },
  { href: '/documentos', label: 'Gestor Documental', icon: FolderOpen },
  { href: '/agenda', label: 'Agenda y Calendario', icon: CalendarDays },
  { href: '/comunicados', label: 'Comunicados Oficiales', icon: Megaphone }
]

const COPROPIETARIO_LINKS = [
  { href: '/mi-cuenta', label: 'Mi Cuenta y Consultas', icon: Receipt },
  { href: '/reservas', label: 'Reservas de Áreas Comunes', icon: CalendarCheck },
  { href: '/incidentes', label: 'Reporte de Incidentes', icon: AlertTriangle },
  { href: '/agenda', label: 'Agenda y Calendario', icon: CalendarDays },
  { href: '/documentos', label: 'Documentos del Edificio', icon: FolderOpen },
  { href: '/comunicados', label: 'Comunicados y Avisos', icon: Megaphone }
]

export default function CopropietarioLayout({ children }: { children: React.ReactNode }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [userRole, setUserRole] = useState<string>('COPROPIETARIO')
  const pathname = usePathname()
  const { data: session } = useSession()

  React.useEffect(() => {
    const sessionRole =
      (session as any)?.backendUser?.rol || (session as any)?.user?.rol
    if (sessionRole) {
      setUserRole(String(sessionRole).toUpperCase())
      return
    }
    try {
      const saved = localStorage.getItem('user_role')
      if (saved) setUserRole(saved.toUpperCase())
    } catch {}
  }, [session])

  const roleUpper = userRole.toUpperCase()

  const navLinks = useMemo(() => {
    if (roleUpper === 'ADMINISTRADOR') return ADMIN_NAV_LINKS
    if (roleUpper === 'DIRECTORIO') return DIRECTORIO_NAV_LINKS
    if (roleUpper === 'CONSULTA') return CONSULTA_NAV_LINKS
    return COPROPIETARIO_LINKS
  }, [roleUpper])

  const roleConfig = useMemo(() => {
    switch (roleUpper) {
      case 'ADMINISTRADOR':
        return {
          title: 'Panel Administrador',
          icon: Building2,
          iconBg: 'bg-blue-700 dark:bg-indigo-600 shadow-blue-800/20',
          textColor: 'text-blue-700 dark:text-indigo-400',
          badgeColor: 'text-blue-900 dark:text-blue-300',
          activeBg:
            'bg-[#ded8cc] text-blue-900 border border-blue-600/30 dark:bg-blue-600/20 dark:text-white dark:border-blue-500/40 shadow-xs',
          activeIcon: 'text-blue-700 dark:text-blue-400'
        }
      case 'DIRECTORIO':
        return {
          title: 'Panel Directorio',
          icon: Briefcase,
          iconBg: 'bg-purple-700 dark:bg-purple-600 shadow-purple-800/20',
          textColor: 'text-purple-700 dark:text-purple-400',
          badgeColor: 'text-purple-900 dark:text-purple-300',
          activeBg:
            'bg-[#ded8cc] text-purple-900 border border-purple-600/30 dark:bg-purple-600/20 dark:text-white dark:border-purple-500/40 shadow-xs',
          activeIcon: 'text-purple-700 dark:text-purple-400'
        }
      case 'CONSULTA':
        return {
          title: 'Panel Consulta / Auditoría',
          icon: ShieldAlert,
          iconBg: 'bg-indigo-700 dark:bg-indigo-600 shadow-indigo-800/20',
          textColor: 'text-indigo-700 dark:text-indigo-400',
          badgeColor: 'text-indigo-900 dark:text-indigo-300',
          activeBg:
            'bg-[#ded8cc] text-indigo-900 border border-indigo-600/30 dark:bg-indigo-600/20 dark:text-white dark:border-indigo-500/40 shadow-xs',
          activeIcon: 'text-indigo-700 dark:text-indigo-400'
        }
      case 'COPROPIETARIO':
      default:
        return {
          title: 'Portal Copropietario',
          icon: KeyRound,
          iconBg: 'bg-emerald-700 dark:bg-emerald-600 shadow-emerald-800/20',
          textColor: 'text-emerald-700 dark:text-emerald-400',
          badgeColor: 'text-emerald-900 dark:text-emerald-300',
          activeBg:
            'bg-[#ded8cc] text-emerald-900 border border-emerald-600/30 dark:bg-emerald-600/20 dark:text-white dark:border-emerald-500/40 shadow-xs',
          activeIcon: 'text-emerald-700 dark:text-emerald-400'
        }
    }
  }, [roleUpper])

  const IconHeader = roleConfig.icon

  const handleLogout = () => logoutClient()

  return (
    <div className="flex h-screen bg-[#e6e2da] dark:bg-slate-950 text-[#262422] dark:text-slate-100 font-sans overflow-hidden transition-colors duration-300 selection:bg-blue-600 selection:text-white">
      {/* Overlay para móvil */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 md:hidden backdrop-blur-xs transition-opacity"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 md:w-64 bg-[#ede9e1] dark:bg-slate-900/95 border-r border-[#cec8bc] dark:border-slate-800 flex flex-col h-full transition-transform duration-300 ease-in-out transform ${
          isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        } md:translate-x-0 md:static md:flex shrink-0 shadow-lg md:shadow-none backdrop-blur-md`}
      >
        <div className="p-5 border-b border-[#cec8bc] dark:border-slate-800 flex justify-between items-center bg-[#e3ded4] dark:bg-slate-950">
          <div className="flex items-center gap-2.5">
            <div
              className={`w-8 h-8 rounded-xl text-white flex items-center justify-center shadow-md ${roleConfig.iconBg}`}
            >
              <IconHeader className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-extrabold text-base text-[#262422] dark:text-white leading-tight">
                Edificio <span className={roleConfig.textColor}>XYZ</span>
              </h2>
              <span
                className={`text-[10px] uppercase font-bold tracking-wider block ${roleConfig.badgeColor}`}
              >
                {roleConfig.title}
              </span>
            </div>
          </div>
          <button
            className="md:hidden text-[#7d776f] hover:text-[#262422] dark:hover:text-white p-1"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1.5 overflow-y-auto">
          {navLinks.map((link) => {
            const IconComp = link.icon
            const isActive = pathname === link.href || pathname.startsWith(link.href + '/')
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  isActive
                    ? roleConfig.activeBg
                    : 'text-[#5c5750] hover:text-[#262422] hover:bg-[#e4dfd5] dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800/60'
                }`}
              >
                <IconComp
                  className={`w-4 h-4 ${isActive ? roleConfig.activeIcon : 'text-[#7d776f]'}`}
                />
                <span>{link.label}</span>
              </Link>
            )
          })}
        </nav>

        <div className="p-4 border-t border-[#cec8bc] dark:border-slate-800 space-y-3 bg-[#e3ded4]/50 dark:bg-slate-950/40">
          <div className="flex items-center justify-between px-1 text-xs font-medium text-[#5c5750] dark:text-slate-400">
            <span>Tema visual</span>
            <ThemeToggle />
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center justify-center gap-2 w-full text-center py-2.5 px-4 bg-rose-100/70 text-rose-800 hover:bg-rose-100 dark:bg-rose-950/30 dark:text-rose-400 dark:hover:bg-rose-900/40 border border-rose-300 dark:border-rose-900/50 rounded-xl text-xs font-bold transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Cerrar Sesión
          </button>
        </div>
      </aside>

      {/* Main content wrapper con fondo responsivo de edificio */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden relative">
        <header className="md:hidden h-14 flex items-center justify-between px-4 border-b border-[#cec8bc] dark:border-slate-800 bg-[#ede9e1] dark:bg-slate-900 shrink-0 z-30">
          <button
            className="text-[#5c5750] dark:text-slate-300 hover:text-[#262422] dark:hover:text-white focus:outline-none p-1.5"
            onClick={() => setIsMobileMenuOpen(true)}
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-bold text-sm text-[#262422] dark:text-white">
            Edificio <span className={roleConfig.textColor}>XYZ</span>
          </span>
          <ThemeToggle />
        </header>

        <main className="flex-1 overflow-y-auto relative transition-colors duration-300">
          <div className="fixed inset-0 pointer-events-none opacity-[0.24] dark:opacity-[0.30] overflow-hidden -z-0">
            <Image
              src={edificioBg}
              alt="Edificio XYZ"
              fill
              placeholder="blur"
              className="object-cover object-center"
            />
          </div>
          <div className="relative z-10">{children}</div>
        </main>
      </div>
    </div>
  )
}
