// frontend\app\(copropietario)\reservas\HabitacionCard.tsx
import { CalendarCheck } from 'lucide-react'
import { DepartamentoUnidad } from './types'

interface HabitacionCardProps {
  depto: DepartamentoUnidad
  onReservarHabitacion: (depto: DepartamentoUnidad) => void
}

export function HabitacionCard({ depto, onReservarHabitacion }: HabitacionCardProps) {
  const esLibre =
    depto.estado?.toLowerCase() === 'disponible' ||
    depto.estado?.toLowerCase() === 'desocupado'

  return (
    <div
      className={`rounded-2xl border p-4 shadow-xs flex flex-col justify-between transition-all ${
        esLibre
          ? 'bg-white/80 dark:bg-slate-900/90 border-emerald-300 dark:border-emerald-800/80 hover:shadow-md'
          : 'bg-[#ede9e1]/70 dark:bg-slate-900/50 border-[#cec8bc] dark:border-slate-800 opacity-90'
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="flex items-center gap-2">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm text-white shadow-xs ${
                esLibre ? 'bg-emerald-600 dark:bg-emerald-700' : 'bg-slate-600 dark:bg-slate-700'
              }`}
            >
              {depto.numero}
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-[#7d776f] dark:text-slate-400 block">
                Piso {depto.piso || 1}
              </span>
              <h4 className="font-extrabold text-sm text-[#262422] dark:text-white">
                {depto.tipologia || depto.tipo?.nombre || 'Tipo A'}
              </h4>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold border ${
              esLibre
                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700'
                : 'bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300 border-rose-300 dark:border-rose-700'
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${esLibre ? 'bg-emerald-600 animate-pulse' : 'bg-rose-600'}`} />
            {esLibre ? 'Espacio Libre' : 'Sin Espacio'}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2 my-3 py-2 border-y border-[#cec8bc]/70 dark:border-slate-800 text-[11px]">
          <div>
            <span className="text-[#7d776f] dark:text-slate-400 block">Superficie:</span>
            <strong className="text-[#262422] dark:text-white font-mono">
              {depto.areaM2 ? `${depto.areaM2} m²` : '80 m²'}
            </strong>
          </div>
          <div>
            <span className="text-[#7d776f] dark:text-slate-400 block">Capacidad:</span>
            <strong className="text-[#262422] dark:text-white">
              {depto.areaM2 && depto.areaM2 > 100 ? '4-5 pers.' : '2-3 pers.'}
            </strong>
          </div>
        </div>

        <p className="text-[11px] text-[#5c5750] dark:text-slate-400 leading-snug">
          {esLibre
            ? '✓ Habitación lista para reserva o estadía de visitas de residentes.'
            : '✗ Habitación con ocupación activa registrada en el edificio.'}
        </p>
      </div>

      <div className="mt-4 pt-2">
        {esLibre ? (
          <button
            onClick={() => onReservarHabitacion(depto)}
            className="w-full py-2.5 px-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer active:scale-98 min-h-[40px]"
          >
            <CalendarCheck className="w-4 h-4" />
            Reservar Dpto #{depto.numero}
          </button>
        ) : (
          <div className="w-full py-2 px-3 rounded-xl bg-[#ded8cc] dark:bg-slate-800 text-[#7d776f] dark:text-slate-400 font-semibold text-xs text-center border border-[#cec8bc] dark:border-slate-700 select-none">
            No Disponible (Ocupado)
          </div>
        )}
      </div>
    </div>
  )
}
