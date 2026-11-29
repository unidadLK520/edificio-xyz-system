// frontend/app/(admin)/expensas/components/PagarExpensaModal.tsx
'use client'

import React from 'react'
import { X, AlertCircle } from 'lucide-react'
import { ExpensaItem } from '../types'

interface PagarExpensaModalProps {
  isOpen: boolean
  onClose: () => void
  expensa: ExpensaItem | null
  modalError: string | null
  montoPagoInput: number
  setMontoPagoInput: (val: number) => void
  idPersonaPagadorInput: number | ''
  setIdPersonaPagadorInput: (val: number | '') => void
  metodoPagoInput: string
  setMetodoPagoInput: (val: string) => void
  comprobanteUrlInput: string
  setComprobanteUrlInput: (val: string) => void
  isSubmittingPago: boolean
  personasList: Array<{ idPersona: number; nombres: string; apellidos: string; ciNit?: string }>
  onSubmit: (e: React.FormEvent) => void
}

export const PagarExpensaModal: React.FC<PagarExpensaModalProps> = React.memo(({
  isOpen,
  onClose,
  expensa,
  modalError,
  montoPagoInput,
  setMontoPagoInput,
  idPersonaPagadorInput,
  setIdPersonaPagadorInput,
  metodoPagoInput,
  setMetodoPagoInput,
  comprobanteUrlInput,
  setComprobanteUrlInput,
  isSubmittingPago,
  personasList,
  onSubmit,
}) => {
  if (!isOpen || !expensa) return null

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
      <div className="w-full max-w-md bg-[#ede9e1] dark:bg-slate-900 rounded-2xl border border-[#cec8bc] dark:border-slate-800 p-6 space-y-4">
        <div className="flex justify-between items-center border-b border-[#cec8bc] dark:border-slate-800 pb-3">
          <div>
            <h3 className="font-extrabold text-base text-[#262422] dark:text-white">
              Registrar Cobro de Expensa
            </h3>
            <p className="text-xs text-[#7d776f]">
              Dpto. {expensa.departamento?.numero} • Propietario:{' '}
              {expensa.propietarioNombre}
            </p>
          </div>
          <button onClick={onClose} className="p-1">
            <X className="w-5 h-5 text-[#7d776f]" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="space-y-3.5 text-xs">
          {modalError && (
            <div className="p-3 bg-rose-100 dark:bg-rose-950/70 border border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200 rounded-xl flex items-center gap-2 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400" />
              <span>{modalError}</span>
            </div>
          )}

          <div>
            <label className="block font-bold mb-1">
              Monto de la Expensa a Cancelar (Bs.) *
            </label>
            <input
              type="number"
              step="0.01"
              required
              value={montoPagoInput}
              onChange={(e) => setMontoPagoInput(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl bg-[#dfd9ce] dark:bg-slate-800 border font-mono font-bold text-sm text-emerald-700"
            />
          </div>

          <div>
            <label className="block font-bold mb-1">Persona que Realiza el Pago *</label>
            <select
              required
              value={idPersonaPagadorInput}
              onChange={(e) => setIdPersonaPagadorInput(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl bg-[#dfd9ce] dark:bg-slate-800 border text-xs"
            >
              <option value="" disabled>
                Seleccione una persona...
              </option>
              {personasList.map((p, idx) => (
                <option key={`persona-pagador-${p.idPersona}-${idx}`} value={p.idPersona}>
                  {p.nombres} {p.apellidos} {p.ciNit ? `(CI: ${p.ciNit})` : ''}
                </option>
              ))}
            </select>
            <p className="text-[10px] text-[#7d776f] mt-1">
              Persona registrada en el sistema. Por defecto se selecciona el propietario del
              departamento.
            </p>
          </div>

          <div>
            <label className="block font-bold mb-1">Forma de Pago *</label>
            <select
              value={metodoPagoInput}
              onChange={(e) => setMetodoPagoInput(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#dfd9ce] dark:bg-slate-800 border text-xs"
            >
              <option value="Transferencia">Transferencia Bancaria</option>
              <option value="QR">Pago QR</option>
              <option value="Efectivo">Efectivo en Caja</option>
              <option value="Cheque">Cheque</option>
            </select>
          </div>

          <div>
            <label className="block font-bold mb-1">Nro. de Comprobante / Referencia</label>
            <input
              type="text"
              placeholder="Ej. REC-2026-10-305 o Nro Operación 908123"
              value={comprobanteUrlInput}
              onChange={(e) => setComprobanteUrlInput(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#dfd9ce] dark:bg-slate-800 border font-mono"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold text-[#7d776f]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmittingPago}
              className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold"
            >
              {isSubmittingPago ? 'Procesando...' : 'Confirmar Cobro'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
})

PagarExpensaModal.displayName = 'PagarExpensaModal'
