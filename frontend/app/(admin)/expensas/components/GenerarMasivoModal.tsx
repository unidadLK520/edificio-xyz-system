// frontend/app/(admin)/expensas/components/GenerarMasivoModal.tsx
'use client'

import React from 'react'
import { X, Building2, AlertCircle, AlertTriangle, CheckCircle2 } from 'lucide-react'

interface GenerarMasivoModalProps {
  isOpen: boolean
  onClose: () => void
  onOpenEmitirIndividual: () => void
  nuevoPeriodo: string
  setNuevoPeriodo: (p: string) => void
  nuevaFechaVencimiento: string
  setNuevaFechaVencimiento: (f: string) => void
  isSubmittingEmision: boolean
  emisionError: string | null
  resultadoEmision: {
    generadasCount: number
    excepcionesCount: number
    advertenciasCount: number
    excepciones: Array<{ idDepartamento?: number; numero?: string; motivo: string }>
    advertencias: Array<{ idDepartamento?: number; numero?: string; advertencia: string }>
    message?: string
  } | null
  onSubmit: (e: React.FormEvent) => void
}

export const GenerarMasivoModal: React.FC<GenerarMasivoModalProps> = React.memo(({
  isOpen,
  onClose,
  onOpenEmitirIndividual,
  nuevoPeriodo,
  setNuevoPeriodo,
  nuevaFechaVencimiento,
  setNuevaFechaVencimiento,
  isSubmittingEmision,
  emisionError,
  resultadoEmision,
  onSubmit,
}) => {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg max-h-[90vh] flex flex-col bg-[#ede9e1] dark:bg-slate-900 rounded-3xl border border-[#cec8bc] dark:border-slate-800 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex justify-between items-center border-b border-[#cec8bc] dark:border-slate-800 px-6 py-4 shrink-0 bg-[#ede9e1] dark:bg-slate-900 z-10">
          <div>
            <h3 className="font-extrabold text-lg text-[#262422] dark:text-white">
              Generación Masiva de Expensas
            </h3>
            <p className="text-xs text-[#7d776f]">
              Emisión mensual por tipo de departamento y consumo de agua.
            </p>
          </div>
          <button
            type="button"
            aria-label="Cerrar modal"
            onClick={onClose}
            className="p-1.5 rounded-xl text-[#7d776f] hover:text-[#262422] dark:hover:text-white hover:bg-[#dfd9ce] dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="flex flex-col flex-1 overflow-hidden text-xs">
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            <div className="flex items-center justify-between p-3 bg-blue-100/70 dark:bg-blue-950/60 border border-blue-300 dark:border-blue-800 rounded-2xl text-blue-950 dark:text-blue-200">
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0" />
                <span className="text-xs font-semibold">
                  ¿Deseas emitir expensa solo para un departamento específico?
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose()
                  onOpenEmitirIndividual()
                }}
                className="px-3 py-1.5 text-xs font-bold bg-blue-700 hover:bg-blue-800 text-white rounded-xl shadow-xs transition-colors cursor-pointer shrink-0"
              >
                Emitir Individual
              </button>
            </div>

            {emisionError && (
              <div className="p-3 bg-rose-100 dark:bg-rose-950/70 border border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200 rounded-xl flex items-center gap-2 text-xs">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400" />
                <span>{emisionError}</span>
              </div>
            )}

            <div>
              <label className="block font-bold text-[#262422] dark:text-white mb-1">
                Paso 1: Seleccionar Período a Emitir *
              </label>
              <input
                type="date"
                required
                value={nuevoPeriodo}
                onChange={(e) => setNuevoPeriodo(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#dfd9ce] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 font-mono font-bold"
              />
              {!nuevoPeriodo && (
                <p className="text-[11px] text-red-600 font-bold mt-1">
                  ⚠️ Debe seleccionar un período para habilitar la generación.
                </p>
              )}
            </div>

            <div>
              <label className="block font-bold text-[#262422] dark:text-white mb-1">
                Fecha de Vencimiento de Pago *
              </label>
              <input
                type="date"
                required
                value={nuevaFechaVencimiento}
                onChange={(e) => setNuevaFechaVencimiento(e.target.value)}
                placeholder="YYYY-MM-DD"
                className="w-full px-3 py-2 rounded-xl bg-[#dfd9ce] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 font-mono"
              />
            </div>

            <div className="p-3.5 rounded-2xl bg-[#dfd9ce]/60 dark:bg-slate-950/60 border border-[#cec8bc] dark:border-slate-800 space-y-1 text-[#5c5750] dark:text-slate-300 text-[11px]">
              <p>
                ℹ️ El monto se calcula en base a la cuota del tipo asignado al departamento más
                el monto de agua registrado en el mes.
              </p>
            </div>

            {resultadoEmision && (
              <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 space-y-3">
                <div className="flex items-center justify-between gap-2 text-emerald-800 dark:text-emerald-300 font-bold text-xs">
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>
                      Resultado: {resultadoEmision.generadasCount} expensas generadas correctamente.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-2.5 py-1 rounded-lg bg-emerald-200 dark:bg-emerald-900/60 text-emerald-900 dark:text-emerald-200 text-[11px] font-bold hover:bg-emerald-300 transition-colors cursor-pointer shrink-0"
                  >
                    Cerrar ventana
                  </button>
                </div>

                {resultadoEmision.excepciones.length > 0 && (
                  <div className="space-y-1 pt-2 border-t border-amber-200 dark:border-amber-900/50">
                    <span className="font-bold text-[11px] text-amber-800 dark:text-amber-400 flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      Excepciones ({resultadoEmision.excepciones.length}):
                    </span>
                    <ul className="text-[11px] text-[#5c5750] dark:text-slate-300 space-y-1 list-disc list-inside max-h-40 overflow-y-auto pr-1">
                      {resultadoEmision.excepciones.map((exc, idx) => (
                        <li key={`emision-exc-${exc.idDepartamento || idx}-${idx}`}>
                          <span className="font-semibold">
                            Dpto {exc.numero || exc.idDepartamento}:
                          </span>{' '}
                          {exc.motivo}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {resultadoEmision.advertencias.length > 0 && (
                  <div className="space-y-1 pt-2 border-t border-sky-200 dark:border-sky-900/50">
                    <span className="font-bold text-[11px] text-sky-800 dark:text-sky-400 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      Advertencias ({resultadoEmision.advertencias.length}):
                    </span>
                    <ul className="text-[11px] text-[#5c5750] dark:text-slate-300 space-y-1 list-disc list-inside max-h-48 overflow-y-auto pr-1">
                      {resultadoEmision.advertencias.map((adv, idx) => (
                        <li key={`emision-adv-${adv.idDepartamento || idx}-${idx}`}>
                          <span className="font-semibold">
                            Dpto {adv.numero || adv.idDepartamento}:
                          </span>{' '}
                          {adv.advertencia}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="flex justify-end items-center gap-2 px-6 py-4 border-t border-[#cec8bc] dark:border-slate-800 bg-[#ede9e1] dark:bg-slate-900 shrink-0 z-10">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold text-[#7d776f] hover:text-[#262422] dark:hover:text-white hover:bg-[#dfd9ce] dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Cerrar
            </button>
            <button
              type="submit"
              disabled={!nuevoPeriodo || isSubmittingEmision}
              className={`px-5 py-2.5 rounded-xl text-xs font-bold text-white transition-all shadow-md cursor-pointer ${
                !nuevoPeriodo || isSubmittingEmision
                  ? 'bg-slate-400 cursor-not-allowed'
                  : 'bg-emerald-700 hover:bg-emerald-800 active:scale-95'
              }`}
            >
              {isSubmittingEmision ? 'Generando lote...' : '⚡ Ejecutar Generación'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
})

GenerarMasivoModal.displayName = 'GenerarMasivoModal'
