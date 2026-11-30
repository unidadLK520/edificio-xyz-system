// frontend/app/(admin)/expensas/components/ReciboImprimibleModal.tsx
'use client'

import React from 'react'
import { ShieldCheck, X, Printer } from 'lucide-react'
import { ExpensaItem } from '../types'
import { fechaSolo } from '@/lib/fecha'

interface ReciboImprimibleModalProps {
  selectedReceipt: ExpensaItem | null
  onClose: () => void
}

export const ReciboImprimibleModal: React.FC<ReciboImprimibleModalProps> = React.memo(({
  selectedReceipt,
  onClose,
}) => {
  if (!selectedReceipt) return null

  const pagoObj =
    selectedReceipt.pago ||
    (Array.isArray(selectedReceipt.pagos) && selectedReceipt.pagos.length > 0
      ? selectedReceipt.pagos[0]
      : null)

  const capitalPagado = Number(
    selectedReceipt.montoPagado ??
    pagoObj?.montoPagado ??
    (selectedReceipt.estado === 'Pagado' ? selectedReceipt.monto : 0)
  )
  const moraCobrada = Number(
    selectedReceipt.interesPagado ??
    pagoObj?.interesPagado ??
    0
  )
  const totalPagado = Math.round((capitalPagado + moraCobrada) * 100) / 100

  if (totalPagado <= 0 && !selectedReceipt.idExpensa && !selectedReceipt.idDepartamento) {
    return null
  }

  const deptoNum =
    selectedReceipt.departamento?.numero ||
    (selectedReceipt.idDepartamento ? String(selectedReceipt.idDepartamento) : '')
  const propNombre = selectedReceipt.propietarioNombre || ''
  const periodoStr = selectedReceipt.periodo || ''
  const montoBase = Number(selectedReceipt.montoBase ?? 0)
  const montoAgua = Number(selectedReceipt.montoAgua ?? 0)
  const montoExtras = Number(selectedReceipt.montoExtras ?? selectedReceipt.montoExtra ?? 0)
  const metodoPago = selectedReceipt.metodoPago || pagoObj?.metodoPago || null
  const referenciaQr = selectedReceipt.referenciaQr || pagoObj?.referenciaQr || null
  const fechaPagoVal = selectedReceipt.fechaPago || pagoObj?.fechaPago || null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="bg-white dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 w-full max-w-lg rounded-2xl shadow-2xl p-6 space-y-4 animate-in fade-in zoom-in-95 duration-200 text-[#262422] dark:text-slate-100">
        <div className="flex items-center justify-between border-b pb-3 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
            <h3 className="font-black text-base uppercase tracking-tight">
              Recibo Oficial de Caja — Expensas
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-4 bg-slate-50 dark:bg-slate-950/60 space-y-3">
          <div className="flex justify-between items-start text-xs">
            <div>
              <div className="font-black text-sm text-emerald-800 dark:text-emerald-400">
                CONDOMINIO EDIFICIO XYZ
              </div>
            </div>
            <div className="text-right">
              <div className="font-mono font-bold text-slate-900 dark:text-white">
                REC-EXP-{deptoNum || '—'}
              </div>
              {periodoStr && (
                <div className="text-[11px] text-slate-500 font-mono">
                  Período: {periodoStr}
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs border-t pt-2 dark:border-slate-800">
            {propNombre && (
              <div>
                <span className="text-slate-500 block text-[10px] uppercase font-bold">
                  Propietario:
                </span>
                <span className="font-bold">{propNombre}</span>
              </div>
            )}
            {deptoNum && (
              <div>
                <span className="text-slate-500 block text-[10px] uppercase font-bold">
                  Unidad:
                </span>
                <span className="font-bold">
                  Dpto {deptoNum} (
                  {selectedReceipt.departamento?.tipologia || '80 m²'})
                </span>
              </div>
            )}
            <div>
              <span className="text-slate-500 block text-[10px] uppercase font-bold">
                Pagado Por:
              </span>
              <span className="font-bold text-emerald-700 dark:text-emerald-400">
                {selectedReceipt.pagadoPor ||
                  selectedReceipt.inquilinoNombre ||
                  propNombre ||
                  '—'}
              </span>
            </div>
            <div>
              <span className="text-slate-500 block text-[10px] uppercase font-bold">
                Concepto:
              </span>
              <span>Expensa Común de Áreas Comunes</span>
            </div>
          </div>
        </div>

        {/* Detalle REAL de la Expensa y del Pago */}
        <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-3 bg-slate-50 dark:bg-slate-950/60 space-y-1.5 text-xs">
          <div className="flex justify-between items-center text-[10px] font-bold text-slate-500 uppercase pb-1 border-b dark:border-slate-800">
            <span>Detalle de Liquidación y Pago</span>
            {pagoObj?.idPago && (
              <span className="font-mono">Pago N.º {pagoObj.idPago}</span>
            )}
          </div>

          {periodoStr && (
            <div className="flex justify-between text-[11px]">
              <span className="text-slate-600 dark:text-slate-300">• Período:</span>
              <span className="font-mono font-medium">{periodoStr}</span>
            </div>
          )}

          {deptoNum && (
            <div className="flex justify-between text-[11px]">
              <span className="text-slate-600 dark:text-slate-300">• Departamento:</span>
              <span className="font-mono font-medium">Dpto {deptoNum}</span>
            </div>
          )}

          {propNombre && (
            <div className="flex justify-between text-[11px]">
              <span className="text-slate-600 dark:text-slate-300">• Propietario:</span>
              <span className="font-medium">{propNombre}</span>
            </div>
          )}

          {montoBase > 0 && (
            <div className="flex justify-between text-[11px]">
              <span className="text-slate-600 dark:text-slate-300">• Concepto base:</span>
              <span className="font-mono">Bs. {montoBase.toFixed(2)}</span>
            </div>
          )}

          {montoAgua > 0 && (
            <div className="flex justify-between text-[11px]">
              <span className="text-slate-600 dark:text-slate-300">• Agua:</span>
              <span className="font-mono">Bs. {montoAgua.toFixed(2)}</span>
            </div>
          )}

          {montoExtras > 0 && (
            <div className="flex justify-between text-[11px]">
              <span className="text-slate-600 dark:text-slate-300">
                • Extras{selectedReceipt.extraConcepto ? ` (${selectedReceipt.extraConcepto})` : ''}:
              </span>
              <span className="font-mono">Bs. {montoExtras.toFixed(2)}</span>
            </div>
          )}

          {moraCobrada > 0 && (
            <div className="flex justify-between text-[11px]">
              <span className="text-rose-600 dark:text-rose-400 font-semibold">• Mora cobrada:</span>
              <span className="font-mono text-rose-600 dark:text-rose-400 font-bold">
                +Bs. {moraCobrada.toFixed(2)}
              </span>
            </div>
          )}

          {capitalPagado > 0 && (
            <div className="flex justify-between text-[11px]">
              <span className="text-slate-600 dark:text-slate-300">• Capital pagado:</span>
              <span className="font-mono">Bs. {capitalPagado.toFixed(2)}</span>
            </div>
          )}

          {metodoPago && (
            <div className="flex justify-between text-[11px]">
              <span className="text-slate-600 dark:text-slate-300">• Método de pago:</span>
              <span className="font-semibold">{metodoPago}</span>
            </div>
          )}

          {referenciaQr && (
            <div className="flex justify-between text-[11px]">
              <span className="text-slate-600 dark:text-slate-300">• N.º de comprobante:</span>
              <span className="font-mono">{referenciaQr}</span>
            </div>
          )}

          {fechaPagoVal && (
            <div className="flex justify-between text-[11px]">
              <span className="text-slate-600 dark:text-slate-300">• Fecha de pago:</span>
              <span className="font-mono">{fechaSolo(fechaPagoVal)}</span>
            </div>
          )}
        </div>

        <div className="space-y-1.5 text-xs">
          <div className="flex justify-between py-2 text-sm font-black text-emerald-800 dark:text-emerald-400 border-t-2 border-slate-900 dark:border-slate-100">
            <span>TOTAL PAGADO</span>
            <span className="font-mono">Bs. {totalPagado.toFixed(2)}</span>
          </div>
        </div>

        <div className="text-[10px] text-[#7d776f] bg-amber-50 dark:bg-amber-950/20 p-2.5 rounded-xl border border-amber-200">
          ℹ️ Nota administrativa: La administración no administra ni percibe alquileres
          (relación privada entre inquilino y propietario) ni consumos de medidores individuales
          (ELFEC/Agua).
        </div>

        <div className="flex justify-end gap-2 border-t pt-3 dark:border-slate-800">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            Cerrar
          </button>
          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white shadow-md cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            Imprimir Recibo
          </button>
        </div>
      </div>
    </div>
  )
})

ReciboImprimibleModal.displayName = 'ReciboImprimibleModal'
