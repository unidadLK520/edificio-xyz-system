// frontend/app/(copropietario)/mi-cuenta/modals/PagarMiCuentaModal.tsx
'use client'

import React, { useEffect, useState } from 'react'
import {
  X,
  Loader2,
  AlertCircle,
  AlertTriangle,
  QrCode,
  ArrowRightLeft,
  Upload,
} from 'lucide-react'
import { apiFetch } from '@/lib/api'
import { imagenADataUri } from '@/lib/imagen'
import { formatearPeriodoMesAnio } from '@/lib/fecha'
import { DatosPagoRespuesta, ExpensaMiCuentaItem } from '../types'

interface PagarMiCuentaModalProps {
  isOpen: boolean
  expensa: ExpensaMiCuentaItem | null
  onClose: () => void
  onPagoExitoso: (mensaje: string) => void
}

type MetodoSeleccionado = 'QR' | 'Transferencia' | ''

export const PagarMiCuentaModal: React.FC<PagarMiCuentaModalProps> = React.memo(
  ({ isOpen, expensa, onClose, onPagoExitoso }) => {
    const [cargandoDatos, setCargandoDatos] = useState(false)
    const [errorDatos, setErrorDatos] = useState<string | null>(null)
    const [datosPago, setDatosPago] = useState<DatosPagoRespuesta | null>(null)

    const [metodo, setMetodo] = useState<MetodoSeleccionado>('')
    const [referenciaQr, setReferenciaQr] = useState('')
    const [archivoComprobante, setArchivoComprobante] = useState<File | null>(null)
    const [previewComprobante, setPreviewComprobante] = useState<string | null>(null)

    const [enviando, setEnviando] = useState(false)
    const [errorEnvio, setErrorEnvio] = useState<string | null>(null)

    useEffect(() => {
      if (!isOpen || !expensa?.id) return

      let cancelado = false
      setCargandoDatos(true)
      setErrorDatos(null)
      setDatosPago(null)
      setMetodo('')
      setReferenciaQr('')
      setArchivoComprobante(null)
      setPreviewComprobante(null)
      setErrorEnvio(null)

      ;(async () => {
        try {
          const res = await apiFetch(`/api/v1/mi-cuenta/${expensa.id}/datos-pago`)
          const json = await res.json().catch(() => ({}))
          if (cancelado) return

          if (!res.ok) {
            setErrorDatos(json?.message || json?.error || 'No se pudieron cargar los datos de pago')
            return
          }

          setDatosPago((json?.data as DatosPagoRespuesta) ?? null)
        } catch (err: unknown) {
          if (cancelado) return
          const msg = err instanceof Error ? err.message : 'Error de conexión al cargar los datos de pago'
          setErrorDatos(msg)
        } finally {
          if (!cancelado) setCargandoDatos(false)
        }
      })()

      return () => {
        cancelado = true
      }
    }, [isOpen, expensa?.id])

    if (!isOpen || !expensa) return null

    const proximoPago = datosPago?.proximoPago ?? expensa.proximoPago
    const metodoDisponible =
      metodo === 'QR'
        ? Boolean(datosPago?.qr?.imagen && !datosPago.qr.vencido)
        : metodo === 'Transferencia'
          ? Boolean(datosPago?.cuenta)
          : false

    const refLimpia = referenciaQr.trim()
    const referenciaValida = refLimpia.length >= 4 && refLimpia.length <= 100

    const puedeEnviar =
      !cargandoDatos &&
      !errorDatos &&
      !enviando &&
      Boolean(proximoPago) &&
      metodo !== '' &&
      metodoDisponible &&
      referenciaValida &&
      Boolean(archivoComprobante)

    const handleSeleccionarArchivo = (file: File | null) => {
      setArchivoComprobante(file)
      setErrorEnvio(null)
      if (!file) {
        setPreviewComprobante(null)
        return
      }
      const reader = new FileReader()
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setPreviewComprobante(reader.result)
        }
      }
      reader.readAsDataURL(file)
    }

    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault()
      if (!puedeEnviar || !archivoComprobante || !metodo) return

      setEnviando(true)
      setErrorEnvio(null)

      try {
        const comprobanteUrl = await imagenADataUri(archivoComprobante, {
          maxLado: 1000,
          tipo: 'image/jpeg',
          calidad: 0.85,
        })

        const res = await apiFetch(`/api/v1/mi-cuenta/${expensa.id}/pagos`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            metodo,
            referenciaQr: refLimpia,
            comprobanteUrl,
          }),
        })

        const json = await res.json().catch(() => ({}))
        if (!res.ok) {
          setErrorEnvio(json?.message || json?.error || 'No se pudo registrar el pago')
          return
        }

        onPagoExitoso(json?.message || 'Pago registrado exitosamente')
        onClose()
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Error de conexión al registrar el pago'
        setErrorEnvio(msg)
      } finally {
        setEnviando(false)
      }
    }

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
        <div className="bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 w-full max-w-lg rounded-2xl shadow-2xl p-5 sm:p-6 space-y-4 max-h-[90vh] overflow-y-auto text-[#262422] dark:text-slate-100">
          {/* Encabezado */}
          <div className="flex items-start justify-between border-b border-[#cec8bc] dark:border-slate-800 pb-3">
            <div>
              <h3 className="font-extrabold text-base text-[#262422] dark:text-white">
                Pagar expensa
              </h3>
              <p className="text-xs text-[#7d776f] dark:text-slate-400">
                Dpto {expensa.departamento.numero} · {formatearPeriodoMesAnio(expensa.periodo)}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={enviando}
              className="p-1 rounded-xl text-[#7d776f] hover:text-[#262422] dark:hover:text-white cursor-pointer disabled:opacity-50"
              title="Cerrar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {cargandoDatos && (
            <div className="flex items-center justify-center gap-2 py-8 text-xs text-[#5c5750] dark:text-slate-300">
              <Loader2 className="w-5 h-5 animate-spin text-emerald-600" />
              <span>Cargando datos de pago…</span>
            </div>
          )}

          {!cargandoDatos && errorDatos && (
            <div className="p-3.5 rounded-xl bg-rose-100 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400" />
              <span>{errorDatos}</span>
            </div>
          )}

          {!cargandoDatos && !errorDatos && proximoPago && (
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              {/* Total de la próxima cuota del servidor */}
              <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 flex items-center justify-between gap-2">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 block">
                    Próxima cuota N.º {proximoPago.numeroCuota}
                  </span>
                  <span className="text-[11px] text-[#5c5750] dark:text-slate-300 font-mono">
                    Capital: Bs. {proximoPago.capital.toFixed(2)} · Mora: Bs. {proximoPago.mora.toFixed(2)}
                  </span>
                </div>
                <div className="text-right font-mono">
                  <span className="text-[10px] uppercase text-emerald-800 dark:text-emerald-300 block font-bold">
                    Total a pagar
                  </span>
                  <span className="text-base font-black text-emerald-700 dark:text-emerald-400">
                    Bs. {proximoPago.total.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Selector de método (sin valor preseleccionado) */}
              <div className="space-y-1.5">
                <span className="block font-bold text-[#262422] dark:text-white">
                  Método de pago *
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMetodo('QR')
                      setErrorEnvio(null)
                    }}
                    className={`flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl font-bold border transition-all cursor-pointer ${
                      metodo === 'QR'
                        ? 'bg-emerald-700 text-white border-emerald-700'
                        : 'bg-white dark:bg-slate-800 text-[#262422] dark:text-slate-200 border-[#cec8bc] dark:border-slate-700'
                    }`}
                  >
                    <QrCode className="w-4 h-4" />
                    <span>QR de cobro</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMetodo('Transferencia')
                      setErrorEnvio(null)
                    }}
                    className={`flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl font-bold border transition-all cursor-pointer ${
                      metodo === 'Transferencia'
                        ? 'bg-emerald-700 text-white border-emerald-700'
                        : 'bg-white dark:bg-slate-800 text-[#262422] dark:text-slate-200 border-[#cec8bc] dark:border-slate-700'
                    }`}
                  >
                    <ArrowRightLeft className="w-4 h-4" />
                    <span>Transferencia</span>
                  </button>
                </div>
              </div>

              {/* Datos según método seleccionado */}
              {metodo === 'QR' && (
                <div className="p-3.5 rounded-xl bg-white dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 space-y-2">
                  {datosPago?.qr?.imagen && !datosPago.qr.vencido ? (
                    <div className="flex flex-col items-center gap-2">
                      <span className="font-bold text-[#262422] dark:text-white">
                        QR de cobro vigente
                      </span>
                      <div className="bg-white p-2.5 rounded-xl border border-[#cec8bc]">
                        <img
                          src={datosPago.qr.imagen}
                          alt="QR de cobro"
                          className="max-w-[220px] max-h-[220px] w-full h-auto object-contain rounded"
                        />
                      </div>
                      {datosPago.qr.vigenteHasta && (
                        <span className="text-[11px] text-[#7d776f] dark:text-slate-400 font-mono">
                          Vigente hasta: {datosPago.qr.vigenteHasta}
                        </span>
                      )}
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-amber-900 dark:text-amber-200">
                      <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
                      <span>Este método no está disponible para esta expensa</span>
                    </div>
                  )}
                </div>
              )}

              {metodo === 'Transferencia' && (
                <div className="p-3.5 rounded-xl bg-white dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 space-y-1">
                  {datosPago?.cuenta ? (
                    <>
                      <span className="font-bold text-[#262422] dark:text-white block">
                        Cuenta de cobro destino
                      </span>
                      <div className="text-[#5c5750] dark:text-slate-300 space-y-0.5">
                        <div>
                          <span className="font-semibold">Entidad:</span> {datosPago.cuenta.banco}
                        </div>
                        <div className="font-mono">
                          <span className="font-semibold font-sans">N.º de cuenta:</span>{' '}
                          {datosPago.cuenta.numeroCuenta}
                        </div>
                        {datosPago.cuenta.tipoCuenta && (
                          <div>
                            <span className="font-semibold">Tipo:</span> {datosPago.cuenta.tipoCuenta}
                          </div>
                        )}
                      </div>
                    </>
                  ) : (
                    <div className="flex items-center gap-2 text-amber-900 dark:text-amber-200">
                      <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
                      <span>Este método no está disponible para esta expensa</span>
                    </div>
                  )}
                </div>
              )}

              {/* Campos obligatorios */}
              <div>
                <label className="block font-bold text-[#262422] dark:text-white mb-1">
                  N.º de referencia / comprobante de QR *
                </label>
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={referenciaQr}
                  onChange={(e) => {
                    setReferenciaQr(e.target.value)
                    setErrorEnvio(null)
                  }}
                  placeholder="Ingresa el número o código de referencia (mín. 4 caracteres)"
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 font-mono text-xs text-[#262422] dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                {refLimpia.length > 0 && !referenciaValida && (
                  <p className="text-[11px] text-rose-600 dark:text-rose-400 mt-1">
                    Debe tener entre 4 y 100 caracteres.
                  </p>
                )}
              </div>

              <div>
                <label className="block font-bold text-[#262422] dark:text-white mb-1">
                  Imagen del comprobante de QR (PNG, JPG o WebP) *
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    required
                    onChange={(e) => handleSeleccionarArchivo(e.target.files?.[0] || null)}
                    className="w-full px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 text-xs text-[#262422] dark:text-white file:mr-2 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-emerald-700 file:text-white cursor-pointer"
                  />
                </div>
                {previewComprobante && (
                  <div className="mt-2 p-2 rounded-xl bg-white dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 flex justify-center">
                    <img
                      src={previewComprobante}
                      alt="Vista previa del comprobante de QR"
                      className="max-h-40 object-contain rounded"
                    />
                  </div>
                )}
              </div>

              {errorEnvio && (
                <div className="p-2.5 rounded-xl bg-rose-100 dark:bg-rose-950/70 border border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400" />
                  <span>{errorEnvio}</span>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2 border-t border-[#cec8bc] dark:border-slate-800">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={enviando}
                  className="px-4 py-2 rounded-xl font-bold text-[#5c5750] dark:text-slate-400 hover:bg-[#ded8cc] dark:hover:bg-slate-800 cursor-pointer disabled:opacity-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={!puedeEnviar}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {enviando ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Enviando…</span>
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4" />
                      <span>Registrar pago</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    )
  }
)

PagarMiCuentaModal.displayName = 'PagarMiCuentaModal'
