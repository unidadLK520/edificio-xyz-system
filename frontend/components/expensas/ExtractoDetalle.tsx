// frontend/components/expensas/ExtractoDetalle.tsx
// Detalle de liquidación de la expensa o resumen general del período (extracto)
'use client'

import React from 'react'
import { fechaSolo } from '@/lib/fecha'
import { ExpensaItem } from './types'

interface ExtractoDetalleProps {
  selectedExtracto: ExpensaItem | null
  gastosTotalesEdificioPeriodo: number
}

export default function ExtractoDetalle({
  selectedExtracto,
  gastosTotalesEdificioPeriodo
}: ExtractoDetalleProps) {
  if (!selectedExtracto) {
    return (
      <div className="p-4 rounded-xl border border-slate-300 bg-white space-y-3 text-black">
        <div className="flex justify-between items-center border-b border-slate-200 pb-2">
          <span className="font-extrabold text-xs uppercase text-black">
            Resumen General de Emisión del Período
          </span>
        </div>
        <div className="divide-y divide-slate-200 text-xs text-black">
          <div className="flex justify-between py-2">
            <span>Total Facturado en Expensas</span>
            <span className="font-mono font-bold text-black">
              Bs {gastosTotalesEdificioPeriodo.toLocaleString('es-BO', { minimumFractionDigits: 2 })}
            </span>
          </div>
        </div>
      </div>
    )
  }

  const capitalLiquidado = Number(selectedExtracto.monto || 0)
  const saldoTotal = Number(selectedExtracto.saldoPendiente || 0)
  const moraCalculada = Number(
    selectedExtracto.moraCalculada ?? (saldoTotal > capitalLiquidado ? saldoTotal - capitalLiquidado : 0)
  )
  const mesesMora = Number(selectedExtracto.mesesMora ?? (moraCalculada > 0 ? 1 : 0))
  const esPagada = selectedExtracto.estado === 'Pagado' || saldoTotal <= 0
  const estadoReal = esPagada ? 'Pagada' : selectedExtracto.estado
  const totalAPagar = saldoTotal > 0 ? saldoTotal : capitalLiquidado + moraCalculada

  return (
    <div className="p-4 rounded-xl border border-slate-300 bg-white space-y-3 text-black">
      <div className="flex justify-between items-center border-b border-slate-200 pb-2">
        <span className="font-extrabold text-xs uppercase text-black">
          Detalle de Liquidación de la Expensa
        </span>
        <div>
          {esPagada ? (
            <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-black border border-slate-400">
              Pagada
            </span>
          ) : (
            <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-black border border-slate-400">
              {estadoReal} — Pendiente de pago: Bs{' '}
              {totalAPagar.toLocaleString('es-BO', { minimumFractionDigits: 2 })}
            </span>
          )}
        </div>
      </div>

      <div className="divide-y divide-slate-200 text-xs text-black">
        {Number(selectedExtracto.montoBase || 0) > 0 && (
          <div className="flex justify-between py-2">
            <span>Cuota Base de Mantenimiento Común</span>
            <span className="font-mono font-bold text-black">
              Bs {Number(selectedExtracto.montoBase).toLocaleString('es-BO', { minimumFractionDigits: 2 })}
            </span>
          </div>
        )}
        {Number(selectedExtracto.montoAgua || 0) > 0 && (
          <div className="flex justify-between py-2">
            <span>Consumo de Agua Potable</span>
            <span className="font-mono font-bold text-black">
              Bs {Number(selectedExtracto.montoAgua).toLocaleString('es-BO', { minimumFractionDigits: 2 })}
            </span>
          </div>
        )}
        {Number(selectedExtracto.montoExtra || selectedExtracto.montoExtras || 0) > 0 && (
          <div className="flex justify-between py-2">
            <span>
              Cargos Extras
              {selectedExtracto.extraConcepto ? ` (${selectedExtracto.extraConcepto})` : ''}
            </span>
            <span className="font-mono font-bold text-black">
              Bs{' '}
              {Number(selectedExtracto.montoExtra || selectedExtracto.montoExtras).toLocaleString(
                'es-BO',
                { minimumFractionDigits: 2 }
              )}
            </span>
          </div>
        )}
        {capitalLiquidado > 0 && (
          <div className="flex justify-between py-2 font-bold text-xs text-black border-t border-slate-300">
            <span>Total Liquidado Período</span>
            <span className="font-mono font-bold text-black">
              Bs {capitalLiquidado.toLocaleString('es-BO', { minimumFractionDigits: 2 })}
            </span>
          </div>
        )}
        {!esPagada && (
          <>
            {moraCalculada > 0 && (
              <div className="flex justify-between py-2 text-black">
                <span>
                  Recargo por Mora
                  {mesesMora > 0
                    ? ` (${mesesMora} ${mesesMora === 1 ? 'mes' : 'meses'} de atraso)`
                    : ''}
                </span>
                <span className="font-mono font-bold text-black">
                  +Bs {moraCalculada.toLocaleString('es-BO', { minimumFractionDigits: 2 })}
                </span>
              </div>
            )}
            {selectedExtracto.fechaVencimiento && (
              <div className="flex justify-between py-2 text-slate-700">
                <span>Fecha de Vencimiento</span>
                <span className="font-mono font-bold text-black">
                  {fechaSolo(selectedExtracto.fechaVencimiento)}
                </span>
              </div>
            )}
            <div className="flex justify-between py-2 font-bold text-sm text-black border-t-2 border-slate-800">
              <span>Total a Pagar</span>
              <span className="font-mono font-bold text-black">
                Bs {totalAPagar.toLocaleString('es-BO', { minimumFractionDigits: 2 })}
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
