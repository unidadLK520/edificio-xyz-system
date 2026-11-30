// frontend/components/expensas/MorososView.tsx
// Vista "Listado de Morosos" con control de morosidad
'use client'

import React from 'react'
import { TrendingUp } from 'lucide-react'
import { ExpensaItem } from './types'

interface MorososViewProps {
  expensas: ExpensaItem[]
  onVerMora: (item: ExpensaItem) => void
  onVerEstadoCuenta: (idDepartamento: number) => void
}

export default function MorososView({ expensas, onVerMora, onVerEstadoCuenta }: MorososViewProps) {
  const morosos = expensas.filter((e) => e.estado === 'Moroso')
  const totalDeuda = morosos.reduce((acc, m) => acc + m.saldoPendiente, 0)

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 flex justify-between items-center">
        <div>
          <h3 className="font-black text-red-900 dark:text-red-300 text-sm">
            Control de Morosidad — Edificio XYZ
          </h3>
          <p className="text-xs text-red-700 dark:text-red-400">
            La obligación de expensas permanece activa aunque el departamento esté vacío o el
            inquilino no haya pagado.
          </p>
        </div>
        <div className="text-right">
          <span className="text-xs font-bold text-[#7d776f]">Total Deuda Vencida:</span>
          <div className="text-xl font-black text-red-700 dark:text-red-400 font-mono">
            Bs. {totalDeuda.toFixed(2)}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {morosos.map((m, idx) => (
          <div
            key={m.idExpensa ? `moroso-${m.idExpensa}-${idx}` : `moroso-${m.idDepartamento}-${idx}`}
            className="p-4 rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 space-y-3"
          >
            <div className="flex justify-between items-start">
              <div>
                <h4 className="font-black text-base text-[#262422] dark:text-white">
                  Departamento {m.departamento?.numero} ({m.departamento?.tipologia || 'Piso 1'})
                </h4>
                <p className="text-xs text-[#7d776f] dark:text-slate-400">
                  Propietario: <span className="font-bold">{m.propietarioNombre}</span>
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-red-100 text-red-800 text-xs font-black">
                Vencido (En Mora)
              </span>
            </div>

            <div className="p-3 rounded-xl bg-[#dfd9ce]/60 dark:bg-slate-950/60 font-mono text-xs space-y-1">
              <div className="flex justify-between font-bold">
                <span>Saldo Vencido:</span>
                <span className="text-red-600 dark:text-red-400">
                  Bs. {m.saldoPendiente.toFixed(2)}
                </span>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => onVerMora(m)}
                className="px-3 py-1.5 rounded-xl bg-rose-700 hover:bg-rose-800 active:bg-rose-900 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-xs transition-all"
                title="Ver cómo se calculó y acumuló la mora mes a mes (Requerimiento C 3)"
              >
                <TrendingUp className="w-3.5 h-3.5" />
                <span>Ver Desglose de Mora Acumulada</span>
              </button>
              <button
                onClick={() => onVerEstadoCuenta(m.idDepartamento)}
                className="px-3 py-1.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold"
              >
                Ver Estado de Cuenta
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
