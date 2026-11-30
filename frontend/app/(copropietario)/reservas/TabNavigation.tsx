// frontend\app\(copropietario)\reservas\TabNavigation.tsx
import { BedDouble, Calendar, Clock } from 'lucide-react'
import { TabType } from './types'

interface TabNavigationProps {
  activeTab: TabType
  onTabChange: (tab: TabType) => void
  departamentosCount: number
  reservationsCount: number
}

export function TabNavigation({ activeTab, onTabChange, departamentosCount, reservationsCount }: TabNavigationProps) {
  return (
    <div className="grid grid-cols-3 p-1 bg-[#ded8cc] dark:bg-slate-800 rounded-xl sm:rounded-2xl border border-[#cec8bc] dark:border-slate-700">
      <button
        onClick={() => onTabChange('HABITACIONES')}
        className={`flex items-center justify-center gap-1 sm:gap-1.5 py-2 sm:py-2.5 px-1 sm:px-2 rounded-lg sm:rounded-xl text-[11px] sm:text-sm font-bold transition-all min-h-[38px] sm:min-h-[42px] cursor-pointer ${
          activeTab === 'HABITACIONES'
            ? 'bg-emerald-700 text-white shadow-sm'
            : 'text-[#5c5750] dark:text-slate-300 hover:text-[#262422]'
        }`}
      >
        <BedDouble className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
        <span className="truncate">Habitaciones ({departamentosCount})</span>
      </button>

      <button
        onClick={() => onTabChange('AREAS')}
        className={`flex items-center justify-center gap-1 sm:gap-1.5 py-2 sm:py-2.5 px-1 sm:px-2 rounded-lg sm:rounded-xl text-[11px] sm:text-sm font-bold transition-all min-h-[38px] sm:min-h-[42px] cursor-pointer ${
          activeTab === 'AREAS'
            ? 'bg-emerald-700 text-white shadow-sm'
            : 'text-[#5c5750] dark:text-slate-300 hover:text-[#262422]'
        }`}
      >
        <Calendar className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
        <span className="truncate">Áreas Comunes</span>
      </button>

      <button
        onClick={() => onTabChange('MIS_RESERVAS')}
        className={`flex items-center justify-center gap-1 sm:gap-1.5 py-2 sm:py-2.5 px-1 sm:px-2 rounded-lg sm:rounded-xl text-[11px] sm:text-sm font-bold transition-all min-h-[38px] sm:min-h-[42px] cursor-pointer ${
          activeTab === 'MIS_RESERVAS'
            ? 'bg-emerald-700 text-white shadow-sm'
            : 'text-[#5c5750] dark:text-slate-300 hover:text-[#262422]'
        }`}
      >
        <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
        <span className="truncate">Mis Reservas ({reservationsCount})</span>
      </button>
    </div>
  )
}
