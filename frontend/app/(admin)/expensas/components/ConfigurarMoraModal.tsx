// frontend/app/(admin)/expensas/components/ConfigurarMoraModal.tsx
'use client'

import React, { useState } from 'react'
import { Calculator, X, AlertCircle, Percent, History, CheckCircle2, Calendar } from 'lucide-react'
import { fechaHoraBolivia } from '@/lib/fecha'

interface ConfigurarMoraModalProps {
  isOpen: boolean
  onClose: () => void
  politicaMora: {
    tipoPenalidad: 'fijo' | 'porcentaje'
    montoFijo: number
    porcentaje: number
    diaVencimiento?: number
    diasGracia?: number
    diaGeneracion?: number
  }
  moraTipoPenalidadInput: 'fijo' | 'porcentaje'
  setMoraTipoPenalidadInput: (tipo: 'fijo' | 'porcentaje') => void
  moraMontoFijoInput: number | ''
  setMoraMontoFijoInput: (monto: number | '') => void
  nuevaTasaMoraInput: number | ''
  setNuevaTasaMoraInput: (tasa: number | '') => void
  moraDiaVencimientoInput: number | ''
  setMoraDiaVencimientoInput: (dia: number | '') => void
  moraDiasGraciaInput: number | ''
  setMoraDiasGraciaInput: (dias: number | '') => void
  moraDiaGeneracionInput: number | ''
  setMoraDiaGeneracionInput: (dia: number | '') => void
  historialReglasMora: any[]
  isSubmittingMora: boolean
  moraError: string | null
  onSubmit: (e: React.FormEvent) => void
}

