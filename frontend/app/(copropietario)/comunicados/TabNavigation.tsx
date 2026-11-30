// frontend\app\(copropietario)\comunicados\TabNavigation.tsx
import { PenSquare, Users, Megaphone } from 'lucide-react'

interface TabNavigationProps {
  activeTab: 'elaborar' | 'enviados' | 'cartelera'
  userRole: string
  onCambiarTab: (tab: 'elaborar' | 'enviados' | 'cartelera') => void
  comunicadosCount: number
}

export function TabNavigation({ activeTab, userRole, onCambiarTab, comunicadosCount }: TabNavigationProps) {
  return (
    <div className={`grid grid-cols-1 ${userRole === 'ADMINISTRADOR' ? 'sm:grid-cols-3' : 'sm:grid-cols-2'} gap-2.5`}>
      {userRole === 'ADMINISTRADOR' && (
        <button
          type="button"
          onClick={() => onCambiarTab('elaborar')}
          className={`flex items-center gap-3 p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${activeTab === 'elaborar'
              ? 'bg-blue-700 text-white border-blue-600 shadow-lg shadow-blue-900/20 ring-2 ring-blue-500/30'
              : 'bg-[#ede9e1] hover:bg-[#e4ded3] dark:bg-slate-900 dark:hover:bg-slate-800/80 text-[#5c5750] dark:text-slate-400 border-[#cec8bc] dark:border-slate-800'
            }`}
        >
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${activeTab === 'elaborar'
              ? 'bg-white/20 text-white'
              : 'bg-blue-100 text-blue-800 dark:bg-slate-800 dark:text-blue-400'
            }`}>
            <PenSquare className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-xs sm:text-sm font-extrabold truncate">1. Escribir Nuevo Aviso</div>
            <div className={`text-[11px] truncate ${activeTab === 'elaborar' ? 'text-blue-100' : 'text-[#7d776f]'}`}>
              UI Elaboración Comunicados
            </div>
          </div>
        </button>
      )}

      <button
        type="button"
        onClick={() => onCambiarTab('enviados')}
        className={`flex items-center gap-3 p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${activeTab === 'enviados'
            ? 'bg-blue-700 text-white border-blue-600 shadow-lg shadow-blue-900/20 ring-2 ring-blue-500/30'
            : 'bg-[#ede9e1] hover:bg-[#e4ded3] dark:bg-slate-900 dark:hover:bg-slate-800/80 text-[#5c5750] dark:text-slate-400 border-[#cec8bc] dark:border-slate-800'
          }`}
      >
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${activeTab === 'enviados'
            ? 'bg-white/20 text-white'
            : 'bg-blue-100 text-blue-800 dark:bg-slate-800 dark:text-blue-400'
          }`}>
          <Users className="w-5 h-5" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between">
            <span className="text-xs sm:text-sm font-extrabold truncate">2. Avisos Enviados</span>
            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${activeTab === 'enviados'
                ? 'bg-white/20 text-white'
                : 'bg-blue-100 text-blue-900 dark:bg-slate-800 dark:text-blue-300'
              }`}>
              {comunicadosCount}
            </span>
          </div>
          <div className={`text-[11px] truncate ${activeTab === 'enviados' ? 'text-blue-100' : 'text-[#7d776f]'}`}>
            Supervisión de entregas y estados
          </div>
        </div>
      </button>

      <button
        type="button"
        onClick={() => onCambiarTab('cartelera')}
        className={`flex items-center gap-3 p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${activeTab === 'cartelera'
            ? 'bg-blue-700 text-white border-blue-600 shadow-lg shadow-blue-900/20 ring-2 ring-blue-500/30'
            : 'bg-[#ede9e1] hover:bg-[#e4ded3] dark:bg-slate-900 dark:hover:bg-slate-800/80 text-[#5c5750] dark:text-slate-400 border-[#cec8bc] dark:border-slate-800'
          }`}
      >
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${activeTab === 'cartelera'
            ? 'bg-white/20 text-white'
            : 'bg-emerald-100 text-emerald-800 dark:bg-slate-800 dark:text-emerald-400'
          }`}>
          <Megaphone className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <div className="text-xs sm:text-sm font-extrabold truncate">3. Cartelera Vecinos</div>
          <div className={`text-[11px] truncate ${activeTab === 'cartelera' ? 'text-blue-100' : 'text-[#7d776f]'}`}>
            Vista pública de circulares
          </div>
        </div>
      </button>
    </div>
  )
}
