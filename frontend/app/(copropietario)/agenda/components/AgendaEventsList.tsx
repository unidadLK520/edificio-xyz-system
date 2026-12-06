// frontend/app/(copropietario)/agenda/components/AgendaEventsList.tsx
import React from 'react'
import { Calendar, Clock, User, Trash2, Sparkles } from 'lucide-react'
import { AgendaEvento, CATEGORIAS_AGENDA } from '../types'

interface AgendaEventsListProps {
  selectedDate: string
  eventosDiaSeleccionado: AgendaEvento[]
  eventosDelMes: AgendaEvento[]
  puedeEditarAgenda: boolean
  onSelectDate: (ymd: string) => void
  onDeleteManual: (id: string) => void
}

function getCatMeta(cat: string) {
  return (
    CATEGORIAS_AGENDA.find((c) => c.id === cat) || {
      label: cat,
      badgeClass: 'bg-slate-200 text-slate-800 border-slate-300',
      dotClass: 'bg-slate-500',
    }
  )
}

export const AgendaEventsList: React.FC<AgendaEventsListProps> = ({
  selectedDate,
  eventosDiaSeleccionado,
  eventosDelMes,
  puedeEditarAgenda,
  onSelectDate,
  onDeleteManual,
}) => {
  return (
    <div className="space-y-4">
      {/* Detalle del día seleccionado */}
      <div className="p-4 rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 shadow-sm space-y-3">
        <div className="flex items-center justify-between border-b border-[#cec8bc] dark:border-slate-800 pb-2.5">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <h3 className="font-extrabold text-sm text-[#262422] dark:text-white">
              Agenda del {selectedDate}
            </h3>
          </div>
          <span className="px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300 text-[10px] font-bold">
            {eventosDiaSeleccionado.length} evento(s)
          </span>
        </div>

        {eventosDiaSeleccionado.length === 0 ? (
          <p className="py-4 text-center text-xs text-[#7d776f] dark:text-slate-400">
            No hay actividades programadas para este día. Selecciona otro día en el calendario o agenda una actividad.
          </p>
        ) : (
          <div className="space-y-2.5">
            {eventosDiaSeleccionado.map((ev) => {
              const meta = getCatMeta(ev.categoria)
              return (
                <div
                  key={ev.id}
                  className="p-3 rounded-xl bg-white/70 dark:bg-slate-950/70 border border-[#cec8bc] dark:border-slate-800 space-y-1.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${meta.badgeClass}`}
                    >
                      {meta.label}
                    </span>
                    {puedeEditarAgenda && ev.origen === 'MANUAL' && ev.id.startsWith('evento-') && (
                      <button
                        type="button"
                        onClick={() => onDeleteManual(ev.id)}
                        className="p-1 text-rose-600 hover:bg-rose-100 dark:hover:bg-slate-800 rounded-md cursor-pointer"
                        title="Eliminar evento"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <h4 className="font-bold text-xs sm:text-sm text-[#262422] dark:text-white">
                    {ev.titulo}
                  </h4>

                  {ev.descripcion && (
                    <p className="text-[11px] text-[#5c5750] dark:text-slate-400 leading-relaxed">
                      {ev.descripcion}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-3 text-[10px] text-[#7d776f] dark:text-slate-400 pt-1">
                    {ev.hora && (
                      <span className="flex items-center gap-1 font-mono">
                        <Clock className="w-3 h-3" />
                        {ev.hora}
                      </span>
                    )}
                    {ev.responsable && (
                      <span className="flex items-center gap-1">
                        <User className="w-3 h-3" />
                        {ev.responsable}
                      </span>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Próximos eventos del mes */}
      <div className="p-4 rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 shadow-sm space-y-2.5">
        <div className="flex items-center gap-2 border-b border-[#cec8bc] dark:border-slate-800 pb-2">
          <Sparkles className="w-4 h-4 text-amber-500" />
          <h3 className="font-extrabold text-xs sm:text-sm text-[#262422] dark:text-white">
            Resumen Cronológico del Mes ({eventosDelMes.length})
          </h3>
        </div>

        <div className="max-h-72 overflow-y-auto space-y-1.5 pr-1">
          {eventosDelMes.length === 0 ? (
            <p className="py-4 text-center text-xs text-[#7d776f]">
              Sin eventos registrados en este mes.
            </p>
          ) : (
            eventosDelMes.map((ev) => {
              const meta = getCatMeta(ev.categoria)
              return (
                <button
                  key={`res-${ev.id}`}
                  type="button"
                  onClick={() => onSelectDate(ev.fecha)}
                  className={`w-full text-left p-2.5 rounded-xl border transition-all flex items-center justify-between gap-2 cursor-pointer ${
                    ev.fecha === selectedDate
                      ? 'bg-indigo-500/10 border-indigo-500'
                      : 'bg-white/50 dark:bg-slate-950/50 border-[#cec8bc]/70 dark:border-slate-800 hover:border-indigo-400'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className={`w-2 h-2 rounded-full shrink-0 ${meta.dotClass}`} />
                    <span className="text-xs font-bold text-[#262422] dark:text-white truncate">
                      {ev.titulo}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono font-bold text-[#7d776f] dark:text-slate-400 shrink-0">
                    {ev.fecha}
                  </span>
                </button>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}
