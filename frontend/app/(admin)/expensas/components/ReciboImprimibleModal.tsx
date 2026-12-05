// frontend/app/(admin)/expensas/components/ReciboImprimibleModal.tsx
'use client'

import React, { useEffect, useState } from 'react'
import { ShieldCheck, X, Printer, Loader2, AlertCircle } from 'lucide-react'
import {
  ExpensaItem,
  formatPeriodoEspanol,
  ReciboExpensa,
  ReciboPago,
} from '../types'
import { fechaSolo, fechaBolivia } from '@/lib/fecha'
import { apiFetch } from '@/lib/api'

interface ReciboImprimibleModalProps {
  selectedReceipt: ExpensaItem | null
  onClose: () => void
}

type EstadoComprobante = 'cargando' | 'ok' | 'error'

export const ReciboImprimibleModal: React.FC<ReciboImprimibleModalProps> = React.memo(
  ({ selectedReceipt, onClose }) => {
    const [recibo, setRecibo] = useState<ReciboExpensa | null>(null)
    const [cargando, setCargando] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [comprobantes, setComprobantes] = useState<Record<number, string>>({})
    const [estadosComprobante, setEstadosComprobante] = useState<
      Record<number, EstadoComprobante>
    >({})

    const idExpensa = selectedReceipt?.idExpensa

    useEffect(() => {
      if (!selectedReceipt) return

      const idNum = Number(idExpensa)
      if (!Number.isInteger(idNum) || idNum <= 0) {
        setRecibo(null)
        setCargando(false)
        setError('No se pudo identificar la expensa')
        setComprobantes({})
        setEstadosComprobante({})
        return
      }

      let cancelado = false
      setCargando(true)
      setError(null)
      setRecibo(null)
      setComprobantes({})
      setEstadosComprobante({})

      ;(async () => {
        try {
          const res = await apiFetch(`/api/v1/expensas/${idNum}/recibo`)
          const data = await res.json().catch(() => ({}))
          if (cancelado) return

          if (!res.ok) {
            setError(
              data?.message || data?.error || 'No se pudo cargar el recibo'
            )
            setCargando(false)
            return
          }

          const reciboData = data as ReciboExpensa
          setRecibo(reciboData)
          setCargando(false)

          const pagosConComp = (reciboData.pagos || []).filter(
            (p: ReciboPago) => p.tieneComprobante === true
          )

          for (const p of pagosConComp) {
            if (cancelado) return
            setEstadosComprobante((prev) => ({
              ...prev,
              [p.idPago]: 'cargando',
            }))
            try {
              const resComp = await apiFetch(
                `/api/v1/cobro/comprobante/${p.idPago}`
              )
              const compData = await resComp.json().catch(() => ({}))
              if (cancelado) return

              if (resComp.ok && typeof compData?.imagen === 'string' && compData.imagen) {
                setComprobantes((prev) => ({
                  ...prev,
                  [p.idPago]: compData.imagen,
                }))
                setEstadosComprobante((prev) => ({
                  ...prev,
                  [p.idPago]: 'ok',
                }))
              } else {
                setEstadosComprobante((prev) => ({
                  ...prev,
                  [p.idPago]: 'error',
                }))
              }
            } catch {
              if (cancelado) return
              setEstadosComprobante((prev) => ({
                ...prev,
                [p.idPago]: 'error',
              }))
            }
          }
        } catch {
          if (cancelado) return
          setError('Error de conexión al cargar el recibo')
          setCargando(false)
        }
      })()

      return () => {
        cancelado = true
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selectedReceipt?.idExpensa])

    if (!selectedReceipt) return null

    const motivoDeshabilitado = cargando
      ? 'Cargando recibo…'
      : error
        ? error
        : !recibo
          ? 'El recibo aún no está disponible'
          : undefined

    const pagosConComprobante = recibo
      ? recibo.pagos.filter((p) => p.tieneComprobante === true)
      : []

    return (
      <div className="recibo-overlay fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
        <div className="recibo-card bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 w-full max-w-2xl rounded-2xl shadow-2xl p-6 space-y-4 max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-200 text-[#262422] dark:text-slate-100">
          {/* Encabezado del modal (no se imprime) */}
          <div className="no-print flex items-center justify-between border-b border-[#cec8bc] dark:border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
              <h3 className="font-black text-base uppercase tracking-tight">
                Recibo Oficial de Caja — Expensas
              </h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white p-1 cursor-pointer"
              title="Cerrar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {cargando && (
            <div className="flex items-center justify-center gap-2 py-10 text-sm text-[#5c5750] dark:text-slate-300">
              <Loader2 className="w-5 h-5 animate-spin text-emerald-600" />
              <span>Cargando recibo…</span>
            </div>
          )}

          {!cargando && error && (
            <div className="p-4 rounded-xl bg-rose-100 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          {!cargando && !error && recibo && (
            <div
              id="area-impresion"
              className="p-6 rounded-2xl bg-white text-black border border-slate-300 space-y-4 shadow-sm"
            >
              <style
                dangerouslySetInnerHTML={{
                  __html: `
                  @media print {
                    body * { visibility: hidden !important; }
                    #area-impresion, #area-impresion * { visibility: visible !important; color: #000 !important; }
                    #area-impresion { position: absolute !important; left: 0 !important; top: 0 !important; width: 100% !important; background: #fff !important; color: #000 !important; border: none !important; box-shadow: none !important; }
                    .no-print { display: none !important; }
                    .recibo-overlay { position: static !important; background: #fff !important; overflow: visible !important; }
                    .recibo-card { max-height: none !important; overflow: visible !important; box-shadow: none !important; border: none !important; }
                    .comprobante-item { break-inside: avoid; page-break-inside: avoid; }
                  }
                `,
                }}
              />

              {/* 1. Membrete */}
              <div className="border-b-2 border-slate-800 pb-3 flex flex-col sm:flex-row justify-between items-start gap-2 text-black">
                <div>
                  <h2 className="text-base font-black tracking-tight text-black">
                    Edificio XYZ
                  </h2>
                  <div className="text-xs font-bold text-black mt-0.5">
                    Recibo oficial de caja — Expensas comunes
                  </div>
                </div>
                <div className="sm:text-right text-xs space-y-0.5">
                  <div className="font-mono font-bold text-black">
                    {recibo.numeroRecibo}
                  </div>
                  <div className="text-slate-700">
                    Período: {formatPeriodoEspanol(recibo.expensa.periodo)}
                  </div>
                  <div className="text-slate-700 font-mono">
                    Vencimiento: {fechaSolo(recibo.expensa.fechaVencimiento)}
                  </div>
                  <div>
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        recibo.estadoCobro === 'Pagado'
                          ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                          : 'bg-amber-100 text-amber-900 border-amber-300'
                      }`}
                    >
                      {recibo.estadoCobro}
                    </span>
                  </div>
                </div>
              </div>

              {/* 2. Datos de Propietario y Unidad */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-300 text-xs text-black">
                <div>
                  <span className="text-slate-600 block text-[10px] uppercase font-bold">
                    Propietario
                  </span>
                  {recibo.propietario ? (
                    <div className="font-bold text-black">
                      {recibo.propietario.nombreCompleto}
                      {recibo.propietario.ciNit && (
                        <span className="block text-[11px] font-mono font-normal text-slate-700">
                          CI/NIT: {recibo.propietario.ciNit}
                        </span>
                      )}
                    </div>
                  ) : (
                    <span className="italic text-slate-600">
                      Sin propietario asignado
                    </span>
                  )}
                </div>
                <div>
                  <span className="text-slate-600 block text-[10px] uppercase font-bold">
                    Unidad
                  </span>
                  <div className="font-bold text-black">
                    Dpto {recibo.departamento.numero}
                    {recibo.departamento.piso !== null &&
                      ` — Piso ${recibo.departamento.piso}`}
                    {recibo.departamento.tipo &&
                      ` — ${recibo.departamento.tipo}`}
                    {recibo.departamento.areaM2 !== null &&
                      ` (${recibo.departamento.areaM2} m²)`}
                  </div>
                </div>
              </div>

              {/* 3. Liquidación de la expensa */}
              <div className="border border-slate-300 rounded-xl p-3.5 space-y-1.5 text-xs text-black">
                <div className="text-[10px] font-bold text-slate-600 uppercase pb-1 border-b border-slate-200">
                  Liquidación de la expensa
                </div>
                {recibo.expensa.montoBase !== null && (
                  <div className="flex justify-between">
                    <span>Concepto base</span>
                    <span className="font-mono">
                      Bs. {recibo.expensa.montoBase.toFixed(2)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Agua</span>
                  <span className="font-mono">
                    Bs. {recibo.expensa.montoAgua.toFixed(2)}
                  </span>
                </div>
                {recibo.expensa.extras.map((ex, i) => (
                  <div key={`extra-${i}`} className="flex justify-between">
                    <span>
                      Extra: {ex.concepto}
                      {ex.descripcion ? ` (${ex.descripcion})` : ''}
                    </span>
                    <span className="font-mono">Bs. {ex.monto.toFixed(2)}</span>
                  </div>
                ))}
                <div className="flex justify-between pt-1.5 border-t border-slate-300 font-bold">
                  <span>Total de la expensa</span>
                  <span className="font-mono">
                    Bs. {recibo.expensa.monto.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* 4. Pagos registrados */}
              <div className="border border-slate-300 rounded-xl p-3.5 space-y-2 text-xs text-black">
                <div className="text-[10px] font-bold text-slate-600 uppercase">
                  Pagos registrados
                </div>
                {recibo.pagos.length === 0 ? (
                  recibo.anticipos.length === 0 ? (
                    <p className="text-slate-600 italic py-2">
                      Esta expensa aún no tiene pagos registrados.
                    </p>
                  ) : null
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-[11px] border-collapse">
                      <thead>
                        <tr className="border-b border-slate-300 text-left text-slate-700">
                          <th className="py-1.5 pr-2">N.º</th>
                          <th className="py-1.5 pr-2">Fecha</th>
                          <th className="py-1.5 pr-2">Método</th>
                          <th className="py-1.5 pr-2">N.º comp.</th>
                          <th className="py-1.5 pr-2">Pagado por</th>
                          <th className="py-1.5 pr-2">Registrado por</th>
                          <th className="py-1.5 pr-2 text-right">Capital</th>
                          <th className="py-1.5 pr-2 text-right">Mora</th>
                          <th className="py-1.5 text-right">Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {recibo.pagos.map((p) => (
                          <tr
                            key={p.idPago}
                            className="border-b border-slate-200 last:border-b-0"
                          >
                            <td className="py-1.5 pr-2 font-mono">{p.orden}</td>
                            <td className="py-1.5 pr-2 font-mono whitespace-nowrap">
                              {fechaBolivia(p.fechaPago)}
                            </td>
                            <td className="py-1.5 pr-2">
                              {p.metodoPago || '—'}
                            </td>
                            <td className="py-1.5 pr-2 font-mono">
                              {p.referenciaQr || '—'}
                            </td>
                            <td className="py-1.5 pr-2">
                              {p.pagador
                                ? p.pagador.nombreCompleto
                                : 'Sin registrar'}
                            </td>
                            <td className="py-1.5 pr-2">
                              {p.registradoPor || '—'}
                            </td>
                            <td className="py-1.5 pr-2 text-right font-mono whitespace-nowrap">
                              Bs. {p.montoPagado.toFixed(2)}
                            </td>
                            <td className="py-1.5 pr-2 text-right font-mono whitespace-nowrap">
                              Bs. {p.interesPagado.toFixed(2)}
                            </td>
                            <td className="py-1.5 text-right font-mono font-bold whitespace-nowrap">
                              Bs. {p.total.toFixed(2)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* 4b. Anticipos aplicados */}
              {recibo.anticipos.length > 0 && (
                <div className="border border-slate-300 rounded-xl p-3.5 space-y-2 text-xs text-black">
                  <div className="text-[10px] font-bold text-slate-600 uppercase">
                    Anticipos aplicados
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-[11px] border-collapse">
                      <thead>
                        <tr className="border-b border-slate-300 text-left text-slate-700">
                          <th className="py-1.5 pr-2">Fecha</th>
                          <th className="py-1.5 pr-2">Método</th>
                          <th className="py-1.5 pr-2">Pagado por</th>
                          <th className="py-1.5 text-right">Monto aplicado</th>
                        </tr>
                      </thead>
                      <tbody>
                        {recibo.anticipos.map((a, idx) => (
                          <tr
                            key={`ant-${a.idPago ?? 'na'}-${idx}`}
                            className="border-b border-slate-200 last:border-b-0"
                          >
                            <td className="py-1.5 pr-2 font-mono whitespace-nowrap">
                              {a.fechaPago ? fechaBolivia(a.fechaPago) : '—'}
                            </td>
                            <td className="py-1.5 pr-2">
                              {a.metodoPago || '—'}
                            </td>
                            <td className="py-1.5 pr-2">
                              {a.pagador
                                ? a.pagador.nombreCompleto
                                : 'Sin registrar'}
                            </td>
                            <td className="py-1.5 text-right font-mono font-bold whitespace-nowrap">
                              Bs. {a.monto.toFixed(2)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* 5. Plan de cobro */}
              {recibo.planCobro && (
                <div className="bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs text-black flex flex-wrap justify-between gap-2">
                  <span className="font-semibold">
                    {recibo.planCobro.modalidad === 'TOTAL'
                      ? 'Pago total'
                      : `Pago en ${recibo.planCobro.numCuotas} cuotas — ${recibo.planCobro.cuotasPagadas} de ${recibo.planCobro.numCuotas} pagadas`}
                  </span>
                  <span className="font-mono">
                    Método: {recibo.planCobro.metodo}
                  </span>
                </div>
              )}

              {/* 6. Resumen */}
              <div className="border border-slate-300 rounded-xl p-3.5 space-y-1.5 text-xs text-black">
                <div className="flex justify-between">
                  <span>Capital pagado</span>
                  <span className="font-mono">
                    Bs. {recibo.totales.capitalPagado.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Mora pagada</span>
                  <span className="font-mono">
                    Bs. {recibo.totales.moraPagada.toFixed(2)}
                  </span>
                </div>
                {recibo.totales.anticipoAplicado > 0 && (
                  <div className="flex justify-between">
                    <span>Anticipo aplicado</span>
                    <span className="font-mono">
                      Bs. {recibo.totales.anticipoAplicado.toFixed(2)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between py-1.5 text-sm font-black border-t-2 border-slate-900">
                  <span>TOTAL PAGADO</span>
                  <span className="font-mono">
                    Bs. {recibo.totales.totalCobrado.toFixed(2)}
                  </span>
                </div>

                <div className="pt-2 border-t border-slate-300 space-y-1">
                  <div className="flex justify-between">
                    <span>Capital pendiente</span>
                    <span className="font-mono">
                      Bs. {recibo.totales.capitalPendiente.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>
                      Mora a la fecha {fechaSolo(recibo.fechaReferencia)} (
                      {recibo.totales.mesesMora}{' '}
                      {recibo.totales.mesesMora === 1 ? 'mes' : 'meses'})
                    </span>
                    <span className="font-mono">
                      Bs. {recibo.totales.moraCalculada.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between font-bold pt-1 border-t border-slate-200">
                    <span>Total adeudado</span>
                    <span className="font-mono">
                      Bs. {recibo.totales.totalAdeudado.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>

              {/* 7. Comprobantes de pago */}
              {pagosConComprobante.length > 0 && (
                <div className="border border-slate-300 rounded-xl p-3.5 space-y-3 text-xs text-black">
                  <div className="text-[10px] font-bold text-slate-600 uppercase">
                    Comprobantes de pago
                  </div>
                  <div className="space-y-3">
                    {pagosConComprobante.map((p) => {
                      const estadoComp = estadosComprobante[p.idPago]
                      const imgSrc = comprobantes[p.idPago]
                      const fechaPagoFmt = fechaBolivia(p.fechaPago)
                      return (
                        <div
                          key={`comp-${p.idPago}`}
                          className="comprobante-item border border-slate-200 rounded-lg p-2.5 space-y-1.5 text-center"
                        >
                          {estadoComp === 'cargando' && (
                            <div className="flex items-center justify-center gap-1.5 py-4 text-slate-600">
                              <Loader2 className="w-4 h-4 animate-spin" />
                              <span>Cargando comprobante…</span>
                            </div>
                          )}
                          {estadoComp === 'error' && (
                            <div className="py-3 text-rose-700">
                              No se pudo cargar el comprobante
                            </div>
                          )}
                          {imgSrc && (
                            <>
                              <img
                                src={imgSrc}
                                alt={`Comprobante del pago N.º ${p.orden} del ${fechaPagoFmt}`}
                                className="max-w-full max-h-96 mx-auto object-contain rounded"
                              />
                              <p className="text-[11px] text-slate-700 font-mono">
                                Pago N.º {p.orden} — {fechaPagoFmt}
                              </p>
                            </>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* 8. Firma y pie */}
              <div className="pt-8 flex flex-col sm:flex-row justify-between items-end gap-4 text-xs text-black">
                <div className="w-64 text-center">
                  <div className="border-t border-slate-800 pt-1 font-semibold">
                    Firma y sello de la administración
                  </div>
                </div>
                <div className="text-[11px] text-slate-600 font-mono">
                  Emitido el {fechaSolo(recibo.fechaReferencia)}
                </div>
              </div>

              {/* 9. Nota administrativa */}
              <div className="text-[10px] text-slate-700 bg-amber-50 p-2.5 rounded-xl border border-amber-200">
                ℹ️ Nota administrativa: La administración no administra ni
                percibe alquileres (relación privada entre inquilino y
                propietario) ni consumos de medidores individuales
                (ELFEC/Agua).
              </div>
            </div>
          )}

          {/* Pie del modal (no se imprime) */}
          <div className="no-print flex justify-end gap-2 border-t border-[#cec8bc] dark:border-slate-800 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800 cursor-pointer"
            >
              Cerrar
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              disabled={Boolean(motivoDeshabilitado)}
              title={motivoDeshabilitado || 'Imprimir recibo'}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white shadow-md cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Printer className="w-4 h-4" />
              Imprimir recibo
            </button>
          </div>
        </div>
      </div>
    )
  }
)

ReciboImprimibleModal.displayName = 'ReciboImprimibleModal'
