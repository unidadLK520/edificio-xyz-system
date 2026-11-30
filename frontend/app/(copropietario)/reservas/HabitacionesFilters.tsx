// frontend\app\(copropietario)\reservas\HabitacionesFilters.tsx
import { Search } from 'lucide-react'
import { FiltroEspacio } from './types'

interface HabitacionesFiltersProps {
  filtroEspacio: FiltroEspacio
  filtroPiso: string
  pisosDisponibles: number[]
  searchTermDepto: string
  onFiltroEspacioChange: (filtro: FiltroEspacio) => void
  onFiltroPisoChange: (piso: string) => void
  onSearchTermChange: (term: string) => void
}

export function HabitacionesFilters({
  filtroEspacio,
  filtroPiso,
  pisosDisponibles,
  searchTermDepto,
  onFiltroEspacioChange,
  onFiltroPisoChange,
  onSearchTermChange
}: HabitacionesFiltersProps) {
  return (
    <div className="p-3 sm:p-4 rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 space-y-3">
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 no-scrollbar">
          {[
            { id: 'TODAS', label: 'Todas las Habitaciones' },
            { id: 'DISPONIBLES', label: '✓ Solo con Espacio' },
            { id: 'OCUPADAS', label: '✗ Sin Espacio' }
          ].map((pill) => (
            <button
              key={pill.id}
              onClick={() => onFiltroEspacioChange(pill.id as FiltroEspacio)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all border cursor-pointer ${
                filtroEspacio === pill.id
                  ? 'bg-emerald-700 text-white border-emerald-700 shadow-xs'
                  : 'bg-white/70 dark:bg-slate-800 text-[#5c5750] dark:text-slate-300 border-[#cec8bc] dark:border-slate-700 hover:border-emerald-600'
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <select
            value={filtroPiso}
            onChange={(e) => onFiltroPisoChange(e.target.value)}
            className="px-2.5 py-1.5 text-xs rounded-xl bg-white/80 dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 text-[#262422] dark:text-white font-bold"
          >
            <option value="TODOS">Todos los Pisos</option>
            {pisosDisponibles.map((p) => (
              <option key={p} value={String(p)}>
                Piso {p}
              </option>
            ))}
          </select>

          <div className="relative flex-1 sm:w-44">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#7d776f]" />
            <input
              type="text"
              placeholder="Buscar Dpto..."
              value={searchTermDepto}
              onChange={(e) => onSearchTermChange(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl bg-white/80 dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 text-[#262422] dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>
        </div>
      </div>
    </div>
  )
}
