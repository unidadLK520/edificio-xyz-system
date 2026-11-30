// frontend\app\(copropietario)\reservas\AreaCard.tsx
import { CalendarCheck, Users, Clock, CheckCircle2 } from 'lucide-react'
import { CommonArea } from './types'

interface AreaCardProps {
  area: CommonArea
  onReservarArea: (area: CommonArea) => void
}

export function AreaCard({ area, onReservarArea }: AreaCardProps) {
  const Icon = area.icon
  return (
    <div className="rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 p-4 sm:p-6 shadow-xs flex flex-col justify-between hover:border-emerald-600/50 transition-all space-y-3">
      <div>
        <div className="flex items-start justify-between gap-3 mb-2.5">
          <div className="p-2.5 sm:p-3 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-800">
            <Icon className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <span
            className={`px-2.5 py-1 rounded-full text-[10px] sm:text-[11px] font-bold border ${
              area.badgeColor || 'bg-[#ded8cc] dark:bg-slate-800 text-[#5c5750] dark:text-slate-300'
            }`}
          >
            {area.category}
          </span>
        </div>

        <h3 className="text-base sm:text-lg font-black text-[#262422] dark:text-white">
          {area.name}
        </h3>
        <p className="text-xs text-[#5c5750] dark:text-slate-400 mt-1 leading-relaxed">
          {area.description}
        </p>

        <div className="grid grid-cols-2 gap-2 my-3 py-2.5 border-y border-[#cec8bc] dark:border-slate-800 text-xs">
          <div className="flex items-center gap-1.5 text-[#262422] dark:text-slate-200">
            <Users className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>Capacidad: <strong>{area.capacity} pers.</strong></span>
          </div>
          <div className="flex items-center gap-1.5 text-[#262422] dark:text-slate-200">
            <Clock className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span className="truncate">{area.horario.split('(')[0]}</span>
          </div>
          <div className="text-[11px] text-[#7d776f] dark:text-slate-400">
            Garantía: <strong className="text-[#262422] dark:text-white">Bs. {area.costoGarantia}</strong>
          </div>
          <div className="text-[11px] text-[#7d776f] dark:text-slate-400">
            Limpieza: <strong className="text-[#262422] dark:text-white">Bs. {area.costoLimpieza}</strong>
          </div>
        </div>

        <div>
          <div className="text-[10px] sm:text-[11px] font-bold text-[#5c5750] dark:text-slate-400 uppercase mb-1">
            Equipamiento Incluido:
          </div>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-[11px] text-[#5c5750] dark:text-slate-300">
            {area.equipamiento.map((eq, idx) => (
              <li key={idx} className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                <span className="truncate">{eq}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <button
        onClick={() => onReservarArea(area)}
        className="w-full mt-2 py-2.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs sm:text-sm transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer active:scale-98 min-h-[44px]"
      >
        <CalendarCheck className="w-4 h-4" />
        Reservar {area.name.split('&')[0]}
      </button>
    </div>
  )
}
