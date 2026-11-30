// frontend/components/expensas/EstadoCuentaMovimientos.tsx
// Tabla de línea de tiempo y movimientos financieros del Estado de Cuenta
'use client'

import React from 'react'
import { FileText } from 'lucide-react'
import { fechaSolo } from '@/lib/fecha'

interface EstadoCuentaMovimientosProps {
  movimientos: any[]
  sinMovimientos: boolean
  onCorregir: (mov: any) => void
  onAnular: (mov: any) => void
}

export default function EstadoCuentaMovimientos({
  movimientos,
  sinMovimientos,
  onCorregir,
  onAnular
}: EstadoCuentaMovimientosProps) {
  return (
    <div className="rounded-2xl bg-white/80 dark:bg-slate-950/80 border border-[#cec8bc] dark:border-slate-800 overflow-hidden shadow-xs">
      <div className="p-3 border-b border-[#cec8bc] dark:border-slate-800 bg-[#dfd9ce]/40 dark:bg-slate-950/40 flex justify-between items-center text-xs">
        <span className="font-extrabold text-[#262422] dark:text-white">
          Línea de Tiempo y Movimientos Financieros
        </span>
        <span className="text-[11px] text-[#7d776f]">Registro Consolidado</span>
      </div>

      {sinMovimientos || !movimientos || movimientos.length === 0 ? (
        <div className="p-8 text-center space-y-2">
          <FileText className="w-8 h-8 text-[#7d776f] mx-auto opacity-50" />
          <p className="text-xs font-bold text-[#262422] dark:text-slate-300">
            Sin movimientos registrados
          </p>
          <p className="text-[11px] text-[#7d776f] dark:text-slate-400 max-w-sm mx-auto">
            No se encontraron obligaciones ni pagos para los filtros de búsqueda seleccionados.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#cec8bc] dark:border-slate-800 bg-[#dfd9ce]/60 dark:bg-slate-950/60 text-[#7d776f] uppercase text-[10px] font-bold">
                <th className="py-2.5 px-3">Fecha / Período</th>
                <th className="py-2.5 px-3">Tipo</th>
                <th className="py-2.5 px-3">Concepto &amp; Detalle</th>
                <th className="py-2.5 px-3 text-right font-mono">Debe (Bs)</th>
                <th className="py-2.5 px-3 text-right font-mono">Haber (Bs)</th>
                <th className="py-2.5 px-3 text-right font-mono">Saldo</th>
                <th className="py-2.5 px-3 text-center">Estado</th>
                <th className="py-2.5 px-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#cec8bc] dark:divide-slate-800">
              {movimientos.map((mov: any, idx: number) => {
                const esObligacion = mov.tipo === 'OBLIGACION'
                const esPago = mov.tipo === 'PAGO'
                const esAnticipo = mov.tipo === 'ANTICIPO'
                return (
                  <tr key={`mov-${mov.id ?? idx}-${idx}`} className="hover:bg-[#dfd9ce]/30 dark:hover:bg-slate-800/30">
                    <td className="py-2.5 px-3 font-bold font-mono text-[#262422] dark:text-white whitespace-nowrap">
                      {fechaSolo(mov.fecha || mov.periodo)}
                    </td>
                    <td className="py-2.5 px-3">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-extrabold ${
                          esObligacion
                            ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-400'
                            : esAnticipo
                              ? 'bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300'
                              : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-400'
                        }`}
                      >
                        {mov.tipo || (mov.concepto?.includes('Pago') ? 'PAGO' : 'OBLIGACION')}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-[#5c5750] dark:text-slate-300">
                      <div className="font-semibold">{mov.concepto}</div>
                      {mov.pagador && (
                        <div className="text-[10px] text-[#7d776f]">Pagado por: {mov.pagador}</div>
                      )}
                      {mov.vencimiento && (
                        <div className="text-[10px] text-[#7d776f]">Vence: {mov.vencimiento}</div>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-right font-bold font-mono text-[#262422] dark:text-white">
                      {Number(mov.debe || (esObligacion ? mov.monto : 0)) > 0
                        ? `Bs. ${Number(mov.debe || mov.monto).toFixed(2)}`
                        : '—'}
                    </td>
                    <td className="py-2.5 px-3 text-right font-bold font-mono text-emerald-700 dark:text-emerald-400">
                      {Number(mov.haber || (esPago || esAnticipo ? mov.monto : 0)) > 0
                        ? `Bs. ${Number(mov.haber || mov.monto).toFixed(2)}`
                        : '—'}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-[#7d776f] dark:text-slate-400">
                      {mov.saldoPendiente !== undefined
                        ? `Bs. ${Number(mov.saldoPendiente).toFixed(2)}`
                        : mov.saldo !== undefined
                          ? `Bs. ${Number(mov.saldo).toFixed(2)}`
                          : '—'}
                    </td>
                    <td className="py-2.5 px-3 text-center whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                          mov.estado === 'Pagado'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-400'
                            : mov.estado === 'Pendiente'
                              ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-400'
                              : mov.estado === 'Moroso'
                                ? 'bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-400'
                                : mov.anulado
                                  ? 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-400'
                                  : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-400'
                        }`}
                      >
                        {mov.anulado ? 'Anulado' : mov.estado || 'Efectuado'}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right whitespace-nowrap">
                      {(esPago || esAnticipo) && !mov.anulado ? (
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => onCorregir(mov)}
                            className="px-2 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-[10px] font-bold shadow-xs transition-colors cursor-pointer"
                            title="Corregir pago"
                          >
                            Corregir
                          </button>
                          <button
                            type="button"
                            onClick={() => onAnular(mov)}
                            className="px-2 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-[10px] font-bold shadow-xs transition-colors cursor-pointer"
                            title="Anular pago"
                          >
                            Anular
                          </button>
                        </div>
                      ) : (
                        <span className="text-[#7d776f] text-[10px]">—</span>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
