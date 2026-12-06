// frontend/app/(copropietario)/agenda/components/AgendaCalendarGrid.tsx
import React, { useMemo } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { AgendaEvento, CATEGORIAS_AGENDA } from '../types'

interface AgendaCalendarGridProps {
  currentYear: number
  currentMonth: number
  selectedDate: string
  setSelectedDate: (ymd: string) => void
  eventosDelMes: AgendaEvento[]
  onPrevMonth: () => void
  onNextMonth: () => void
  onGoToday: () => void
}

const MESES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
]

const DIAS_SEMANA = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']

export const AgendaCalendarGrid: React.FC<AgendaCalendarGridProps> = ({
  currentYear,
  currentMonth,
  selectedDate,
  setSelectedDate,
  eventosDelMes,
  onPrevMonth,
  onNextMonth,
  onGoToday,
}) => {
  const hoyStr = useMemo(() => {
    const d = new Date()
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  }, [])

  const celdas = useMemo(() => {
    const primerDia = new Date(currentYear, currentMonth, 1)
    const ultimoDia = new Date(currentYear, currentMonth + 1, 0)
    const diasEnMes = ultimoDia.getDate()
    // Convertir domingo=0..sábado=6 a lunes=0..domingo=6
    const offsetInicio = (primerDia.getDay() + 6) % 7

    const grid: Array<{ day: number | null; ymd: string }> = []
    for (let i = 0; i < offsetInicio; i++) {
      grid.push({ day: null, ymd: `empty-start-${i}` })
    }
    for (let d = 1; d <= diasEnMes; d++) {
      const ymd = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
      grid.push({ day: d, ymd })
    }
    while (grid.length % 7 !== 0) {
      grid.push({ day: null, ymd: `empty-end-${grid.length}` })
    }
    return grid
  }, [currentYear, currentMonth])

  const eventosPorDia = useMemo(() => {
    const map = new Map<string, AgendaEvento[]>()
    eventosDelMes.forEach((ev) => {
      const arr = map.get(ev.fecha) || []
      arr.push(ev)
      map.set(ev.fecha, arr)
    })
    return map
  }, [eventosDelMes])

  const getDotClass = (cat: string) =>
    CATEGORIAS_AGENDA.find((c) => c.id === cat)?.dotClass || 'bg-slate-500'

  return (
    <div className="p-3.5 sm:p-5 rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 shadow-sm space-y-3">
      {/* Navegación del mes */}
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-extrabold text-sm sm:text-base text-[#262422] dark:text-white">
          {MESES[currentMonth]} {currentYear}
        </h2>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onGoToday}
            className="px-2.5 py-1 rounded-lg bg-[#dfd9ce] hover:bg-[#d5cfc2] dark:bg-slate-800 text-[11px] font-bold text-[#262422] dark:text-white cursor-pointer"
          >
            Hoy
          </button>
          <button
            type="button"
            onClick={onPrevMonth}
            className="p-1.5 rounded-lg bg-[#dfd9ce] hover:bg-[#d5cfc2] dark:bg-slate-800 text-[#262422] dark:text-white cursor-pointer"
            title="Mes anterior"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onNextMonth}
            className="p-1.5 rounded-lg bg-[#dfd9ce] hover:bg-[#d5cfc2] dark:bg-slate-800 text-[#262422] dark:text-white cursor-pointer"
            title="Mes siguiente"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Cabecera días */}
      <div className="grid grid-cols-7 gap-1 text-center text-[10px] sm:text-[11px] font-bold uppercase text-[#7d776f] dark:text-slate-400">
        {DIAS_SEMANA.map((d) => (
          <div key={d} className="py-1">
            {d}
          </div>
        ))}
      </div>

      {/* Celdas del calendario */}
      <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
        {celdas.map((celda) => {
          if (celda.day === null) {
            return (
              <div
                key={celda.ymd}
                className="min-h-[44px] sm:min-h-[76px] rounded-xl bg-[#e4dfd5]/40 dark:bg-slate-950/30"
              />
            )
          }

          const evs = eventosPorDia.get(celda.ymd) || []
          const isSelected = selectedDate === celda.ymd
          const isHoy = hoyStr === celda.ymd

          return (
            <button
              key={celda.ymd}
              type="button"
              onClick={() => setSelectedDate(celda.ymd)}
              className={`min-h-[46px] sm:min-h-[76px] p-1 sm:p-1.5 rounded-xl border text-left flex flex-col justify-between transition-all cursor-pointer ${
                isSelected
                  ? 'bg-indigo-700/10 dark:bg-indigo-500/20 border-indigo-600 ring-2 ring-indigo-500/30'
                  : 'bg-white/60 dark:bg-slate-950/60 border-[#cec8bc]/80 dark:border-slate-800 hover:border-indigo-400'
              }`}
            >
              <div className="flex items-center justify-between w-full">
                <span
                  className={`text-[11px] sm:text-xs font-extrabold px-1.5 py-0.2 rounded-md ${
                    isHoy
                      ? 'bg-indigo-700 text-white'
                      : isSelected
                      ? 'text-indigo-800 dark:text-indigo-300'
                      : 'text-[#262422] dark:text-slate-200'
                  }`}
                >
                  {celda.day}
                </span>
                {evs.length > 0 && (
                  <span className="text-[9px] font-bold text-[#7d776f] dark:text-slate-400 sm:hidden">
                    {evs.length}
                  </span>
                )}
              </div>

              {/* Dots en móvil / Etiquetas cortas en escritorio */}
              {evs.length > 0 && (
                <div className="w-full space-y-0.5 mt-1">
                  <div className="flex sm:hidden flex-wrap gap-0.5">
                    {evs.slice(0, 4).map((ev) => (
                      <span
                        key={ev.id}
                        className={`w-1.5 h-1.5 rounded-full ${getDotClass(ev.categoria)}`}
                      />
                    ))}
                  </div>
                  <div className="hidden sm:block space-y-0.5">
                    {evs.slice(0, 2).map((ev) => (
                      <div
                        key={ev.id}
                        className="flex items-center gap-1 px-1 py-0.2 rounded bg-[#ede9e1] dark:bg-slate-800 text-[9px] font-semibold text-[#262422] dark:text-slate-200 truncate"
                        title={ev.titulo}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${getDotClass(ev.categoria)}`} />
                        <span className="truncate">{ev.titulo}</span>
                      </div>
                    ))}
                    {evs.length > 2 && (
                      <div className="text-[9px] font-bold text-indigo-700 dark:text-indigo-400 px-1">
                        +{evs.length - 2} más
                      </div>
                    )}
                  </div>
                </div>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
