// frontend/app/(directorio)/indicadores/components/IndicadoresKpis.tsx
import React from 'react'
import { TrendingUp, TrendingDown, Wallet, AlertTriangle } from 'lucide-react'
import { IndicadoresData } from '../types'

interface IndicadoresKpisProps {
  data: IndicadoresData
}

export const IndicadoresKpis: React.FC<IndicadoresKpisProps> = ({ data }) => {
  const cards = [
    {
      label: `Ingresos (${data.periodoEtiqueta})`,
      value: `Bs. ${data.totalIngresos.toLocaleString('es-BO', { minimumFractionDigits: 2 })}`,
      sub: 'Recaudación ordinaria y extra',
      icon: TrendingUp,
      color: 'text-emerald-700 dark:text-emerald-400',
      bg: 'bg-emerald-500/10',
    },
    {
      label: `Egresos (${data.periodoEtiqueta})`,
      value: `Bs. ${data.totalEgresos.toLocaleString('es-BO', { minimumFractionDigits: 2 })}`,
      sub: 'Gastos operativos y planilla',
      icon: TrendingDown,
      color: 'text-rose-700 dark:text-rose-400',
      bg: 'bg-rose-500/10',
    },
    {
      label: 'Liquidez Total',
      value: `Bs. ${data.liquidezTotal.toLocaleString('es-BO', { minimumFractionDigits: 2 })}`,
      sub: `Caja: ${data.saldoCaja.toFixed(0)} · Bancos: ${data.saldoBancos.toFixed(0)}`,
      icon: Wallet,
      color: 'text-blue-700 dark:text-blue-400',
      bg: 'bg-blue-500/10',
    },
    {
      label: 'Tasa de Morosidad',
      value: `${data.tasaMorosidad.toFixed(1)}%`,
      sub: `${data.unidadesEnMora} dpto(s) • Bs. ${data.totalDeudaMorosa.toLocaleString('es-BO', { minimumFractionDigits: 2 })}`,
      icon: AlertTriangle,
      color: 'text-amber-700 dark:text-amber-400',
      bg: 'bg-amber-500/10',
    },
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {cards.map((c) => {
        const Icon = c.icon
        return (
          <div
            key={c.label}
            className="p-4 rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 shadow-xs space-y-2"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#7d776f] dark:text-slate-400">
                {c.label}
              </span>
              <div className={`w-8 h-8 rounded-xl ${c.bg} flex items-center justify-center shrink-0`}>
                <Icon className={`w-4 h-4 ${c.color}`} />
              </div>
            </div>
            <div className={`text-lg sm:text-xl font-black font-mono ${c.color}`}>{c.value}</div>
            <div className="text-[11px] text-[#66615b] dark:text-slate-400 truncate">{c.sub}</div>
          </div>
        )
      })}
    </div>
  )
}
