// frontend/app/(directorio)/indicadores/components/GraficosComparativos.tsx
import React, { useMemo } from 'react'
import { BarChart3, PieChart } from 'lucide-react'
import { IndicadoresData } from '../types'

interface GraficosComparativosProps {
  data: IndicadoresData
  selectedMonth: number | null
  onSelectMonth?: (mes: number | null) => void
}

function buildDonutSegments(
  items: Array<{ label: string; value: number; color: string }>
): Array<{ label: string; value: number; color: string; dashArray: string; dashOffset: number; pct: number }> {
  const total = items.reduce((acc, i) => acc + i.value, 0)
  const radius = 38
  const circumference = 2 * Math.PI * radius
  let cumulativePct = 0

  return items.map((item) => {
    const pct = total > 0 ? (item.value / total) * 100 : 0
    const segmentLength = (pct / 100) * circumference
    const dashArray = `${segmentLength} ${circumference - segmentLength}`
    const dashOffset = -((cumulativePct / 100) * circumference)
    cumulativePct += pct
    return {
      ...item,
      dashArray,
      dashOffset,
      pct: Math.round(pct),
    }
  })
}

export const GraficosComparativos: React.FC<GraficosComparativosProps> = ({
  data,
  selectedMonth,
  onSelectMonth,
}) => {
  const maxValorMes = useMemo(() => {
    const max = Math.max(
      ...data.mesesComparativa.flatMap((m) => [m.ingresos, m.egresos]),
      100
    )
    return max
  }, [data.mesesComparativa])

  const ocupacionItems = useMemo(
    () => [
      { label: 'Por Dueño', value: data.deptosOcupados, color: '#10b981' },
      { label: 'Alquilado', value: data.deptosAlquilados, color: '#6366f1' },
      { label: 'Vacío / Disp.', value: data.deptosVacios, color: '#f59e0b' },
      { label: 'Mantenimiento', value: data.deptosMantenimiento, color: '#ef4444' },
    ],
    [data]
  )

  const expensasItems = useMemo(
    () => [
      { label: 'Pagadas', value: data.expensasPagadas, color: '#10b981' },
      { label: 'Parcial (Cuotas)', value: data.expensasParciales, color: '#3b82f6' },
      { label: 'Pendientes', value: data.expensasPendientes, color: '#f59e0b' },
      { label: 'Vencidas / Mora', value: data.expensasVencidas, color: '#ef4444' },
    ],
    [data]
  )

  const segOcupacion = useMemo(() => buildDonutSegments(ocupacionItems), [ocupacionItems])
  const segExpensas = useMemo(() => buildDonutSegments(expensasItems), [expensasItems])

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
      {/* Gráfico de Barras Comparativo 12 Meses */}
      <div className="lg:col-span-7 p-4 sm:p-5 rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#cec8bc] dark:border-slate-800 pb-3">
          <div>
            <h2 className="font-extrabold text-sm sm:text-base text-[#262422] dark:text-white flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-purple-600" />
              Evolución Mensual: Ingresos vs. Egresos ({data.periodoEtiqueta})
            </h2>
            <p className="text-[11px] text-[#7d776f] dark:text-slate-400">
              Haz clic en un mes para filtrar sus indicadores y rubros en Bolivianos (Bs.)
            </p>
          </div>
          <div className="flex items-center gap-3 text-[11px] font-bold">
            <span className="flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
              <span className="w-2.5 h-2.5 rounded-xs bg-emerald-600 inline-block" />
              Ingresos
            </span>
            <span className="flex items-center gap-1 text-rose-700 dark:text-rose-400">
              <span className="w-2.5 h-2.5 rounded-xs bg-rose-600 inline-block" />
              Egresos
            </span>
          </div>
        </div>

        {/* Gráfico SVG adaptable con scroll horizontal seguro en pantallas muy angostas */}
        <div className="overflow-x-auto pb-1">
          <div className="min-w-[480px] h-56 flex items-end justify-between gap-2 pt-4 px-2 border-b border-[#cec8bc] dark:border-slate-800">
            {data.mesesComparativa.map((m) => {
              const hIng = Math.max(m.ingresos > 0 ? 6 : 2, Math.round((m.ingresos / maxValorMes) * 168))
              const hEgr = Math.max(m.egresos > 0 ? 6 : 2, Math.round((m.egresos / maxValorMes) * 168))
              const isSelected = selectedMonth === m.mes
              return (
                <button
                  key={m.mes}
                  type="button"
                  onClick={() => onSelectMonth && onSelectMonth(isSelected ? null : m.mes)}
                  className={`flex-1 flex flex-col items-center gap-1.5 group rounded-t-xl py-1 transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-purple-500/15 ring-1 ring-purple-500/50'
                      : 'hover:bg-[#dfd9ce]/60 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <div className="w-full flex items-end justify-center gap-1 h-44">
                    <div
                      style={{ height: `${hIng}px` }}
                      className="w-2.5 sm:w-3.5 rounded-t-md bg-emerald-600/90 group-hover:bg-emerald-500 transition-all"
                      title={`${m.label} Ingresos: Bs. ${m.ingresos.toFixed(2)}`}
                    />
                    <div
                      style={{ height: `${hEgr}px` }}
                      className="w-2.5 sm:w-3.5 rounded-t-md bg-rose-600/90 group-hover:bg-rose-500 transition-all"
                      title={`${m.label} Egresos: Bs. ${m.egresos.toFixed(2)}`}
                    />
                  </div>
                  <span
                    className={`text-[10px] font-bold ${
                      isSelected
                        ? 'text-purple-700 dark:text-purple-300 font-black'
                        : 'text-[#5c5750] dark:text-slate-400'
                    }`}
                  >
                    {m.label}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold pt-1">
          <span className="text-[#5c5750] dark:text-slate-400">Resultado Operativo Anual:</span>
          <span
            className={`font-mono font-black ${
              data.balanceNeto >= 0
                ? 'text-emerald-700 dark:text-emerald-400'
                : 'text-rose-700 dark:text-rose-400'
            }`}
          >
            {data.balanceNeto >= 0 ? '+' : ''}Bs.{' '}
            {data.balanceNeto.toLocaleString('es-BO', { minimumFractionDigits: 2 })}
          </span>
        </div>
      </div>

      {/* Gráficos Circulares SVG (Ocupación y Cartera de Expensas) */}
      <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
        {/* Donut Ocupación */}
        <div className="p-4 rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 shadow-sm flex items-center gap-4">
          <div className="relative w-24 h-24 shrink-0">
            <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
              <circle
                cx="50"
                cy="50"
                r="38"
                fill="transparent"
                stroke="currentColor"
                strokeWidth="12"
                className="text-[#d6cfc2] dark:text-slate-800"
              />
              {segOcupacion.map((seg) => (
                <circle
                  key={seg.label}
                  cx="50"
                  cy="50"
                  r="38"
                  fill="transparent"
                  stroke={seg.color}
                  strokeWidth="12"
                  strokeDasharray={seg.dashArray}
                  strokeDashoffset={seg.dashOffset}
                />
              ))}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-sm font-black text-[#262422] dark:text-white leading-none">
                {data.totalDepartamentos}
              </span>
              <span className="text-[9px] font-bold text-[#7d776f]">Dptos</span>
            </div>
          </div>

          <div className="flex-1 min-w-0 space-y-1.5">
            <h3 className="font-extrabold text-xs text-[#262422] dark:text-white flex items-center gap-1.5">
              <PieChart className="w-3.5 h-3.5 text-indigo-600" />
              Ocupación de Unidades
            </h3>
            <div className="space-y-1 text-[11px]">
              {segOcupacion.map((s) => (
                <div key={s.label} className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-[#5c5750] dark:text-slate-300 truncate">
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: s.color }}
                    />
                    {s.label}
                  </span>
                  <span className="font-mono font-bold text-[#262422] dark:text-white">
                    {s.value} ({s.pct}%)
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Donut Cartera Expensas */}
        <div className="p-4 rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 shadow-sm flex items-center gap-4">
          <div className="relative w-24 h-24 shrink-0">
            <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
              <circle
                cx="50"
                cy="50"
                r="38"
                fill="transparent"
                stroke="currentColor"
                strokeWidth="12"
                className="text-[#d6cfc2] dark:text-slate-800"
              />
              {segExpensas.map((seg) => (
                <circle
                  key={seg.label}
                  cx="50"
                  cy="50"
                  r="38"
                  fill="transparent"
                  stroke={seg.color}
                  strokeWidth="12"
                  strokeDasharray={seg.dashArray}
                  strokeDashoffset={seg.dashOffset}
                />
              ))}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-sm font-black text-[#262422] dark:text-white leading-none">
                {data.expensasPagadas + data.expensasParciales + data.expensasPendientes + data.expensasVencidas}
              </span>
              <span className="text-[9px] font-bold text-[#7d776f]">Exp.</span>
            </div>
          </div>

          <div className="flex-1 min-w-0 space-y-1.5">
            <h3 className="font-extrabold text-xs text-[#262422] dark:text-white flex items-center gap-1.5">
              <PieChart className="w-3.5 h-3.5 text-emerald-600" />
              Estado de Cobranza
            </h3>
            <div className="space-y-1 text-[11px]">
              {segExpensas.map((s) => (
                <div key={s.label} className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-[#5c5750] dark:text-slate-300 truncate">
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: s.color }}
                    />
                    {s.label}
                  </span>
                  <span className="font-mono font-bold text-[#262422] dark:text-white">
                    {s.value} ({s.pct}%)
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