export const ConfigurarMoraModal: React.FC<ConfigurarMoraModalProps> = React.memo(({
  isOpen,
  onClose,
  politicaMora,
  moraTipoPenalidadInput,
  setMoraTipoPenalidadInput,
  moraMontoFijoInput,
  setMoraMontoFijoInput,
  nuevaTasaMoraInput,
  setNuevaTasaMoraInput,
  moraDiaVencimientoInput,
  setMoraDiaVencimientoInput,
  moraDiasGraciaInput,
  setMoraDiasGraciaInput,
  moraDiaGeneracionInput,
  setMoraDiaGeneracionInput,
  historialReglasMora,
  isSubmittingMora,
  moraError,
  onSubmit,
}) => {
  const [mesRef, setMesRef] = useState<string>(() => {
    const now = new Date()
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
  })

  if (!isOpen) return null

  const fechaGenPreview = `${mesRef}-${String(Math.min(28, Math.max(1, Number(moraDiaGeneracionInput || 1)))).padStart(2, '0')}`
  const fechaVencPreview = `${mesRef}-${String(Math.min(28, Math.max(1, Number(moraDiaVencimientoInput || 10)))).padStart(2, '0')}`

  const handleFechaGenCalendar = (ymd: string) => {
    if (!ymd || !/^\d{4}-\d{2}-\d{2}$/.test(ymd)) return
    setMesRef(ymd.slice(0, 7))
    const dia = Math.min(28, Math.max(1, Number(ymd.slice(8, 10))))
    setMoraDiaGeneracionInput(dia)
  }

  const handleFechaVencCalendar = (ymd: string) => {
    if (!ymd || !/^\d{4}-\d{2}-\d{2}$/.test(ymd)) return
    setMesRef(ymd.slice(0, 7))
    const dia = Math.min(28, Math.max(1, Number(ymd.slice(8, 10))))
    setMoraDiaVencimientoInput(dia)
  }

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs overflow-y-auto">
      <div className="w-full max-w-2xl bg-[#ede9e1] dark:bg-slate-900 rounded-3xl border border-[#cec8bc] dark:border-slate-800 p-6 sm:p-7 space-y-4 shadow-2xl my-8">
        <div className="flex justify-between items-center border-b border-[#cec8bc] dark:border-slate-800 pb-3">
          <div>
            <h3 className="font-extrabold text-base text-[#262422] dark:text-white flex items-center gap-2">
              <Calculator className="w-5 h-5 text-indigo-600" />
              Simulador y Configuración de Mora (en Bs. y %)
            </h3>
            <p className="text-xs text-[#7d776f]">
              Configura la política oficial del edificio y simula en tiempo real antes, en
              fecha y después del vencimiento.
            </p>
          </div>
          <button onClick={onClose} className="p-1">
            <X className="w-5 h-5 text-[#7d776f] hover:text-[#262422]" />
          </button>
        </div>

        {moraError && (
          <div className="p-3 bg-rose-100 dark:bg-rose-950/70 border border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200 rounded-xl flex items-center gap-2 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400" />
            <span>{moraError}</span>
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-4 text-xs">
          <div className="p-3.5 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 text-[11px] text-indigo-900 dark:text-indigo-200 flex justify-between items-center">
            <div>
              <span className="font-bold block">Política Activa del Edificio:</span>
              <span className="text-base font-black text-indigo-700 dark:text-indigo-300 font-mono">
                {politicaMora.tipoPenalidad === 'fijo'
                  ? `Bs. ${politicaMora.montoFijo} (Fijo en Bolivianos)`
                  : `${politicaMora.porcentaje}% (Porcentual mensual)`}
              </span>
              <span className="block text-[10px] text-[#7d776f] mt-0.5">
                Vence: día {politicaMora.diaVencimiento || 10} de cada mes • Gracia:{' '}
                {politicaMora.diasGracia || 0} días • Generación: día{' '}
                {politicaMora.diaGeneracion || 1}
              </span>
            </div>
            <div className="w-9 h-9 rounded-2xl bg-indigo-200 dark:bg-indigo-900/60 flex items-center justify-center text-indigo-700 dark:text-indigo-300 shrink-0">
              <Percent className="w-4 h-4" />
            </div>
          </div>

          {/* Selector completo Día / Mes / Año sincronizado */}
          <div className="p-3 rounded-2xl bg-[#dfd9ce]/60 dark:bg-slate-950/60 border border-[#cec8bc] dark:border-slate-800 space-y-2">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#262422] dark:text-white">
              <Calendar className="w-3.5 h-3.5 text-indigo-600" />
              <span>Configuración por Calendario (Día / Mes / Año)</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[10px] font-bold text-[#5c5750] dark:text-slate-400 mb-1">
                  Fecha en la que se generan las expensas:
                </label>
                <input
                  type="date"
                  value={fechaGenPreview}
                  onChange={(e) => handleFechaGenCalendar(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-700 font-mono text-xs text-[#262422] dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-[#5c5750] dark:text-slate-400 mb-1">
                  Fecha de vencimiento pago sin mora:
                </label>
                <input
                  type="date"
                  value={fechaVencPreview}
                  onChange={(e) => handleFechaVencCalendar(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-700 font-mono text-xs text-[#262422] dark:text-white"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block font-bold text-[#262422] dark:text-white mb-1.5">
              1. Modalidad de Penalidad por Mora *
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setMoraTipoPenalidadInput('fijo')}
                className={`p-3 rounded-2xl font-bold border text-center transition-all cursor-pointer ${
                  moraTipoPenalidadInput === 'fijo'
                    ? 'bg-indigo-700 text-white border-indigo-800 shadow-md ring-2 ring-indigo-500/30'
                    : 'bg-[#dfd9ce] dark:bg-slate-800 text-[#5c5750] dark:text-slate-300 border-[#cec8bc] dark:border-slate-700'
                }`}
              >
                <div className="text-xs">💵 Monto Fijo en Bolivianos (Bs.)</div>
                <span className="block text-[10px] font-normal opacity-90 mt-0.5">
                  Ej. Cobro fijo de Bs. 50 a cualquier expensa vencida
                </span>
              </button>

              <button
                type="button"
                onClick={() => setMoraTipoPenalidadInput('porcentaje')}
                className={`p-3 rounded-2xl font-bold border text-center transition-all cursor-pointer ${
                  moraTipoPenalidadInput === 'porcentaje'
                    ? 'bg-indigo-700 text-white border-indigo-800 shadow-md ring-2 ring-indigo-500/30'
                    : 'bg-[#dfd9ce] dark:bg-slate-800 text-[#5c5750] dark:text-slate-300 border-[#cec8bc] dark:border-slate-700'
                }`}
              >
                <div className="text-xs">📊 Porcentaje de Interés (%)</div>
                <span className="block text-[10px] font-normal opacity-90 mt-0.5">
                  Ej. 5% ó 10% calculado sobre el capital pendiente
                </span>
              </button>
            </div>
          </div>

          {/* Selector completo Día / Mes / Año sincronizado */}
          <div className="p-3 rounded-2xl bg-[#dfd9ce]/60 dark:bg-slate-950/60 border border-[#cec8bc] dark:border-slate-800 space-y-2">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#262422] dark:text-white">
              <Calendar className="w-3.5 h-3.5 text-indigo-600" />
              <span>Configuración por Calendario (Día / Mes / Año)</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[10px] font-bold text-[#5c5750] dark:text-slate-400 mb-1">
                  Fecha en la que se generan las expensas:
                </label>
                <input
                  type="date"
                  value={fechaGenPreview}
                  onChange={(e) => handleFechaGenCalendar(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-700 font-mono text-xs text-[#262422] dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-[#5c5750] dark:text-slate-400 mb-1">
                  Fecha de vencimiento pago sin mora:
                </label>
                <input
                  type="date"
                  value={fechaVencPreview}
                  onChange={(e) => handleFechaVencCalendar(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-700 font-mono text-xs text-[#262422] dark:text-white"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {moraTipoPenalidadInput === 'fijo' ? (
              <div>
                <label className="block font-bold text-[#262422] dark:text-white mb-1">
                  Monto Fijo de Multa (Bs.) *
                </label>
                <input
                  type="number"
                  step="1"
                  min="1"
                  required
                  value={moraMontoFijoInput}
                  onChange={(e) =>
                    setMoraMontoFijoInput(
                      e.target.value === '' ? '' : Number(e.target.value)
                    )
                  }
                  placeholder="Ej. 50"
                  className="w-full px-3 py-2 rounded-xl bg-[#dfd9ce] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 font-mono font-bold text-sm text-[#262422] dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-600"
                />
                <p className="text-[10px] text-[#7d776f] mt-1">
                  Valor en Bs. aplicado a departamentos en mora.
                </p>
              </div>
            ) : (
              <div>
                <label className="block font-bold text-[#262422] dark:text-white mb-1">
                  Tasa de Interés Mensual (%) *
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="100"
                  required
                  value={nuevaTasaMoraInput}
                  onChange={(e) =>
                    setNuevaTasaMoraInput(
                      e.target.value === '' ? '' : Number(e.target.value)
                    )
                  }
                  placeholder="Ej. 10"
                  className="w-full px-3 py-2 rounded-xl bg-[#dfd9ce] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 font-mono font-bold text-sm text-[#262422] dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-600"
                />
                <p className="text-[10px] text-[#7d776f] mt-1">
                  Porcentaje sobre saldo adeudado (Ej. 5% ó 10%).
                </p>
              </div>
            )}

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block font-bold text-[#262422] dark:text-white mb-1">
                  Día Venc. *
                </label>
                <input
                  type="number"
                  min="1"
                  max="28"
                  required
                  value={moraDiaVencimientoInput}
                  onChange={(e) =>
                    setMoraDiaVencimientoInput(
                      e.target.value === '' ? '' : Number(e.target.value)
                    )
                  }
                  placeholder="10"
                  className="w-full px-2 py-2 rounded-xl bg-[#dfd9ce] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 font-mono font-bold text-xs"
                />
                <span className="text-[9px] text-[#7d776f]">Día 10</span>
              </div>

              <div>
                <label className="block font-bold text-[#262422] dark:text-white mb-1">
                  Gracia *
                </label>
                <input
                  type="number"
                  min="0"
                  max="15"
                  required
                  value={moraDiasGraciaInput}
                  onChange={(e) =>
                    setMoraDiasGraciaInput(
                      e.target.value === '' ? '' : Number(e.target.value)
                    )
                  }
                  placeholder="2"
                  className="w-full px-2 py-2 rounded-xl bg-[#dfd9ce] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 font-mono font-bold text-xs"
                />
                <span className="text-[9px] text-[#7d776f]">2 días</span>
              </div>

              <div>
                <label className="block font-bold text-[#262422] dark:text-white mb-1">
                  Emisión *
                </label>
                <input
                  type="number"
                  min="1"
                  max="28"
                  required
                  value={moraDiaGeneracionInput}
                  onChange={(e) =>
                    setMoraDiaGeneracionInput(
                      e.target.value === '' ? '' : Number(e.target.value)
                    )
                  }
                  placeholder="1"
                  className="w-full px-2 py-2 rounded-xl bg-[#dfd9ce] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 font-mono font-bold text-xs"
                />
                <span className="text-[9px] text-[#7d776f]">Día 01</span>
              </div>
            </div>
          </div>

          {/* Selector completo Día / Mes / Año sincronizado */}
          <div className="p-3 rounded-2xl bg-[#dfd9ce]/60 dark:bg-slate-950/60 border border-[#cec8bc] dark:border-slate-800 space-y-2">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#262422] dark:text-white">
              <Calendar className="w-3.5 h-3.5 text-indigo-600" />
              <span>Configuración por Calendario (Día / Mes / Año)</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[10px] font-bold text-[#5c5750] dark:text-slate-400 mb-1">
                  Fecha en la que se generan las expensas:
                </label>
                <input
                  type="date"
                  value={fechaGenPreview}
                  onChange={(e) => handleFechaGenCalendar(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-700 font-mono text-xs text-[#262422] dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-[#5c5750] dark:text-slate-400 mb-1">
                  Fecha de vencimiento pago sin mora:
                </label>
                <input
                  type="date"
                  value={fechaVencPreview}
                  onChange={(e) => handleFechaVencCalendar(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-700 font-mono text-xs text-[#262422] dark:text-white"
                />
              </div>
            </div>
          </div>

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
                      <span className="font-bold font-mono text-xs">
                        {reg.tasaInteres}%
                      </span>
                      <span className="text-[10px] block text-[#7d776f]">
                        {fechaHoraBolivia(reg.fechaCreacion)}{' '}
                        {reg.usuarioCreacion?.nombreUsuario
                          ? `• ${reg.usuarioCreacion.nombreUsuario}`
                          : ''}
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

          {/* Selector completo Día / Mes / Año sincronizado */}
          <div className="p-3 rounded-2xl bg-[#dfd9ce]/60 dark:bg-slate-950/60 border border-[#cec8bc] dark:border-slate-800 space-y-2">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#262422] dark:text-white">
              <Calendar className="w-3.5 h-3.5 text-indigo-600" />
              <span>Configuración por Calendario (Día / Mes / Año)</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[10px] font-bold text-[#5c5750] dark:text-slate-400 mb-1">
                  Fecha en la que se generan las expensas:
                </label>
                <input
                  type="date"
                  value={fechaGenPreview}
                  onChange={(e) => handleFechaGenCalendar(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-700 font-mono text-xs text-[#262422] dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-[#5c5750] dark:text-slate-400 mb-1">
                  Fecha de vencimiento pago sin mora:
                </label>
                <input
                  type="date"
                  value={fechaVencPreview}
                  onChange={(e) => handleFechaVencCalendar(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-700 font-mono text-xs text-[#262422] dark:text-white"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-[#cec8bc] dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold text-[#7d776f] hover:text-[#262422] cursor-pointer"
            >
              Cerrar
            </button>
            <button
              type="submit"
              disabled={isSubmittingMora}
              className="px-5 py-2.5 rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-bold shadow-md cursor-pointer disabled:opacity-50 inline-flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isSubmittingMora ? 'Guardando...' : 'Guardar y Aplicar Regla'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
})

ConfigurarMoraModal.displayName = 'ConfigurarMoraModal'
