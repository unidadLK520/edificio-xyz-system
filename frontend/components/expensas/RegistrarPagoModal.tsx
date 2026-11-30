// frontend/components/expensas/RegistrarPagoModal.tsx
// Modal de registro de cobro/pago de expensa
'use client'

import React from 'react'
import { X, AlertCircle } from 'lucide-react'
import { ExpensaItem, PersonaOpcion } from './types'

interface RegistrarPagoModalProps {
  isOpen: boolean
  onClose: () => void
  expensaAPagar: ExpensaItem | null
  modalError: string | null
  montoPagoInput: number
  setMontoPagoInput: (v: number) => void
  idPersonaPagadorInput: number | ''
  setIdPersonaPagadorInput: (v: number | '') => void
  personasList: PersonaOpcion[]
  metodoPagoInput: string
  setMetodoPagoInput: (v: string) => void
  comprobanteUrlInput: string
  setComprobanteUrlInput: (v: string) => void
  isSubmittingPago: boolean
  handleRegistrarPagoSubmit: (e: React.FormEvent) => void
}

export default function RegistrarPagoModal({
  isOpen,
  onClose,
  expensaAPagar,
  modalError,
  montoPagoInput,
  setMontoPagoInput,
  idPersonaPagadorInput,
  setIdPersonaPagadorInput,
  personasList,
  metodoPagoInput,
  setMetodoPagoInput,
  comprobanteUrlInput,
  setComprobanteUrlInput,
  isSubmittingPago,
  handleRegistrarPagoSubmit
}: RegistrarPagoModalProps) {
  if (!isOpen || !expensaAPagar) return null

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
      <div className="w-full max-w-md bg-[#ede9e1] dark:bg-slate-900 rounded-2xl border border-[#cec8bc] dark:border-slate-800 p-6 space-y-4">
        <div className="flex justify-between items-center border-b border-[#cec8bc] dark:border-slate-800 pb-3">
          <div>
            <h3 className="font-extrabold text-base text-[#262422] dark:text-white">
              Registrar Cobro de Expensa
            </h3>
            <p className="text-xs text-[#7d776f]">
              Dpto. {expensaAPagar.departamento?.numero} • Propietario:{' '}
              {expensaAPagar.propietarioNombre}
            </p>
          </div>
          <button onClick={onClose}>
            <X className="w-5 h-5 text-[#7d776f]" />
          </button>
        </div>

        <form onSubmit={handleRegistrarPagoSubmit} className="space-y-3.5 text-xs">
          {modalError && (
            <div className="p-3 bg-rose-100 dark:bg-rose-950/70 border border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200 rounded-xl flex items-center gap-2 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400" />
              <span>{modalError}</span>
            </div>
          )}

          <div>
            <label className="block font-bold mb-1">Monto de la Expensa a Cancelar (Bs.) *</label>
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
}
