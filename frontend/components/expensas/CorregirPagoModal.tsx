// frontend/components/expensas/CorregirPagoModal.tsx
// Modal de corrección de pago de expensa (desde el Estado de Cuenta)
'use client'

import React from 'react'
import { X, AlertCircle, CreditCard } from 'lucide-react'
import { PersonaOpcion } from './types'

interface CorregirPagoModalProps {
  pagoACorregir: any | null
  onClose: () => void
  corregirMontoInput: number
  setCorregirMontoInput: (v: number) => void
  corregirIdPersonaInput: number | ''
  setCorregirIdPersonaInput: (v: number | '') => void
  personasList: PersonaOpcion[]
  corregirMetodoInput: string
  setCorregirMetodoInput: (v: string) => void
  corregirMotivoInput: string
  setCorregirMotivoInput: (v: string) => void
  isSubmittingCorregir: boolean
  corregirError: string | null
  handleCorregirPagoSubmit: (e: React.FormEvent) => void
}

export default function CorregirPagoModal({
  pagoACorregir,
  onClose,
  corregirMontoInput,
  setCorregirMontoInput,
  corregirIdPersonaInput,
  setCorregirIdPersonaInput,
  personasList,
  corregirMetodoInput,
  setCorregirMetodoInput,
  corregirMotivoInput,
  setCorregirMotivoInput,
  isSubmittingCorregir,
  corregirError,
  handleCorregirPagoSubmit
}: CorregirPagoModalProps) {
  if (!pagoACorregir) return null

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
      <div className="w-full max-w-md bg-[#ede9e1] dark:bg-slate-900 rounded-3xl border border-[#cec8bc] dark:border-slate-800 p-6 space-y-4 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        <div className="flex justify-between items-center border-b border-[#cec8bc] dark:border-slate-800 pb-3">
          <div>
            <h3 className="font-extrabold text-base text-amber-700 dark:text-amber-400 flex items-center gap-2">
              <CreditCard className="w-5 h-5 shrink-0" />
              Corregir Pago de Expensa
            </h3>
            <p className="text-xs text-[#7d776f]">
              Pago #{pagoACorregir.idReferencia || pagoACorregir.idPago || pagoACorregir.id}
            </p>
          </div>
          <button onClick={onClose}>
            <X className="w-5 h-5 text-[#7d776f] hover:text-[#262422]" />
          </button>
        </div>

        {corregirError && (
          <div className="p-3 bg-rose-100 dark:bg-rose-950/70 border border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200 rounded-xl flex items-center gap-2 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400" />
            <span>{corregirError}</span>
          </div>
        )}

        <form onSubmit={handleCorregirPagoSubmit} className="space-y-3.5 text-xs">
          <div className="p-3 bg-amber-50/60 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/40 rounded-2xl text-[11px] text-amber-900 dark:text-amber-300">
            ℹ️ Esta acción anula el pago anterior y registra uno nuevo corregido con trazabilidad
            completa.
          </div>

          <div>
            <label className="block font-bold mb-1">Monto Pagado (Bs.) *</label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              required
              value={corregirMontoInput}
              onChange={(e) => setCorregirMontoInput(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl bg-[#dfd9ce] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 font-mono font-bold text-sm text-emerald-700 dark:text-emerald-400"
            />
          </div>

          <div>
            <label className="block font-bold mb-1">Persona Pagadora *</label>
            <select
              required
              value={corregirIdPersonaInput}
              onChange={(e) => setCorregirIdPersonaInput(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl bg-[#dfd9ce] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 text-xs"
            >
              <option value="" disabled>
                Seleccione persona pagadora...
              </option>
              {personasList.map((p, idx) => (
                <option key={`persona-pagador-${p.idPersona}-${idx}`} value={p.idPersona}>
                  {p.nombres} {p.apellidos} {p.ciNit ? `(CI: ${p.ciNit})` : ''}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-bold mb-1">Forma de Pago *</label>
            <select
              value={corregirMetodoInput}
              onChange={(e) => setCorregirMetodoInput(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#dfd9ce] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 text-xs"
            >
              <option value="Transferencia">Transferencia Bancaria</option>
              <option value="QR">Pago QR</option>
              <option value="Efectivo">Efectivo en Caja</option>
              <option value="Cheque">Cheque</option>
            </select>
          </div>

          <div>
            <label className="block font-bold mb-1">Motivo de Corrección *</label>
            <textarea
              required
              rows={2}
              value={corregirMotivoInput}
              onChange={(e) => setCorregirMotivoInput(e.target.value)}
              placeholder="Indique la justificación de la corrección..."
              className="w-full px-3 py-2 rounded-xl bg-[#dfd9ce] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 text-xs resize-none"
            />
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
              disabled={
                isSubmittingCorregir ||
                !corregirMotivoInput.trim() ||
                !corregirIdPersonaInput ||
                Number(corregirMontoInput) <= 0
              }
              className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-md cursor-pointer disabled:opacity-50"
            >
              {isSubmittingCorregir ? 'Guardando...' : 'Guardar Corrección'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
