// frontend/components/expensas/ExpensasListadoTab.tsx
// Vista "Expensas Emitidas": filtros, tabla de escritorio y tarjetas móviles
'use client'

import React from 'react'
import { Calendar } from 'lucide-react'
import { ExpensaItem, TipoDepartamento } from './types'
import ExpensasFiltros from './ExpensasFiltros'
import ExpensaFila from './ExpensaFila'
import ExpensaTarjeta from './ExpensaTarjeta'

interface ExpensasListadoTabProps {
  expensasFiltradas: ExpensaItem[]
  searchTerm: string
  setSearchTerm: (v: string) => void
  filtroTipoDpto: string
  setFiltroTipoDpto: (v: string) => void
  tiposDepartamento: TipoDepartamento[]
  filtroPeriodo: string
  setFiltroPeriodo: (v: string) => void
  periodosDisponibles: string[]
  filtroEstado: string
  setFiltroEstado: (v: string) => void
  onVerMora: (item: ExpensaItem) => void
  onQr: (item: ExpensaItem) => void
  onEditar: (item: ExpensaItem) => void
  onExtra: (item: ExpensaItem) => void
  onExtracto: (item: ExpensaItem) => void
  onRecibo: (item: ExpensaItem) => void
  onCobrar: (item: ExpensaItem) => void
  onVerEstadoCuenta: (idDepartamento: number) => void
}

export default function ExpensasListadoTab(props: ExpensasListadoTabProps) {
  const { expensasFiltradas } = props
  const handlers = {
    onVerMora: props.onVerMora,
    onQr: props.onQr,
    onEditar: props.onEditar,
    onExtra: props.onExtra,
    onExtracto: props.onExtracto,
    onRecibo: props.onRecibo,
    onCobrar: props.onCobrar,
    onVerEstadoCuenta: props.onVerEstadoCuenta
  }

  return (
    <>
      <ExpensasFiltros
        searchTerm={props.searchTerm}
        setSearchTerm={props.setSearchTerm}
        filtroTipoDpto={props.filtroTipoDpto}
        setFiltroTipoDpto={props.setFiltroTipoDpto}
        tiposDepartamento={props.tiposDepartamento}
        filtroPeriodo={props.filtroPeriodo}
        setFiltroPeriodo={props.setFiltroPeriodo}
        periodosDisponibles={props.periodosDisponibles}
        filtroEstado={props.filtroEstado}
        setFiltroEstado={props.setFiltroEstado}
      />

      <div className="rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 overflow-hidden shadow-sm">
        {/* VISTA ESCRITORIO */}
        <div className="hidden md:block overflow-x-auto scrollbar-thin">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#cec8bc] dark:border-slate-800 bg-[#dfd9ce]/60 dark:bg-slate-950/60 text-[#7d776f] dark:text-slate-400 uppercase text-[10px] font-bold">
                <th className="py-2.5 px-2 whitespace-nowrap">Tipo</th>
                <th className="py-2.5 px-1.5 whitespace-nowrap">Dpto</th>
                <th className="py-2.5 px-2">Propietario / Responsable</th>
                <th className="py-2.5 px-2 whitespace-nowrap">Período</th>
                <th className="py-2.5 px-2 font-mono text-right whitespace-nowrap">Base (Bs)</th>
                <th className="py-2.5 px-1.5 font-mono text-right whitespace-nowrap">Agua (Bs)</th>
                <th
                  className="py-2.5 px-1.5 font-mono text-right text-indigo-700 dark:text-indigo-400 whitespace-nowrap"
                  title="Cargos extras (Pintura, Mantenimiento, etc.)"
                >
                  Extras (Bs)
                </th>
                <th className="py-2.5 px-2 font-mono text-right whitespace-nowrap">Total (Bs)</th>
                <th className="py-2.5 px-2 font-mono text-right whitespace-nowrap">Saldo (Bs)</th>
                <th className="py-2.5 px-1.5 text-center whitespace-nowrap">Estado</th>
                <th className="py-2.5 px-2 text-right whitespace-nowrap">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#cec8bc] dark:divide-slate-800">
              {expensasFiltradas.length === 0 ? (
                <tr>
                  <td colSpan={11} className="py-8 text-center text-[#7d776f] dark:text-slate-500">
                    No se encontraron expensas registradas con los filtros seleccionados.
                  </td>
                </tr>
              ) : (
                expensasFiltradas.map((item, idx) => {
                  const prevItem = idx > 0 ? expensasFiltradas[idx - 1] : null
                  const isNewPeriod = !prevItem || prevItem.periodo !== item.periodo
                  return (
                    <React.Fragment
                      key={
                        item.idExpensa
                          ? `exp-${item.idExpensa}-${idx}`
                          : `dpto-${item.idDepartamento}-${item.periodo || idx}`
                      }
                    >
                      {isNewPeriod && (
                        <tr className="bg-[#ded7c9]/80 dark:bg-slate-950/80 border-t-2 border-b border-[#c4bcad] dark:border-slate-800">
                          <td colSpan={11} className="py-2 px-3">
                            <div className="flex items-center gap-2 text-xs">
                              <Calendar className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                              <span className="font-extrabold text-[#262422] dark:text-white uppercase tracking-wider">
                                Período: {item.periodo}
                              </span>
                              <span className="text-[11px] text-[#7d776f] dark:text-slate-400 font-medium hidden sm:inline">
                                • Listado ordenado por Tipo de Dpto (Requerimiento C 2.3)
                              </span>
                            </div>
                          </td>
                        </tr>
                      )}
                      <ExpensaFila item={item} {...handlers} />
                    </React.Fragment>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {/* VISTA MÓVIL */}
        <div className="block md:hidden p-3 space-y-3">
          {expensasFiltradas.length === 0 ? (
            <div className="py-8 text-center text-sm text-[#7d776f] dark:text-slate-500 bg-[#dfd9ce]/30 dark:bg-slate-950/40 rounded-xl">
              No se encontraron expensas registradas con los filtros seleccionados.
            </div>
          ) : (
            expensasFiltradas.map((item, idx) => {
              const prevItem = idx > 0 ? expensasFiltradas[idx - 1] : null
              const isNewPeriod = !prevItem || prevItem.periodo !== item.periodo
              return (
                <div key={`m-card-${item.idExpensa || idx}`} className="space-y-2">
                  {isNewPeriod && (
                    <div className="flex items-center gap-2 px-3 py-1.5 bg-[#dfd9ce] dark:bg-slate-950 rounded-lg text-xs font-black text-[#262422] dark:text-white border border-[#cec8bc] dark:border-slate-800">
                      <Calendar className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                      <span>Período: {item.periodo}</span>
                      <span className="text-[10px] text-[#7d776f] dark:text-slate-400 font-medium ml-auto">
                        Por Tipo Dpto
                      </span>
                    </div>
                  )}
                  <ExpensaTarjeta item={item} {...handlers} />
                </div>
              )
            })
          )}
        </div>
      </div>
    </>
  )
}
