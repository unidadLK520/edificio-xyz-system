// frontend/app/(admin)/expensas/components/SimuladorTab.tsx
'use client'

import React from 'react'
import { Sparkles } from 'lucide-react'
import ProyeccionDeuda from '@/components/expensas/ProyeccionDeuda'

interface SimuladorTabProps {
  simDptoSeleccionado: number
  setSimDptoSeleccionado: (id: number) => void
  departamentosList: Array<{ idDepartamento: number; numero: string; tipologia?: string }>
  fechaSistema: string
}

export const SimuladorTab: React.FC<SimuladorTabProps> = React.memo(({
  simDptoSeleccionado,
  setSimDptoSeleccionado,
  departamentosList,
  fechaSistema,
}) => {
  const defaultDptoId = departamentosList[0]?.idDepartamento ?? 0
  const selectedId = simDptoSeleccionado || defaultDptoId

  return (
    <div className="space-y-4">
      <div className="p-4 sm:p-5 rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="font-extrabold text-sm sm:text-base text-[#262422] dark:text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
            Proyección de Deuda y Cobro con QR
          </h3>
          <p className="text-xs text-[#7d776f] dark:text-slate-400 mt-0.5">
            Selecciona un departamento para calcular su deuda proyectada con mora y agua estimada a cualquier fecha.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-xs font-bold text-[#5c5750] dark:text-slate-300 whitespace-nowrap">
            Departamento:
          </label>
          <select
            value={selectedId || ''}
            onChange={(e) => setSimDptoSeleccionado(Number(e.target.value))}
            className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-950 border border-[#cec8bc] dark:border-slate-700 text-xs font-bold text-[#262422] dark:text-white cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-600"
          >
            {departamentosList.map((d) => (
              <option key={'sim-sel-' + d.idDepartamento} value={d.idDepartamento}>
                Dpto. {d.numero} {d.tipologia ? '(' + d.tipologia + ')' : ''}
              </option>
            ))}
          </select>
        </div>
      </div>

      {selectedId > 0 && (
        <ProyeccionDeuda
          idDepartamento={selectedId}
          fechaInicial={fechaSistema}
        />
      )}
    </div>
  )
})

SimuladorTab.displayName = 'SimuladorTab'
