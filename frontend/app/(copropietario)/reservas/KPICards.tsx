// frontend\app\(copropietario)\reservas\KPICards.tsx
import { COMMON_AREAS } from './constants'

interface KPICardsProps {
  totalHabitaciones: number
  habitacionesDisponibles: number
  habitacionesOcupadas: number
}

export function KPICards({ totalHabitaciones, habitacionesDisponibles, habitacionesOcupadas }: KPICardsProps) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
      <div className="p-3 sm:p-4 rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800">
        <div className="text-[10px] sm:text-[11px] font-bold text-[#7d776f] dark:text-slate-400 uppercase">
          Total Habitaciones
        </div>
        <div className="text-lg sm:text-2xl font-black text-[#262422] dark:text-white mt-0.5">
          {totalHabitaciones}
        </div>
        <div className="text-[10px] text-blue-700 dark:text-blue-400 font-semibold truncate">
          Unidades del Edificio
        </div>
      </div>

      <div className="p-3 sm:p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800">
        <div className="text-[10px] sm:text-[11px] font-bold text-emerald-800 dark:text-emerald-400 uppercase flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse"></span>
          Con Espacio Libre
        </div>
        <div className="text-lg sm:text-2xl font-black text-emerald-700 dark:text-emerald-300 mt-0.5">
          {habitacionesDisponibles}
        </div>
        <div className="text-[10px] text-emerald-700 dark:text-emerald-400 font-semibold truncate">
          Disponibles para reserva
        </div>
      </div>

      <div className="p-3 sm:p-4 rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800">
        <div className="text-[10px] sm:text-[11px] font-bold text-[#7d776f] dark:text-slate-400 uppercase">
          Sin Espacio (Ocupadas)
        </div>
        <div className="text-lg sm:text-2xl font-black text-rose-700 dark:text-rose-400 mt-0.5">
          {habitacionesOcupadas}
        </div>
        <div className="text-[10px] text-rose-600 dark:text-rose-400 font-semibold truncate">
          Actualmente habitadas
        </div>
      </div>

      <div className="p-3 sm:p-4 rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800">
        <div className="text-[10px] sm:text-[11px] font-bold text-[#7d776f] dark:text-slate-400 uppercase">
          Áreas Comunes
        </div>
        <div className="text-lg sm:text-2xl font-black text-[#262422] dark:text-white mt-0.5">
          {COMMON_AREAS.length}
        </div>
        <div className="text-[10px] text-purple-700 dark:text-purple-400 font-semibold truncate">
          Parrillero, Salón, etc.
        </div>
      </div>
    </div>
  )
}
