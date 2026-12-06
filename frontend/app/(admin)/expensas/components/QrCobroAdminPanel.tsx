// frontend/app/(admin)/expensas/components/QrCobroAdminPanel.tsx
'use client'

import React, { useCallback, useEffect, useState } from 'react'
import {
  QrCode,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Upload,
} from 'lucide-react'
import { apiFetch } from '@/lib/api'
import { imagenADataUri } from '@/lib/imagen'
import { ReciboProximoPago } from '../types'

interface QrCobroAdminPanelProps {
  proximoPago: ReciboProximoPago | null
  numCuotas: number | null
}

interface QrCobroInfo {
  configurado: boolean
  imagen: string | null
  vigenteHasta: string | null
  idCuenta: number | null
  vencido: boolean
  puedeEditar?: boolean
}

interface CuentaBancariaItem {
  idCuenta: number
  banco: string
  numeroCuenta: string
}

interface ApiMessageResponse {
  message?: string
  error?: string
}

export const QrCobroAdminPanel: React.FC<QrCobroAdminPanelProps> = React.memo(
  ({ proximoPago, numCuotas }) => {
    const [qrInfo, setQrInfo] = useState<QrCobroInfo | null>(null)
    const [cargandoQr, setCargandoQr] = useState(true)
    const [errorCargaQr, setErrorCargaQr] = useState<string | null>(null)

    const [cuentas, setCuentas] = useState<CuentaBancariaItem[]>([])
    const [cargandoCuentas, setCargandoCuentas] = useState(false)

    const [mostrarFormQr, setMostrarFormQr] = useState(false)
    const [archivoQr, setArchivoQr] = useState<File | null>(null)
    const [vigenteHastaInput, setVigenteHastaInput] = useState('')
    const [idCuentaQr, setIdCuentaQr] = useState<number | ''>('')
    const [guardandoQr, setGuardandoQr] = useState(false)
    const [errorQr, setErrorQr] = useState<string | null>(null)
    const [exitoQr, setExitoQr] = useState<string | null>(null)

    const fetchQr = useCallback(async (isCancelled?: () => boolean) => {
      setCargandoQr(true)
      setErrorCargaQr(null)
      try {
        const res = await apiFetch('/api/v1/cobro/qr')
        const data = (await res.json().catch(() => ({}))) as QrCobroInfo & ApiMessageResponse
        if (isCancelled?.()) return
        if (!res.ok) {
          throw new Error(data.message || data.error || 'Error al consultar el QR de cobro')
        }
        setQrInfo(data)
        if (data.idCuenta) {
          setIdCuentaQr(data.idCuenta)
        }
        if (data.vigenteHasta) {
          setVigenteHastaInput(data.vigenteHasta)
        }
      } catch (err: unknown) {
        if (isCancelled?.()) return
        const msg = err instanceof Error ? err.message : 'Error al obtener la información del QR de cobro'
        setErrorCargaQr(msg)
      } finally {
        if (!isCancelled?.()) {
          setCargandoQr(false)
        }
      }
    }, [])

    const fetchCuentas = useCallback(async (isCancelled?: () => boolean) => {
      setCargandoCuentas(true)
      try {
        const res = await apiFetch('/api/v1/cuentas-bancarias')
        const json = (await res.json().catch(() => ({}))) as
          | { data?: CuentaBancariaItem[] }
          | CuentaBancariaItem[]
        if (isCancelled?.()) return
        const lista = Array.isArray((json as { data?: CuentaBancariaItem[] })?.data)
          ? ((json as { data: CuentaBancariaItem[] }).data)
          : Array.isArray(json)
            ? json
            : []
        setCuentas(lista)
      } catch {
        if (!isCancelled?.()) {
          setCuentas([])
        }
      } finally {
        if (!isCancelled?.()) {
          setCargandoCuentas(false)
        }
      }
    }, [])

    useEffect(() => {
      let cancelado = false
      const isCancelled = () => cancelado

      fetchQr(isCancelled)
      fetchCuentas(isCancelled)

      return () => {
        cancelado = true
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    const abrirFormulario = () => {
      setMostrarFormQr(true)
      setArchivoQr(null)
      setErrorQr(null)
      setExitoQr(null)
      setIdCuentaQr(qrInfo?.idCuenta ?? '')
      setVigenteHastaInput(qrInfo?.vigenteHasta ?? '')
    }

    const motivoDeshabilitadoQr = (() => {
      if (guardandoQr) return 'Guardando…'
      if (!idCuentaQr) return 'Debes seleccionar la cuenta donde se acreditan los cobros'
      if (!qrInfo?.configurado && !archivoQr) return 'Debes seleccionar una imagen para el QR de cobro'
      return null
    })()

    const handleGuardarQr = async (e: React.FormEvent) => {
      e.preventDefault()
      if (guardandoQr) return
      if (!idCuentaQr) {
        setErrorQr('Debes seleccionar la cuenta donde se acreditan los cobros')
        return
      }
      if (!qrInfo?.configurado && !archivoQr) {
        setErrorQr('Debes seleccionar una imagen para el QR de cobro')
        return
      }

      setGuardandoQr(true)
      setErrorQr(null)
      setExitoQr(null)
      try {
        let dataUri: string | undefined = undefined
        if (archivoQr) {
          dataUri = await imagenADataUri(archivoQr, {
            maxLado: 1000,
            tipo: 'image/png',
          })
        }

        const bodyPayload: { imagen?: string; vigenteHasta: string; idCuenta: number } = {
          idCuenta: Number(idCuentaQr),
          vigenteHasta: vigenteHastaInput || '',
        }
        if (dataUri) {
          bodyPayload.imagen = dataUri
        }

        const res = await apiFetch('/api/v1/cobro/qr', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(bodyPayload),
        })

        const data = (await res.json().catch(() => ({}))) as ApiMessageResponse
        if (!res.ok) {
          throw new Error(data.message || data.error || 'Error al actualizar el QR de cobro')
        }

        setArchivoQr(null)
        setMostrarFormQr(false)
        setExitoQr('QR actualizado correctamente')
        await fetchQr()
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Error al guardar el QR de cobro'
        setErrorQr(msg)
      } finally {
        setGuardandoQr(false)
      }
    }

    return (
      <div className="space-y-3 text-xs">
        {/* Bloque de montos */}
        {proximoPago === null ? (
          <p className="text-emerald-700 dark:text-emerald-300 font-semibold">
            No hay saldo pendiente por cobrar
          </p>
        ) : (
          <div className="space-y-2">
            {proximoPago.cuotaNumero !== null && numCuotas !== null && (
              <div className="flex justify-end">
                <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300 font-bold text-[10px]">
                  Cuota {proximoPago.cuotaNumero} de {numCuotas}
                </span>
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 font-mono">
              <div className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-700">
                <span className="text-[10px] text-[#7d776f] dark:text-slate-400 block uppercase">
                  Capital
                </span>
                <span className="font-bold text-[#262422] dark:text-white">
                  Bs. {proximoPago.montoCapital.toFixed(2)}
                </span>
              </div>
              <div className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-700">
                <span className="text-[10px] text-[#7d776f] dark:text-slate-400 block uppercase">
                  Mora
                </span>
                <span className="font-bold text-[#262422] dark:text-white">
                  Bs. {proximoPago.moraAsociada.toFixed(2)}
                </span>
              </div>
              <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800">
                <span className="text-[10px] text-emerald-800 dark:text-emerald-300 block uppercase font-bold">
                  Total a cobrar
                </span>
                <span className="font-black text-emerald-700 dark:text-emerald-400">
                  Bs. {proximoPago.total.toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Bloque del QR */}
        {cargandoQr ? (
          <div className="p-4 flex items-center justify-center gap-2 text-xs text-[#7d776f] dark:text-slate-400">
            <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
            <span>Cargando QR de cobro…</span>
          </div>
        ) : errorCargaQr ? (
          <div className="p-2.5 rounded-xl bg-rose-100 dark:bg-rose-950/70 border border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200 flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-rose-600" />
            <span>{errorCargaQr}</span>
          </div>
        ) : qrInfo?.configurado && qrInfo.imagen ? (
          <div className="flex flex-col items-center gap-2.5">
            <div className="bg-white p-3 rounded-xl border border-[#cec8bc] dark:border-slate-700">
              <img
                src={qrInfo.imagen}
                alt="QR de cobro"
                className="max-w-[280px] max-h-[280px] w-full h-auto object-contain rounded-lg"
              />
            </div>
            <p className="text-[#5c5750] dark:text-slate-300 text-center">
              Escanea para realizar el cobro por QR de las expensas.
            </p>
            {qrInfo.vigenteHasta !== null && (
              <p className="text-[#5c5750] dark:text-slate-300 text-center">
                Vigente hasta{' '}
                <span className="font-mono font-bold text-[#262422] dark:text-white">
                  {qrInfo.vigenteHasta}
                </span>
              </p>
            )}
            {qrInfo.vencido && (
              <div className="w-full p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
                <span>
                  El QR está vencido: el copropietario verá un mensaje en lugar del QR. Sube uno nuevo.
                </span>
              </div>
            )}
          </div>
        ) : (
          <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-center flex items-center justify-center gap-1.5">
            <QrCode className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
            <span>Aún no hay un QR de cobro configurado.</span>
          </div>
        )}

        {/* Mensaje de éxito tras guardar */}
        {exitoQr && (
          <div className="p-2.5 rounded-xl bg-emerald-100 dark:bg-emerald-950/70 border border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-600" />
            <span>{exitoQr}</span>
          </div>
        )}

        {/* Controles de edición / rol */}
        {!cargandoQr && !errorCargaQr && (
          <>
            {qrInfo?.puedeEditar ? (
              <div className="space-y-3">
                {!mostrarFormQr && (
                  <div className="flex justify-center">
                    <button
                      type="button"
                      onClick={abrirFormulario}
                      className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>{qrInfo.configurado ? 'Cambiar QR' : 'Subir QR'}</span>
                    </button>
                  </div>
                )}

                {mostrarFormQr && (
                  <div className="pt-3 border-t border-[#cec8bc] dark:border-slate-700 space-y-2.5">
                    <form onSubmit={handleGuardarQr} className="space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block font-bold text-[#262422] dark:text-white mb-1">
                            Imagen del QR (PNG, JPG o WebP) {qrInfo.configurado ? '(opcional)' : '*'}
                          </label>
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            onChange={(e) => setArchivoQr(e.target.files?.[0] || null)}
                            className="w-full px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-700 text-xs text-[#262422] dark:text-white file:mr-2 file:py-1 file:px-2 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-emerald-600 file:text-white cursor-pointer"
                          />
                        </div>
                        <div>
                          <label className="block font-bold text-[#262422] dark:text-white mb-1">
                            Vigente hasta (opcional)
                          </label>
                          <input
                            type="date"
                            value={vigenteHastaInput}
                            onChange={(e) => setVigenteHastaInput(e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-700 text-xs text-[#262422] dark:text-white font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block font-bold text-[#262422] dark:text-white mb-1">
                          Cuenta donde se acreditan los cobros *
                        </label>
                        {cargandoCuentas ? (
                          <div className="px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-700 text-[#7d776f] flex items-center gap-1.5">
                            <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-600" />
                            <span>Cargando cuentas…</span>
                          </div>
                        ) : cuentas.length === 0 ? (
                          <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 text-[11px] text-amber-900 dark:text-amber-200">
                            No hay cuentas registradas en el sistema
                          </div>
                        ) : (
                          <select
                            value={idCuentaQr}
                            onChange={(e) =>
                              setIdCuentaQr(e.target.value === '' ? '' : Number(e.target.value))
                            }
                            className="w-full px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-700 text-xs text-[#262422] dark:text-white font-medium cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-500"
                          >
                            <option value="">Selecciona la cuenta</option>
                            {cuentas.map((c) => (
                              <option key={`cuenta-qr-${c.idCuenta}`} value={c.idCuenta}>
                                {c.banco} - {c.numeroCuenta}
                              </option>
                            ))}
                          </select>
                        )}
                      </div>

                      {errorQr && (
                        <div className="p-2.5 rounded-xl bg-rose-100 dark:bg-rose-950/70 border border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200 flex items-center gap-1.5">
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-rose-600" />
                          <span>{errorQr}</span>
                        </div>
                      )}

                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setMostrarFormQr(false)
                            setErrorQr(null)
                            setArchivoQr(null)
                          }}
                          disabled={guardandoQr}
                          className="px-3 py-1.5 rounded-xl font-semibold text-[#5c5750] dark:text-slate-400 hover:bg-[#ded8cc] dark:hover:bg-slate-800 cursor-pointer disabled:opacity-50"
                        >
                          Cancelar
                        </button>
                        <button
                          type="submit"
                          disabled={Boolean(motivoDeshabilitadoQr)}
                          title={motivoDeshabilitadoQr || 'Guardar QR'}
                          className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {guardandoQr ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              <span>Guardando…</span>
                            </>
                          ) : (
                            <span>Guardar QR</span>
                          )}
                        </button>
                      </div>
                    </form>
                    <p className="text-[11px] text-[#7d776f] dark:text-slate-400">
                      El QR es único para todo el edificio: al guardarlo, todos los departamentos verán el más reciente.
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-[11px] text-[#7d776f] dark:text-slate-400 text-center">
                Solo el Administrador puede cambiar el QR.
              </p>
            )}
          </>
        )}

        {/* Texto informativo fijo debajo */}
        <p className="text-[11px] text-[#7d776f] dark:text-slate-400 text-center pt-1 border-t border-[#cec8bc]/60 dark:border-slate-700/60">
          Este es el QR que verá el copropietario para pagar. El pago lo registra el copropietario al enviar su comprobante.
        </p>
      </div>
    )
  }
)

QrCobroAdminPanel.displayName = 'QrCobroAdminPanel'
