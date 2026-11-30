// frontend/components/expensas/AnularPagoModal.tsx
// Modal de anulación de pago de expensa (desde el Estado de Cuenta)
'use client'

import React from 'react'
import { X, AlertCircle } from 'lucide-react'

interface AnularPagoModalProps {
  pagoAAnular: any | null
  onClose: () => void
  motivoAnulacionInput: string
  setMotivoAnulacionInput: (v: string) => void
  isSubmittingAnulacion: boolean
  anulacionError: string | null
  handleAnularPagoSubmit: (e: React.FormEvent) => void
}

export default function AnularPagoModal({
  pagoAAnular,
  onClose,
  motivoAnulacionInput,
  setMotivoAnulacionInput,
  isSubmittingAnulacion,
  anulacionError,
  handleAnularPagoSubmit
}: AnularPagoModalProps) {
  if (!pagoAAnular) return null

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
      <div className="w-full max-w-md bg-[#ede9e1] dark:bg-slate-900 rounded-3xl border border-[#cec8bc] dark:border-slate-800 p-6 space-y-4 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        <div className="flex justify-between items-center border-b border-[#cec8bc] dark:border-slate-800 pb-3">
          <div>
            <h3 className="font-extrabold text-base text-rose-700 dark:text-rose-400 flex items-center gap-2">
              <AlertCircle className="w-5 h-5 shrink-0" />
              Anular Pago de Expensa
            </h3>
            <p className="text-xs text-[#7d776f]">
              Pago #{pagoAAnular.idReferencia || pagoAAnular.idPago || pagoAAnular.id} • Monto: Bs.{' '}
              {Number(pagoAAnular.monto || pagoAAnular.montoPagado || 0).toFixed(2)}
            </p>
          </div>
          <button onClick={onClose}>
            <X className="w-5 h-5 text-[#7d776f] hover:text-[#262422]" />
          </button>
        </div>

        {anulacionError && (
          <div className="p-3 bg-rose-100 dark:bg-rose-950/70 border border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200 rounded-xl flex items-center gap-2 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400" />
            <span>{anulacionError}</span>
          </div>
        )}

        <form onSubmit={handleAnularPagoSubmit} className="space-y-4 text-xs">
          <div className="p-3 bg-rose-50/60 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/40 rounded-2xl text-[11px] text-rose-900 dark:text-rose-300">
            ⚠️ Al anular el pago, el saldo de la expensa correspondiente será recalculado
            automáticamente y quedará registrado en la auditoría del sistema.
          </div>

          <div>
            <label className="block font-bold text-[#262422] dark:text-white mb-1">
              Motivo de la Anulación *
            </label>
            <textarea
              required
              rows={3}
              value={motivoAnulacionInput}
              onChange={(e) => setMotivoAnulacionInput(e.target.value)}
              placeholder="Explique detalladamente el motivo de la anulación (ej. Error en número de comprobante, pago duplicado, etc.)..."
              className="w-full px-3 py-2 rounded-xl bg-[#dfd9ce] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 text-[#262422] dark:text-white text-xs resize-none"
            />
            <div className="flex justify-between items-center text-[11px] mt-1 text-[#7d776f]">
              {motivoAnulacionInput.trim().length < 5 ? (
                <span className="text-amber-600 dark:text-amber-400 font-medium">
                  Mínimo 5 caracteres
                </span>
              ) : (
                <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                  Requisito cumplido
                </span>
              )}
              <span>{motivoAnulacionInput.trim().length} / 5</span>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-[#cec8bc] dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold text-[#7d776f] hover:bg-[#ded8cc] dark:hover:bg-slate-800"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmittingAnulacion || motivoAnulacionInput.trim().length < 5}
              className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-md cursor-pointer disabled:opacity-50"
            >
              {isSubmittingAnulacion ? 'Anulando...' : 'Confirmar Anulación'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
