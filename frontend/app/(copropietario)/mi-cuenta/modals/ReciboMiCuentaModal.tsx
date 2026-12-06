// frontend/app/(copropietario)/mi-cuenta/modals/ReciboMiCuentaModal.tsx
'use client'

import React, { useEffect, useState } from 'react'
import { ShieldCheck, X, Printer, Loader2, AlertCircle } from 'lucide-react'
import { apiFetch } from '@/lib/api'
import { fechaSolo, fechaBolivia, formatearPeriodoMesAnio } from '@/lib/fecha'
import { ReciboMiCuenta } from '../types'

interface ReciboMiCuentaModalProps {
  idExpensa: number | null
  onClose: () => void
}

export const ReciboMiCuentaModal: React.FC<ReciboMiCuentaModalProps> = React.memo(
  ({ idExpensa, onClose }) => {
    const [recibo, setRecibo] = useState<ReciboMiCuenta | null>(null)
    const [cargando, setCargando] = useState(false)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
      if (!idExpensa) return

      let cancelado = false
      setCargando(true)
      setError(null)
      setRecibo(null)

      ;(async () => {
        try {
          const res = await apiFetch(`/api/v1/mi-cuenta/${idExpensa}/recibo`)
          const data = await res.json().catch(() => ({}))
          if (cancelado) return

          if (!res.ok) {
            setError(data?.message || data?.error || 'No se pudo cargar el recibo')
            setCargando(false)
            return
          }

          setRecibo(data as ReciboMiCuenta)
        } catch (err: unknown) {
          if (cancelado) return
          const msg = err instanceof Error ? err.message : 'Error de conexión al cargar el recibo'
          setError(msg)
        } finally {
          if (!cancelado) setCargando(false)
        }
      })()

      return () => {
        cancelado = true
      }
    }, [idExpensa])

    if (!idExpensa) return null

    const motivoDeshabilitado = cargando
      ? 'Cargando recibo…'
      : error
        ? error
        : !recibo
          ? 'El recibo aún no está disponible'
          : undefined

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
                  }
                `,
                }}
              />

              {/* Membrete */}
              <div className="border-b-2 border-slate-800 pb-3 flex flex-col sm:flex-row justify-between items-start gap-2 text-black">
                <div>
                  <h2 className="text-base font-black tracking-tight text-black">Edificio XYZ</h2>
                  <div className="text-xs font-bold text-black mt-0.5">
                    Recibo oficial de caja — Expensas comunes
                  </div>
                </div>
                <div className="sm:text-right text-xs space-y-0.5">
                  <div className="font-mono font-bold text-black">{recibo.numeroRecibo}</div>
                  <div className="text-slate-700">
                    Período: {formatearPeriodoMesAnio(recibo.expensa.periodo)}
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

              {/* Datos de Propietario y Unidad */}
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
                    <span className="italic text-slate-600">Sin propietario asignado</span>
                  )}
                </div>
                <div>
                  <span className="text-slate-600 block text-[10px] uppercase font-bold">
                    Unidad
                  </span>
                  <div className="font-bold text-black">
                    Dpto {recibo.departamento.numero}
                    {recibo.departamento.piso !== null && ` — Piso ${recibo.departamento.piso}`}
                    {recibo.departamento.tipo && ` — ${recibo.departamento.tipo}`}
                    {recibo.departamento.areaM2 !== null && ` (${recibo.departamento.areaM2} m²)`}
                  </div>
                </div>
              </div>

              {/* Liquidación */}
              <div className="border border-slate-300 rounded-xl p-3.5 space-y-1.5 text-xs text-black">
                <div className="text-[10px] font-bold text-slate-600 uppercase pb-1 border-b border-slate-200">
                  Liquidación de la expensa
                </div>
                {recibo.expensa.montoBase !== null && (
                  <div className="flex justify-between">
                    <span>Concepto base</span>
                    <span className="font-mono">Bs. {recibo.expensa.montoBase.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Agua</span>
                  <span className="font-mono">Bs. {recibo.expensa.montoAgua.toFixed(2)}</span>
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
                  <span className="font-mono">Bs. {recibo.expensa.monto.toFixed(2)}</span>
                </div>
              </div>

              {/* Pagos registrados */}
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
                          <th className="py-1.5 pr-2 text-right">Capital</th>
                          <th className="py-1.5 pr-2 text-right">Mora</th>
                          <th className="py-1.5 text-right">Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {recibo.pagos.map((p) => (
                          <tr key={p.idPago} className="border-b border-slate-200 last:border-b-0">
                            <td className="py-1.5 pr-2 font-mono">{p.orden}</td>
                            <td className="py-1.5 pr-2 font-mono whitespace-nowrap">
                              {fechaBolivia(p.fechaPago)}
                            </td>
                            <td className="py-1.5 pr-2">{p.metodoPago || '—'}</td>
                            <td className="py-1.5 pr-2 font-mono">{p.referenciaQr || '—'}</td>
                            <td className="py-1.5 pr-2">
                              {p.pagador ? p.pagador.nombreCompleto : 'Sin registrar'}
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

              {/* Anticipos aplicados */}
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
                            <td className="py-1.5 pr-2">{a.metodoPago || '—'}</td>
                            <td className="py-1.5 pr-2">
                              {a.pagador ? a.pagador.nombreCompleto : 'Sin registrar'}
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

              {/* Plan de cobro */}
              {recibo.planCobro && (
                <div className="bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs text-black flex flex-wrap justify-between gap-2">
                  <span className="font-semibold">
                    {recibo.planCobro.modalidad === 'TOTAL'
                      ? 'Pago total'
                      : `Pago en ${recibo.planCobro.numCuotas} cuotas — ${recibo.planCobro.cuotasPagadas} de ${recibo.planCobro.numCuotas} pagadas`}
                  </span>
                  <span className="font-mono">Método: {recibo.planCobro.metodo}</span>
                </div>
              )}

              {/* Resumen */}
              <div className="border border-slate-300 rounded-xl p-3.5 space-y-1.5 text-xs text-black">
                <div className="flex justify-between">
                  <span>Capital pagado</span>
                  <span className="font-mono">Bs. {recibo.totales.capitalPagado.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Mora pagada</span>
                  <span className="font-mono">Bs. {recibo.totales.moraPagada.toFixed(2)}</span>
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
                  <span className="font-mono">Bs. {recibo.totales.totalCobrado.toFixed(2)}</span>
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
                      Mora a la fecha {fechaSolo(recibo.fechaReferencia)} ({recibo.totales.mesesMora}{' '}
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

              {/* Pie */}
              <div className="pt-4 flex justify-end text-[11px] text-slate-600 font-mono">
                Emitido el {fechaSolo(recibo.fechaReferencia)}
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

ReciboMiCuentaModal.displayName = 'ReciboMiCuentaModal'
