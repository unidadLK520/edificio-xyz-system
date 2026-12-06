// frontend/app/(directorio)/indicadores/components/IndicadoresHeader.tsx
import React from 'react'
import { BarChart3, RefreshCw, ChevronDown, Calendar, CalendarRange } from 'lucide-react'
import { ModoPeriodoIndicadores } from '../types'
import { MESES_NOMBRE } from '../hooks/useIndicadores'

interface IndicadoresHeaderProps {
  modoPeriodo: ModoPeriodoIndicadores
  setModoPeriodo: (m: ModoPeriodoIndicadores) => void
  selectedYear: number
  setSelectedYear: (y: number) => void
  selectedMonth: number | null
  setSelectedMonth: (m: number | null) => void
  fechaDesde: string
  setFechaDesde: (f: string) => void
  fechaHasta: string
  setFechaHasta: (f: string) => void
  aplicarPresetRango: (preset: 'MES_ACTUAL' | 'ULTIMOS_30' | 'TRIMESTRE') => void
  aniosDisponibles: number[]
  periodoEtiqueta: string
  loading: boolean
  lastSync: string
  onRefresh: () => void
}

export const IndicadoresHeader: React.FC<IndicadoresHeaderProps> = ({
  modoPeriodo,
  setModoPeriodo,
  selectedYear,
  setSelectedYear,
  selectedMonth,
  setSelectedMonth,
  fechaDesde,
  setFechaDesde,
  fechaHasta,
  setFechaHasta,
  aplicarPresetRango,
  aniosDisponibles,
  periodoEtiqueta,
  loading,
  lastSync,
  onRefresh,
}) => {
  return (
    <div className="space-y-3 pb-3 sm:pb-4 border-b border-[#cec8bc] dark:border-slate-800">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 sm:py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-800 dark:text-purple-300 text-[10px] sm:text-xs font-semibold mb-1.5">
            <BarChart3 className="w-3.5 h-3.5 shrink-0" />
            <span>Panel Ejecutivo de Indicadores y Gráficos</span>
          </div>
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight text-[#262422] dark:text-white">
            Indicadores del Edificio XYZ
          </h1>
          <p className="text-xs sm:text-sm text-[#66615b] dark:text-slate-400 mt-0.5 leading-snug">
            KPIs en tiempo real de salud financiera, morosidad, ocupación y liquidez • Período activo:{' '}
            <strong className="text-[#262422] dark:text-white">{periodoEtiqueta}</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {lastSync && (
            <span className="text-[10px] font-mono px-2.5 py-1.5 rounded-xl bg-[#dfd9ce] dark:bg-slate-800 text-[#5c5750] dark:text-slate-300 border border-[#cec8bc] dark:border-slate-700">
              Sync: {lastSync}
            </span>
          )}

          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-purple-700 hover:bg-purple-800 text-white text-xs font-bold shadow-md cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Actualizar</span>
          </button>
        </div>
      </div>

      {/* Barra de filtros por Mes, Año y Rango de Fechas */}
      <div className="p-3 rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 shadow-xs">
        <div className="inline-flex rounded-xl p-1 bg-[#dfd9ce] dark:bg-slate-950 border border-[#cec8bc] dark:border-slate-800 self-start">
          <button
            type="button"
            onClick={() => setModoPeriodo('ANUAL_MENSUAL')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              modoPeriodo === 'ANUAL_MENSUAL'
                ? 'bg-purple-700 text-white shadow-xs'
                : 'text-[#5c5750] dark:text-slate-400 hover:text-[#262422] dark:hover:text-white'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Por Mes / Gestión</span>
          </button>
          <button
            type="button"
            onClick={() => setModoPeriodo('RANGO')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              modoPeriodo === 'RANGO'
                ? 'bg-purple-700 text-white shadow-xs'
                : 'text-[#5c5750] dark:text-slate-400 hover:text-[#262422] dark:hover:text-white'
            }`}
          >
            <CalendarRange className="w-3.5 h-3.5" />
            <span>Varias Fechas (Rango)</span>
          </button>
        </div>

        {modoPeriodo === 'ANUAL_MENSUAL' ? (
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(Number(e.target.value))}
                className="bg-[#dfd9ce] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 text-[#262422] dark:text-white rounded-xl px-3 py-2 text-xs font-bold appearance-none pr-7 cursor-pointer"
              >
                {(aniosDisponibles.length > 0 ? aniosDisponibles : [selectedYear]).map((y) => (
                  <option key={y} value={y}>
                    Gestión {y}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 absolute right-2 top-1/2 -translate-y-1/2 text-[#7d776f] pointer-events-none" />
            </div>

            <div className="relative">
              <select
                value={selectedMonth ?? 'TODOS'}
                onChange={(e) =>
                  setSelectedMonth(e.target.value === 'TODOS' ? null : Number(e.target.value))
                }
                className="bg-[#dfd9ce] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 text-[#262422] dark:text-white rounded-xl px-3 py-2 text-xs font-bold appearance-none pr-7 cursor-pointer"
              >
                <option value="TODOS">Todos los meses (Anual)</option>
                {MESES_NOMBRE.map((nombre, idx) => (
                  <option key={nombre} value={idx + 1}>
                    {nombre} {selectedYear}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 absolute right-2 top-1/2 -translate-y-1/2 text-[#7d776f] pointer-events-none" />
            </div>

            {selectedMonth !== null && (
              <button
                type="button"
                onClick={() => setSelectedMonth(null)}
                className="px-2.5 py-2 rounded-xl bg-purple-100 dark:bg-purple-950/60 text-purple-900 dark:text-purple-300 text-[11px] font-bold cursor-pointer"
              >
                Ver todo {selectedYear}
              </button>
            )}
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <div className="flex items-center gap-1.5 bg-[#dfd9ce] dark:bg-slate-800 px-2.5 py-1.5 rounded-xl border border-[#cec8bc] dark:border-slate-700">
              <span className="text-[10px] font-bold text-[#7d776f] uppercase">Desde:</span>
              <input
                type="date"
                value={fechaDesde}
                onChange={(e) => setFechaDesde(e.target.value)}
                className="bg-transparent font-mono font-bold text-[#262422] dark:text-white focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-1.5 bg-[#dfd9ce] dark:bg-slate-800 px-2.5 py-1.5 rounded-xl border border-[#cec8bc] dark:border-slate-700">
              <span className="text-[10px] font-bold text-[#7d776f] uppercase">Hasta:</span>
              <input
                type="date"
                value={fechaHasta}
                onChange={(e) => setFechaHasta(e.target.value)}
                className="bg-transparent font-mono font-bold text-[#262422] dark:text-white focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => aplicarPresetRango('MES_ACTUAL')}
                className="px-2.5 py-1.5 rounded-lg bg-[#dfd9ce] hover:bg-[#d5cfc2] dark:bg-slate-800 text-[11px] font-bold text-[#262422] dark:text-slate-200 cursor-pointer"
              >
                Mes Actual
              </button>
              <button
                type="button"
                onClick={() => aplicarPresetRango('ULTIMOS_30')}
                className="px-2.5 py-1.5 rounded-lg bg-[#dfd9ce] hover:bg-[#d5cfc2] dark:bg-slate-800 text-[11px] font-bold text-[#262422] dark:text-slate-200 cursor-pointer"
              >
                30 días
              </button>
              <button
                type="button"
                onClick={() => aplicarPresetRango('TRIMESTRE')}
                className="px-2.5 py-1.5 rounded-lg bg-[#dfd9ce] hover:bg-[#d5cfc2] dark:bg-slate-800 text-[11px] font-bold text-[#262422] dark:text-slate-200 cursor-pointer"
              >
                Trimestre
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
