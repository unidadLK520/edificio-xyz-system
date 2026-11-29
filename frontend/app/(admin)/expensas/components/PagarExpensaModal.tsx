// frontend/app/(admin)/expensas/components/PagarExpensaModal.tsx
'use client'

import React, { useState, useEffect, useMemo } from 'react'
import {
  X,
  AlertCircle,
  Calculator,
  CheckCircle2,
  Layers,
  CreditCard,
  Info,
  Calendar,
  History,
  Divide
} from 'lucide-react'
import { ExpensaItem, formatPeriodoEspanol } from '../types'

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

  // Saldo pendiente total adeudado
  const saldoTotal = useMemo(() => {
    if (!expensa) return 0
    const sp = Number(expensa.saldoPendiente)
    if (sp > 0) return sp
    return Number(expensa.monto || 0)
  }, [expensa])

  // Estado del asistente de cuotas (Req. 5.2)
  const [modoCobro, setModoCobro] = useState<'TOTAL' | 'CUOTAS'>('TOTAL')
  const [numCuotas, setNumCuotas] = useState<number>(3)
  const [cuotaActualIdx, setCuotaActualIdx] = useState<number>(1)
  const [isCustomCuotas, setIsCustomCuotas] = useState<boolean>(false)
  const [customCuotasStr, setCustomCuotasStr] = useState<string>('3')
  const [mostrarHistorial, setMostrarHistorial] = useState<boolean>(false)

  // Sincronización inicial al abrir
  useEffect(() => {
    if (isOpen && expensa) {
      if (expensa.estado === 'Parcial') {
        setModoCobro('CUOTAS')
      } else {
        setModoCobro('TOTAL')
      }
      setCuotaActualIdx(1)
      setIsCustomCuotas(false)
      setMostrarHistorial(false)
    }
  }, [isOpen, expensa?.idExpensa])

  // Cálculo del valor de cada cuota
  const cuotaMontoSugerido = useMemo(() => {
    if (saldoTotal <= 0 || numCuotas <= 0) return 0
    return Math.round((saldoTotal / numCuotas) * 100) / 100
  }, [saldoTotal, numCuotas])

  // Cambio de modo (Total vs Cuotas)
  const handleSeleccionarModo = (modo: 'TOTAL' | 'CUOTAS') => {
    setModoCobro(modo)
    if (modo === 'TOTAL') {
      setMontoPagoInput(saldoTotal)
      if (comprobanteUrlInput.includes('Plan de pagos') || comprobanteUrlInput.includes('Cuota')) {
        setComprobanteUrlInput('')
      }
    } else {
      setMontoPagoInput(cuotaMontoSugerido)
      setComprobanteUrlInput(`Cuota ${cuotaActualIdx}/${numCuotas} - Plan de pagos (${numCuotas} cuotas)`)
    }
  }

  // Cambio de preset de cuotas
  const handleSetCuotasPreset = (n: number) => {
    setIsCustomCuotas(false)
    setNumCuotas(n)
    setCustomCuotasStr(String(n))
    const montoCalculado = Math.round((saldoTotal / n) * 100) / 100
    setMontoPagoInput(montoCalculado)
    const idx = Math.min(cuotaActualIdx, n)
    setCuotaActualIdx(idx)
    setComprobanteUrlInput(`Cuota ${idx}/${n} - Plan de pagos (${n} cuotas)`)
  }

  // Cambio de cuotas personalizado
  const handleCustomCuotasChange = (valStr: string) => {
    setCustomCuotasStr(valStr)
    const val = parseInt(valStr, 10)
    if (!isNaN(val) && val >= 2 && val <= 36) {
      setNumCuotas(val)
      const montoCalculado = Math.round((saldoTotal / val) * 100) / 100
      setMontoPagoInput(montoCalculado)
      const idx = Math.min(cuotaActualIdx, val)
      setCuotaActualIdx(idx)
      setComprobanteUrlInput(`Cuota ${idx}/${val} - Plan de pagos (${val} cuotas)`)
    }
  }

  // Selección de cuál cuota se está cancelando
  const handleSelectCuotaIndex = (idx: number) => {
    setCuotaActualIdx(idx)
    setComprobanteUrlInput(`Cuota ${idx}/${numCuotas} - Plan de pagos (${numCuotas} cuotas)`)
  }

  const saldoPosteriorEstimado = Math.max(
    0,
    Math.round((saldoTotal - (Number(montoPagoInput) || 0)) * 100) / 100
  )

  const pagosAnteriores = expensa.pagos && Array.isArray(expensa.pagos) ? expensa.pagos : []

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-3 sm:p-4 backdrop-blur-xs overflow-y-auto">
      <div className="w-full max-w-lg bg-[#ede9e1] dark:bg-slate-900 rounded-2xl border border-[#cec8bc] dark:border-slate-800 p-5 sm:p-6 space-y-4 my-auto shadow-2xl">
        {/* ENCABEZADO */}
        <div className="flex justify-between items-start border-b border-[#cec8bc] dark:border-slate-800 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-extrabold text-base text-[#262422] dark:text-white">
                Registrar Cobro de Expensa
              </h3>
              {expensa.estado === 'Parcial' && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-blue-100 text-blue-800 dark:bg-blue-950/70 dark:text-blue-300 border border-blue-300 dark:border-blue-700">
                  En Cuotas
                </span>
              )}
            </div>
            <p className="text-xs text-[#7d776f] dark:text-slate-400 mt-0.5">
              Dpto. <strong className="text-[#262422] dark:text-white">{expensa.departamento?.numero}</strong>
              {' '}• Propietario: {expensa.propietarioNombre || 'Sin asignar'}
              {expensa.periodo && ` • ${formatPeriodoEspanol(expensa.periodo)}`}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-[#7d776f] hover:text-[#262422] hover:bg-[#ded8cc] dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* RESUMEN DE SALDO Y MODALIDAD */}
        <div className="grid grid-cols-2 gap-2 p-2.5 rounded-xl bg-[#dfd9ce]/70 dark:bg-slate-950/70 border border-[#cec8bc] dark:border-slate-800 text-xs">
          <div>
            <span className="text-[10px] text-[#7d776f] dark:text-slate-400 block font-medium">
              Total Facturado:
            </span>
            <span className="font-mono font-bold text-[#262422] dark:text-white">
              Bs. {Number(expensa.monto || 0).toFixed(2)}
            </span>
          </div>
          <div className="text-right">
            <span className="text-[10px] text-[#7d776f] dark:text-slate-400 block font-medium">
              Saldo Pendiente Actual:
            </span>
            <span className="font-mono font-extrabold text-rose-600 dark:text-rose-400 text-sm">
              Bs. {saldoTotal.toFixed(2)}
            </span>
          </div>
        </div>

        {/* SELECTOR DE MODALIDAD: TOTAL VS CUOTAS (REQ. 5.2) */}
        <div>
          <label className="block text-[11px] font-bold text-[#5c5750] dark:text-slate-400 uppercase tracking-wider mb-1.5">
            Modalidad de Cobro
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleSeleccionarModo('TOTAL')}
              className={`py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all border cursor-pointer ${
                modoCobro === 'TOTAL'
                  ? 'bg-emerald-700 text-white border-emerald-800 shadow-sm'
                  : 'bg-[#dfd9ce] dark:bg-slate-800 text-[#5c5750] dark:text-slate-300 border-[#cec8bc] dark:border-slate-700 hover:bg-[#d6cfc2]'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              Pago Total (100%)
            </button>
            <button
              type="button"
              onClick={() => handleSeleccionarModo('CUOTAS')}
              className={`py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all border cursor-pointer ${
                modoCobro === 'CUOTAS'
                  ? 'bg-blue-700 text-white border-blue-800 shadow-sm'
                  : 'bg-[#dfd9ce] dark:bg-slate-800 text-[#5c5750] dark:text-slate-300 border-[#cec8bc] dark:border-slate-700 hover:bg-[#d6cfc2]'
              }`}
            >
              <Divide className="w-3.5 h-3.5" />
              Plan de Cuotas (Req. 5.2)
            </button>
          </div>
        </div>

        {/* ASISTENTE CONFIGURABLE DE CUOTAS (REQ. 5.2) */}
        {modoCobro === 'CUOTAS' && (
          <div className="p-3.5 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/60 space-y-3 animate-in fade-in duration-200">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-blue-900 dark:text-blue-300 flex items-center gap-1.5">
                <Calculator className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                Configurar Plan de {numCuotas} Cuotas
              </span>
              <span className="text-[10px] font-mono font-bold bg-blue-100 dark:bg-blue-900/80 text-blue-800 dark:text-blue-200 px-2 py-0.5 rounded-md">
                Bs. {cuotaMontoSugerido.toFixed(2)} c/u
              </span>
            </div>

            {/* PRESETS DE NÚMERO DE CUOTAS */}
            <div>
              <span className="text-[10px] text-blue-800 dark:text-blue-300 block mb-1">
                Dividir saldo adeudado en:
              </span>
              <div className="flex flex-wrap gap-1.5 items-center">
                {[2, 3, 4, 6, 12].map((n) => (
                  <button
                    key={`cuota-preset-${n}`}
                    type="button"
                    onClick={() => handleSetCuotasPreset(n)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      numCuotas === n && !isCustomCuotas
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'bg-white dark:bg-slate-800 text-blue-900 dark:text-blue-200 border border-blue-200 dark:border-blue-800 hover:bg-blue-100'
                    }`}
                  >
                    {n} cuotas
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setIsCustomCuotas(!isCustomCuotas)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    isCustomCuotas
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'bg-white dark:bg-slate-800 text-blue-900 dark:text-blue-200 border border-blue-200 dark:border-blue-800 hover:bg-blue-100'
                  }`}
                >
                  Otro N°...
                </button>
              </div>

              {isCustomCuotas && (
                <div className="mt-2 flex items-center gap-2">
                  <label className="text-xs text-blue-900 dark:text-blue-300">
                    Número de cuotas:
                  </label>
                  <input
                    type="number"
                    min="2"
                    max="36"
                    value={customCuotasStr}
                    onChange={(e) => handleCustomCuotasChange(e.target.value)}
                    className="w-20 px-2 py-1 rounded-lg bg-white dark:bg-slate-800 border border-blue-300 dark:border-blue-700 text-xs font-bold font-mono text-center text-blue-900 dark:text-white"
                  />
                  <span className="text-[10px] text-blue-700 dark:text-blue-400">
                    (máx. 36 cuotas)
                  </span>
                </div>
              )}
            </div>

            {/* SELECTOR DE CUOTA A ABONAR */}
            <div>
              <span className="text-[10px] text-blue-800 dark:text-blue-300 block mb-1">
                Cuota que se abona en este registro:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {Array.from({ length: Math.min(numCuotas, 12) }, (_, i) => i + 1).map((idx) => (
                  <button
                    key={`cuota-idx-${idx}`}
                    type="button"
                    onClick={() => handleSelectCuotaIndex(idx)}
                    className={`px-2 py-0.5 rounded-md text-[11px] font-bold transition-all cursor-pointer ${
                      cuotaActualIdx === idx
                        ? 'bg-blue-700 text-white'
                        : 'bg-blue-100 dark:bg-slate-800 text-blue-900 dark:text-blue-300 border border-blue-200 dark:border-slate-700 hover:bg-blue-200'
                    }`}
                  >
                    Cuota {idx} de {numCuotas}
                  </button>
                ))}
              </div>
            </div>

            {/* NOTA EXPLICATIVA REQ 5.2 */}
            <div className="p-2 bg-blue-100/70 dark:bg-blue-900/40 rounded-lg text-[10px] text-blue-900 dark:text-blue-200 flex items-start gap-1.5">
              <Info className="w-3.5 h-3.5 shrink-0 text-blue-700 dark:text-blue-400 mt-0.5" />
              <span>
                <strong>Requerimiento (D) 5.2:</strong> Pago en {numCuotas} cuotas de Bs. {cuotaMontoSugerido.toFixed(2)}. El saldo remanente se mantiene adeudado al margen de los cargos mensuales regulares generados por calendario.
              </span>
            </div>
          </div>
        )}

        {/* HISTORIAL DE PAGOS PREVIOS SI EXISTEN */}
        {pagosAnteriores.length > 0 && (
          <div className="text-xs">
            <button
              type="button"
              onClick={() => setMostrarHistorial(!mostrarHistorial)}
              className="flex items-center gap-1.5 text-[11px] font-bold text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
            >
              <History className="w-3.5 h-3.5" />
              {mostrarHistorial ? 'Ocultar' : 'Ver'} historial de abonos previos ({pagosAnteriores.length})
            </button>
            {mostrarHistorial && (
              <div className="mt-1.5 p-2 bg-[#dfd9ce]/60 dark:bg-slate-950/60 rounded-xl border border-[#cec8bc] dark:border-slate-800 max-h-28 overflow-y-auto space-y-1 text-[11px]">
                {pagosAnteriores.map((p: any, idx: number) => (
                  <div
                    key={`pago-prev-${p.idPago || idx}`}
                    className="flex justify-between items-center text-[#5c5750] dark:text-slate-400 border-b border-[#cec8bc]/50 dark:border-slate-800/50 pb-0.5 last:border-b-0"
                  >
                    <span>
                      {p.fechaPago ? new Date(p.fechaPago).toLocaleDateString() : 'Fecha s/d'} • {p.metodoPago || 'Pago'}
                    </span>
                    <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400">
                      Bs. {Number(p.montoPagado || 0).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* FORMULARIO DE COBRO */}
        <form onSubmit={onSubmit} className="space-y-3.5 text-xs">
          {modalError && (
            <div className="p-3 bg-rose-100 dark:bg-rose-950/70 border border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200 rounded-xl flex items-center gap-2 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400" />
              <span>{modalError}</span>
            </div>
          )}

          {/* MONTO A COBRAR */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="font-bold text-[#262422] dark:text-white">
                Monto del Abono / Pago (Bs.) *
              </label>
              {saldoPosteriorEstimado > 0 && (
                <span className="text-[10px] text-amber-700 dark:text-amber-400 font-medium">
                  Saldo posterior: Bs. {saldoPosteriorEstimado.toFixed(2)}
                </span>
              )}
            </div>
            <input
              type="number"
              step="0.01"
              min="0.01"
              max={saldoTotal}
              required
              value={montoPagoInput}
              onChange={(e) => setMontoPagoInput(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl bg-[#dfd9ce] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 font-mono font-bold text-sm text-emerald-700 dark:text-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          {/* PERSONA PAGADORA */}
          <div>
            <label className="block font-bold mb-1 text-[#262422] dark:text-white">
              Persona que Realiza el Pago *
            </label>
            <select
              required
              value={idPersonaPagadorInput}
              onChange={(e) => setIdPersonaPagadorInput(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl bg-[#dfd9ce] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 text-xs text-[#262422] dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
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
            <p className="text-[10px] text-[#7d776f] dark:text-slate-400 mt-1">
              Por defecto se selecciona el propietario del departamento.
            </p>
          </div>

          {/* FORMA DE PAGO */}
          <div>
            <label className="block font-bold mb-1 text-[#262422] dark:text-white">
              Forma de Pago *
            </label>
            <select
              value={metodoPagoInput}
              onChange={(e) => setMetodoPagoInput(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#dfd9ce] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 text-xs text-[#262422] dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
            >
              <option value="Transferencia">Transferencia Bancaria</option>
              <option value="QR">Pago QR</option>
              <option value="Efectivo">Efectivo en Caja</option>
              <option value="Cheque">Cheque</option>
            </select>
          </div>

          {/* COMPROBANTE / REFERENCIA */}
          <div>
            <label className="block font-bold mb-1 text-[#262422] dark:text-white">
              Nro. de Comprobante / Glosa o Referencia
            </label>
            <input
              type="text"
              placeholder="Ej. Cuota 1/3 - Plan de pagos o Transf. 908123"
              value={comprobanteUrlInput}
              onChange={(e) => setComprobanteUrlInput(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#dfd9ce] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 font-mono text-xs text-[#262422] dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          {/* BOTONES DE ACCIÓN */}
          <div className="flex justify-end gap-2 pt-3 border-t border-[#cec8bc] dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold text-[#7d776f] hover:text-[#262422] dark:text-slate-400 hover:bg-[#dfd9ce] dark:hover:bg-slate-800 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmittingPago}
              className={`px-4 py-2 rounded-xl text-white text-xs font-bold shadow-md transition-all cursor-pointer ${
                montoPagoInput < saldoTotal
                  ? 'bg-blue-700 hover:bg-blue-800 shadow-blue-800/20'
                  : 'bg-emerald-700 hover:bg-emerald-800 shadow-emerald-800/20'
              }`}
            >
              {isSubmittingPago
                ? 'Procesando...'
                : montoPagoInput < saldoTotal
                ? `Confirmar Cuota (Bs. ${Number(montoPagoInput || 0).toFixed(2)})`
                : `Confirmar Pago Total (Bs. ${Number(montoPagoInput || 0).toFixed(2)})`}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
})

PagarExpensaModal.displayName = 'PagarExpensaModal'
