// frontend/app/(admin)/expensas/components/ExpensasKpis.tsx
'use client'

import React from 'react'
import { DollarSign, CheckCircle2, AlertTriangle, Percent } from 'lucide-react'

interface ExpensasKpisProps {
  totalDeptosCount: number
  totalFacturado: number
  totalCobrado: number
  totalPendiente: number
  tasaCumplimiento: number
}

export const ExpensasKpis: React.FC<ExpensasKpisProps> = React.memo(({
  totalDeptosCount,
  totalFacturado,
  totalCobrado,
  totalPendiente,
  tasaCumplimiento,
}) => {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      <div className="p-4 rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 shadow-sm">
        <div className="flex items-center justify-between text-xs font-semibold text-[#66615b] dark:text-slate-400 mb-1">
          <span>Facturación Total ({totalDeptosCount} Dptos)</span>
          <DollarSign className="w-4 h-4 text-blue-700 dark:text-blue-400" />
        </div>
        <div className="text-2xl font-bold text-[#262422] dark:text-white">
          Bs. {totalFacturado.toLocaleString('es-BO', { minimumFractionDigits: 2 })}
        </div>
        <span className="text-[11px] text-[#7d776f] dark:text-slate-500">
          Obligaciones de áreas comunes
        </span>
      </div>

      <div className="p-4 rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 shadow-sm">
        <div className="flex items-center justify-between text-xs font-semibold text-[#66615b] dark:text-slate-400 mb-1">
          <span>Total Recaudado</span>
          <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
        </div>
        <div className="text-2xl font-bold text-emerald-800 dark:text-emerald-400">
          Bs. {totalCobrado.toLocaleString('es-BO', { minimumFractionDigits: 2 })}
        </div>
        <span className="text-[11px] text-[#7d776f] dark:text-slate-500">
          Ingresos a cuenta
        </span>
      </div>

      <div className="p-4 rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 shadow-sm">
        <div className="flex items-center justify-between text-xs font-semibold text-[#66615b] dark:text-slate-400 mb-1">
          <span>Saldo por Cobrar</span>
          <AlertTriangle className="w-4 h-4 text-amber-700 dark:text-amber-400" />
        </div>
        <div className="text-2xl font-bold text-amber-900 dark:text-amber-400">
          Bs. {totalPendiente.toLocaleString('es-BO', { minimumFractionDigits: 2 })}
        </div>
        <span className="text-[11px] text-[#7d776f] dark:text-slate-500">
          Pendiente y morosidad
        </span>
      </div>

      <div className="p-4 rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 shadow-sm">
        <div className="flex items-center justify-between text-xs font-semibold text-[#66615b] dark:text-slate-400 mb-1">
          <span>Tasa de Recaudación</span>
          <Percent className="w-4 h-4 text-purple-700 dark:text-purple-400" />
        </div>
        <div className="text-2xl font-bold text-purple-900 dark:text-purple-400">
          {tasaCumplimiento}%
        </div>
        <span className="text-[11px] text-[#7d776f] dark:text-slate-500">
          Efectividad de cobranza
        </span>
      </div>
    </div>
  )
})

ExpensasKpis.displayName = 'ExpensasKpis'
