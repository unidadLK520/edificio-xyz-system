// frontend/app/(admin)/expensas/components/TarifarioTab.tsx
'use client'

import React from 'react'
import { Calculator, Printer } from 'lucide-react'
import { ExpensaItem } from '../types'

interface TarifarioTabProps {
  tiposDepartamento: Array<{
    idTipo: number
    nombre: string
    montoExpensa: number
    areaM2: number | null
  }>
  expensas: ExpensaItem[]
  totalFacturado: number
  hasActiveModal: boolean
  onSelectExtracto: (item: ExpensaItem) => void
}

export const TarifarioTab: React.FC<TarifarioTabProps> = React.memo(({
  tiposDepartamento,
  expensas,
  totalFacturado,
  hasActiveModal,
  onSelectExtracto,
}) => {
  return (
    <div id={!hasActiveModal ? 'area-impresion' : undefined} className="space-y-6">
      <style
        dangerouslySetInnerHTML={{
          __html: `
          @media print {
            body * { visibility: hidden !important; }
            #area-impresion, #area-impresion * { visibility: visible !important; color: #000 !important; }
            #area-impresion { position: absolute !important; left: 0 !important; top: 0 !important; width: 100% !important; background: #fff !important; color: #000 !important; }
            .no-print { display: none !important; }
          }
        `,
        }}
      />
      {/* Banner Explicativo */}
      <div className="p-4 sm:p-5 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/50 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Calculator className="w-5 h-5 text-blue-700 dark:text-blue-400" />
            <h3 className="font-black text-blue-950 dark:text-blue-200 text-sm sm:text-base">
              Matriz Arancelaria: ¿Cuánto se cobra a cada departamento?
            </h3>
          </div>
          <p className="text-xs text-blue-800 dark:text-blue-300 mt-1">
            El monto base de expensas proviene del tipo asignado al departamento, más el monto de consumo de agua registrado para el período.
          </p>
        </div>
        <div className="flex items-center gap-2 no-print">
          <button
            onClick={() => window.print()}
            className="px-3.5 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold transition-all shadow-sm flex items-center gap-1.5 cursor-pointer no-print"
          >
            <Printer className="w-4 h-4" />
            Imprimir Cuadro Tarifario
          </button>
        </div>
      </div>

      {/* Tarjetas Resumen por Tipología */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {tiposDepartamento.length === 0 ? (
          <div className="col-span-full p-6 text-center text-xs text-[#7d776f]">
            Cargando tipos de departamento...
          </div>
        ) : (
          tiposDepartamento.map((tipo) => (
            <div
              key={tipo.idTipo}
              className="p-4 sm:p-5 rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 shadow-sm space-y-3"
            >
              <div className="flex justify-between items-center">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300">
                  {tipo.nombre}{tipo.areaM2 ? ` (${tipo.areaM2} m²)` : ''}
                </span>
                <span className="text-xs text-[#7d776f] font-mono font-bold">Base Estándar</span>
              </div>
              <div>
                <div className="text-2xl font-black font-mono text-[#262422] dark:text-white">
                  Bs. {Number(tipo.montoExpensa).toFixed(2)}{' '}
                  <span className="text-xs text-[#7d776f] font-normal">/ mes base</span>
                </div>
                {tipo.areaM2 ? (
                  <div className="text-xs text-[#7d776f] dark:text-slate-400 mt-0.5">
                    Superficie referencia: {tipo.areaM2} m²
                  </div>
                ) : null}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Tabla Maestra Arancelaria */}
      <div className="rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 overflow-hidden shadow-sm">
        <div className="p-4 border-b border-[#cec8bc] dark:border-slate-800 bg-[#dfd9ce]/40 dark:bg-slate-950/40 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
          <div>
            <h4 className="font-black text-sm text-[#262422] dark:text-white">
              Detalle Nominal de Cobro por Unidad ({expensas.length} Departamentos)
            </h4>
            <p className="text-xs text-[#7d776f] dark:text-slate-400">
              Desglose de expensa base del tipo y monto de agua registrado.
            </p>
          </div>
          <span className="text-xs font-bold text-blue-800 dark:text-blue-400 font-mono">
            Total Facturado: Bs {totalFacturado.toFixed(2)}
          </span>
        </div>

        <div className="overflow-x-auto scrollbar-thin">
          <table className="w-full text-left border-collapse text-xs min-w-[700px]">
            <thead>
              <tr className="border-b border-[#cec8bc] dark:border-slate-800 bg-[#dfd9ce]/60 dark:bg-slate-950/60 text-[#7d776f] dark:text-slate-400 uppercase text-[10px] font-bold">
                <th className="py-3 px-3">Unidad</th>
                <th className="py-3 px-3">Tipología</th>
                <th className="py-3 px-3">Superficie</th>
                <th className="py-3 px-3">Propietario / Responsable</th>
                <th className="py-3 px-3 text-right">Monto Base (Bs)</th>
                <th className="py-3 px-3 text-right">Monto Agua (Bs)</th>
                <th className="py-3 px-3 text-right font-black text-[#262422] dark:text-white">
                  Total Expensa
                </th>
                <th className="py-3 px-3 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#cec8bc] dark:divide-slate-800">
              {expensas.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-6 text-center text-[#7d776f]">
                    No hay expensas emitidas en este período.
                  </td>
                </tr>
              ) : (
                expensas.map((item, idx) => (
                  <tr
                    key={
                      item.idExpensa
                        ? `cuota-${item.idExpensa}-${idx}`
                        : `cuota-${item.idDepartamento}-${idx}`
                    }
                    className="hover:bg-[#dfd9ce]/40 dark:hover:bg-slate-800/40"
                  >
                    <td className="py-2.5 px-3 font-extrabold text-[#262422] dark:text-white">
                      Dpto. {item.departamento?.numero || item.idDepartamento}
                    </td>
                    <td className="py-2.5 px-3 text-[11px] text-[#7d776f] dark:text-slate-300">
                      {item.departamento?.tipologia || 'Estándar'}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-[#5c5750] dark:text-slate-400">
                      {item.departamento?.areaM2 ? `${item.departamento.areaM2} m²` : '—'}
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="font-bold text-[#262422] dark:text-white truncate max-w-[150px]">
                        {item.propietarioNombre}
                      </div>
                      {item.inquilinoNombre && item.inquilinoNombre !== '— (Unidad Vacía)' && (
                        <div className="text-[10px] text-[#7d776f] truncate max-w-[150px]">
                          Inq: {item.inquilinoNombre}
                        </div>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-[#5c5750] dark:text-slate-400">
                      Bs.{' '}
                      {(item.montoBase !== undefined && item.montoBase !== null
                        ? item.montoBase
                        : item.monto - (item.montoAgua || 0)
                      ).toFixed(2)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-blue-700 dark:text-blue-400 font-bold">
                      Bs. {(item.montoAgua || 0).toFixed(2)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-black text-sm text-[#262422] dark:text-white">
                      Bs. {item.monto.toFixed(2)}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <button
                        onClick={() => onSelectExtracto(item)}
                        className="px-2 py-1 rounded-lg bg-blue-100 text-blue-800 hover:bg-blue-200 dark:bg-blue-950/60 dark:text-blue-300 text-[11px] font-bold cursor-pointer"
                        title="Ver extracto oficial de esta unidad"
                      >
                        Extracto
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-[#cec8bc] dark:border-slate-700 bg-[#dfd9ce]/80 dark:bg-slate-950/80 font-black text-xs text-[#262422] dark:text-white">
                <td colSpan={4} className="py-3 px-3 uppercase tracking-wider">
                  TOTAL GENERAL ({expensas.length} DPTOS)
                </td>
                <td className="py-3 px-3 text-right font-mono">
                  Bs.{' '}
                  {expensas
                    .reduce(
                      (acc, curr) =>
                        acc + (curr.montoBase ?? curr.monto - (curr.montoAgua || 0)),
                      0
                    )
                    .toFixed(2)}
                </td>
                <td className="py-3 px-3 text-right font-mono text-blue-700 dark:text-blue-400">
                  Bs.{' '}
                  {expensas.reduce((acc, curr) => acc + (curr.montoAgua || 0), 0).toFixed(2)}
                </td>
                <td className="py-3 px-3 text-right font-mono text-base text-emerald-800 dark:text-emerald-400">
                  Bs. {totalFacturado.toFixed(2)}
                </td>
                <td className="py-3 px-3"></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  )
})

TarifarioTab.displayName = 'TarifarioTab'
