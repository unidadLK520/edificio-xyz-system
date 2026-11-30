// frontend\app\(copropietario)\reservas\PageHeader.tsx
import { Plus, Building2 } from 'lucide-react'
import { DepartamentoUnidad } from './types'

interface PageHeaderProps {
  departamentos: DepartamentoUnidad[]
  onNuevaReserva: () => void
}

export function PageHeader({ departamentos, onNuevaReserva }: PageHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pb-3 sm:pb-4 border-b border-[#cec8bc] dark:border-slate-800">
      <div>
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 sm:py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-800 dark:text-emerald-400 text-[11px] sm:text-xs font-semibold mb-1.5">
          <Building2 className="w-3.5 h-3.5 text-emerald-600" />
          Control de Disponibilidad y Reservas del Edificio
        </div>
        <h1 className="text-xl sm:text-2xl lg:text-3xl font-black tracking-tight text-[#262422] dark:text-white">
          Disponibilidad de Habitaciones y Espacios
        </h1>
        <p className="text-xs sm:text-sm text-[#66615b] dark:text-slate-400 mt-0.5 sm:mt-1 leading-snug">
          Consulta en tiempo real qué habitaciones y áreas comunes tienen espacio libre y solicita reservas.
        </p>
      </div>

      <button
        onClick={onNuevaReserva}
        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 active:bg-emerald-900 text-white text-xs sm:text-sm font-bold rounded-xl shadow-md transition-all cursor-pointer min-h-[44px]"
      >
        <Plus className="w-4 h-4" />
        Nueva Solicitud de Reserva
      </button>
    </div>
  )
}
