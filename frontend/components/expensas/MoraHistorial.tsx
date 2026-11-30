// frontend/components/expensas/MoraHistorial.tsx
// Historial de reglas de mora registradas
'use client'

import React from 'react'
import { History } from 'lucide-react'
import { fechaHoraBolivia } from '@/lib/fecha'

interface MoraHistorialProps {
  historialReglasMora: any[]
}

export default function MoraHistorial({ historialReglasMora }: MoraHistorialProps) {
  return (
    <div className="space-y-1.5 pt-2 border-t border-[#cec8bc] dark:border-slate-800">
      <span className="font-bold text-xs text-[#262422] dark:text-white flex items-center gap-1.5">
        <History className="w-3.5 h-3.5 text-indigo-600" />
        Historial de Reglas de Mora Registradas
      </span>
      <div className="max-h-28 overflow-y-auto space-y-1.5 pr-1">
        {historialReglasMora.length === 0 ? (
          <p className="text-[11px] text-[#7d776f]">No hay historial registrado.</p>
        ) : (
          historialReglasMora.map((reg, idx) => (
            <div
              key={`regla-${reg.idRegla ?? reg.idReglaMora ?? idx}-${idx}`}
              className={`p-2 rounded-xl border text-[11px] flex justify-between items-center ${
                reg.activa
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                  : 'bg-[#dfd9ce]/60 dark:bg-slate-800/60 border-[#cec8bc] dark:border-slate-700 text-[#5c5750] dark:text-slate-400'
              }`}
            >
              <div>
                <span className="font-bold font-mono text-xs">{reg.tasaInteres}%</span>
                <span className="text-[10px] block text-[#7d776f]">
                  {fechaHoraBolivia(reg.fechaCreacion)}{' '}
                  {reg.usuarioCreacion?.nombreUsuario ? `• ${reg.usuarioCreacion.nombreUsuario}` : ''}
                </span>
              </div>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  reg.activa
                    ? 'bg-emerald-200 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-200'
                    : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                {reg.activa ? 'Activa' : 'Histórica'}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
