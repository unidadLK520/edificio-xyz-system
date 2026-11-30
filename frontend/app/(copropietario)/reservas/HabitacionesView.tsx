// frontend\app\(copropietario)\reservas\HabitacionesView.tsx
import { DepartamentoUnidad, FiltroEspacio } from './types'
import { HabitacionesFilters } from './HabitacionesFilters'
import { HabitacionCard } from './HabitacionCard'

interface HabitacionesViewProps {
  departamentosFiltrados: DepartamentoUnidad[]
  isLoadingDeptos: boolean
  filtroEspacio: FiltroEspacio
  filtroPiso: string
  pisosDisponibles: number[]
  searchTermDepto: string
  onFiltroEspacioChange: (filtro: FiltroEspacio) => void
  onFiltroPisoChange: (piso: string) => void
  onSearchTermChange: (term: string) => void
  onReservarHabitacion: (depto: DepartamentoUnidad) => void
}

export function HabitacionesView({
  departamentosFiltrados,
  isLoadingDeptos,
  filtroEspacio,
  filtroPiso,
  pisosDisponibles,
  searchTermDepto,
  onFiltroEspacioChange,
  onFiltroPisoChange,
  onSearchTermChange,
  onReservarHabitacion
}: HabitacionesViewProps) {
  return (
    <div className="space-y-4">
      <HabitacionesFilters
        filtroEspacio={filtroEspacio}
        filtroPiso={filtroPiso}
        pisosDisponibles={pisosDisponibles}
        searchTermDepto={searchTermDepto}
        onFiltroEspacioChange={onFiltroEspacioChange}
        onFiltroPisoChange={onFiltroPisoChange}
        onSearchTermChange={onSearchTermChange}
      />

      {isLoadingDeptos ? (
        <div className="p-8 text-center text-xs font-bold text-emerald-700 dark:text-emerald-400 animate-pulse">
          Consultando disponibilidad de habitaciones en el edificio...
        </div>
      ) : departamentosFiltrados.length === 0 ? (
        <div className="p-8 text-center text-[#7d776f] dark:text-slate-400 rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800">
          <p className="font-bold text-sm">No se encontraron habitaciones con los filtros seleccionados.</p>
          <p className="text-xs mt-1">Prueba seleccionando "Todas las Habitaciones" o borrando el buscador.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5 sm:gap-4">
          {departamentosFiltrados.map((depto) => (
            <HabitacionCard
              key={depto.idDepartamento}
              depto={depto}
              onReservarHabitacion={onReservarHabitacion}
            />
          ))}
        </div>
      )}
    </div>
  )
}
