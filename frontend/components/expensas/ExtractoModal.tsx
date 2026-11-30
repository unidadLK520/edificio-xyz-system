// frontend/components/expensas/ExtractoModal.tsx
// Modal de Extracto de Gastos Comunes y composición de la expensa
'use client'

import React from 'react'
import { FileText, X, Printer } from 'lucide-react'
import { fechaSolo } from '@/lib/fecha'
import { ExpensaItem, TipoDepartamento, DepartamentoOpcion } from './types'
import { formatPeriodoEspanol } from './utils'
import ExtractoDetalle from './ExtractoDetalle'

interface ExtractoModalProps {
  isOpen: boolean
  selectedExtracto: ExpensaItem | null
  onClose: () => void
  periodoExtracto: string
  gastosTotalesEdificioPeriodo: number
  tiposDepartamento: TipoDepartamento[]
  departamentosList: DepartamentoOpcion[]
}

export default function ExtractoModal({
  isOpen,
  selectedExtracto,
  onClose,
  periodoExtracto,
  gastosTotalesEdificioPeriodo,
  tiposDepartamento,
  departamentosList
}: ExtractoModalProps) {
  if (!isOpen) return null

  const titulo = selectedExtracto
    ? `Extracto de Expensa — Departamento ${selectedExtracto.departamento?.numero || selectedExtracto.idDepartamento}`
    : 'Extracto General de Gastos Comunes — Edificio XYZ'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 w-full max-w-2xl rounded-2xl shadow-2xl p-6 space-y-4 max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between border-b border-[#cec8bc] dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 rounded-xl">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-[#262422] dark:text-white">{titulo}</h3>
              <p className="text-xs text-[#7d776f] dark:text-slate-400">
                Composición y liquidación analítica de los rubros comunes que financia la expensa.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="no-print text-[#7d776f] hover:text-[#262422] dark:hover:text-white p-1 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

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
                  #area-impresion { position: absolute !important; left: 0 !important; top: 0 !important; width: 100% !important; background: #fff !important; color: #000 !important; }
                  .no-print { display: none !important; }
                }
              `
            }}
          />

          <div className="border-b-2 border-slate-800 pb-3 flex justify-between items-start text-black">
            <div>
              <h2 className="text-base font-black tracking-tight text-black">Edificio XYZ</h2>
              <div className="text-xs font-bold text-black mt-1">
                {selectedExtracto
                  ? `Extracto de Expensa — Departamento ${selectedExtracto.departamento?.numero || selectedExtracto.idDepartamento}`
                  : 'Extracto General de Gastos Comunes'}
              </div>
            </div>
            <div className="text-right text-xs">
              <div className="font-mono font-bold text-black uppercase">Liquidación de Expensas</div>
              {periodoExtracto && (
                <div className="font-mono text-slate-700">
                  Período: {formatPeriodoEspanol(periodoExtracto)}
                </div>
              )}
              <div className="text-[11px] text-slate-600">Emisión: {fechaSolo(new Date())}</div>
            </div>
          </div>

          <div className="bg-slate-50 p-4 rounded-xl border border-slate-300 text-xs space-y-2.5 text-black">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-center sm:text-left">
              {periodoExtracto && (
                <div>
                  <span className="text-slate-600 text-[10px] uppercase font-bold block">Período</span>
                  <span className="font-bold text-black">{formatPeriodoEspanol(periodoExtracto)}</span>
                </div>
              )}
              {gastosTotalesEdificioPeriodo > 0 && (
                <div>
                  <span className="text-slate-600 text-[10px] uppercase font-bold block">
                    Total emitido en el período
                  </span>
                  <span className="font-bold font-mono text-black">
                    Bs {gastosTotalesEdificioPeriodo.toLocaleString('es-BO', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              )}
              <div>
                <span className="text-slate-600 text-[10px] uppercase font-bold block">Unidad</span>
                <span className="font-bold text-black">
                  {selectedExtracto
                    ? `Dpto ${selectedExtracto.departamento?.numero || selectedExtracto.idDepartamento}${
                        selectedExtracto.departamento?.tipologia
                          ? ` (${selectedExtracto.departamento.tipologia})`
                          : ''
                      }`
                    : 'Edificio Completo'}
                </span>
              </div>
            </div>

            {selectedExtracto &&
              (() => {
                const capitalLiquidado = Number(selectedExtracto.monto || 0)
                const saldoTotal = Number(selectedExtracto.saldoPendiente || 0)
                const moraCalculada = Number(
                  selectedExtracto.moraCalculada ??
                    (saldoTotal > capitalLiquidado ? saldoTotal - capitalLiquidado : 0)
                )
                const esPagada = selectedExtracto.estado === 'Pagado' || saldoTotal <= 0
                const totalAPagar = saldoTotal > 0 ? saldoTotal : capitalLiquidado + moraCalculada

                return (
                  <div className="border-t border-slate-300 pt-2 flex flex-wrap justify-between items-center text-[11px] gap-2 text-black">
                    <span>
                      <strong className="text-black">Propietario:</strong>{' '}
                      {selectedExtracto.propietarioNombre || '—'}
                    </span>
                    <span>
                      <strong className="text-black">Ocupante:</strong>{' '}
                      {selectedExtracto.inquilinoNombre || '—'}
                    </span>
                    {selectedExtracto.departamento?.areaM2 ? (
                      <span>
                        <strong className="text-black">Superficie:</strong>{' '}
                        <span className="font-mono font-bold text-black">
                          {selectedExtracto.departamento.areaM2} m²
                        </span>
                      </span>
                    ) : null}
                    <span>
                      <strong className="text-black">
                        {esPagada ? 'Total Liquidado:' : 'Total a Pagar:'}
                      </strong>{' '}
                      <span className="font-mono font-bold text-black text-xs">
                        Bs{' '}
                        {(esPagada ? capitalLiquidado : totalAPagar).toLocaleString('es-BO', {
                          minimumFractionDigits: 2
                        })}
                      </span>
                    </span>
                  </div>
                )
              })()}
          </div>

          <ExtractoDetalle
            selectedExtracto={selectedExtracto}
            gastosTotalesEdificioPeriodo={gastosTotalesEdificioPeriodo}
          />

          {tiposDepartamento.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-center text-xs bg-slate-50 p-2.5 rounded-xl border border-slate-300 text-black">
              {tiposDepartamento.map((tipo) => {
                const area =
                  tipo.areaM2 ??
                  departamentosList.find(
                    (d) => d.tipologia?.toLowerCase() === tipo.nombre.toLowerCase() && d.areaM2
                  )?.areaM2
                return (
                  <div key={tipo.idTipo}>
                    <span className="text-[10px] text-slate-500 uppercase font-bold block">
                      {tipo.nombre}
                      {area ? ` (${area} m²)` : ''}
                    </span>
                    <span className="font-mono font-bold text-black">
                      Bs.{' '}
                      {Number(tipo.montoExpensa).toLocaleString('es-BO', { minimumFractionDigits: 2 })}{' '}
                      base
                    </span>
                  </div>
                )
              })}
            </div>
          )}

          <div className="pt-6 flex justify-end">
            <div className="w-48 border-t border-slate-400 pt-1 text-center text-xs text-slate-700 font-bold">
              Firma
            </div>
          </div>
        </div>

        <div className="no-print flex justify-end gap-2 pt-2 border-t border-[#cec8bc] dark:border-slate-800">
          <button
            onClick={onClose}
            className="no-print px-4 py-2 rounded-xl text-xs font-bold text-[#5c5750] dark:text-slate-400 hover:bg-[#ded8cc] dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            Cerrar
          </button>
          <button
            onClick={() => window.print()}
            className="no-print flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white transition-all shadow-md cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            Imprimir Extracto
          </button>
        </div>
      </div>
    </div>
  )
}
