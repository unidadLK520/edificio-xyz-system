// frontend\app\(copropietario)\comunicados\PageHeader.tsx
import { PenSquare, Building2 } from 'lucide-react'

interface PageHeaderProps {
  activeTab: string
  userRole: string
  onCambiarTab: (tab: 'elaborar') => void
}

export function PageHeader({ activeTab, userRole, onCambiarTab }: PageHeaderProps) {
  return (
    <div className="p-5 sm:p-6 rounded-3xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div className="space-y-1">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100 text-blue-900 dark:bg-blue-950/80 dark:text-blue-300 text-xs font-bold">
          <Building2 className="w-3.5 h-3.5" />
          Condominio Residencial Edificio XYZ
        </div>
        <h1 className="text-xl sm:text-2xl font-black text-[#262422] dark:text-white tracking-tight">
          Tablón de Comunicados y Avisos a Vecinos
        </h1>
        <p className="text-xs sm:text-sm text-[#66615b] dark:text-slate-400">
          Escribe avisos importantes, compártelos con los copropietarios y supervisa el estado de entrega.
        </p>
      </div>

      {activeTab !== 'elaborar' && userRole === 'ADMINISTRADOR' && (
        <button
          onClick={() => onCambiarTab('elaborar')}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-blue-700 hover:bg-blue-600 active:bg-blue-800 text-white text-xs sm:text-sm font-black rounded-2xl shadow-lg shadow-blue-800/25 transition-all cursor-pointer shrink-0"
        >
          <PenSquare className="w-4 h-4" />
          <span>+ Escribir un Nuevo Aviso</span>
        </button>
      )}
    </div>
  )
}
