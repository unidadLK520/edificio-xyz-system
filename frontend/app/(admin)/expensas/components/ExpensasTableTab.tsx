// frontend/app/(admin)/expensas/components/ExpensasTableTab.tsx
'use client'

import React from 'react'
import {
  Search,
  Layers,
  Calendar,
  Filter,
  TrendingUp,
  QrCode,
  Edit2,
  PlusCircle,
  FileText,
  History,
} from 'lucide-react'
import { ExpensaItem } from '../types'

interface ExpensasTableTabProps {
  expensasFiltradas: ExpensaItem[]
  searchTerm: string
  setSearchTerm: (term: string) => void
  filtroTipoDpto: string
  setFiltroTipoDpto: (tipo: string) => void
  filtroPeriodo: string
  setFiltroPeriodo: (periodo: string) => void
  filtroEstado: string
  setFiltroEstado: (estado: string) => void
  tiposDepartamento: Array<{ idTipo: number; nombre: string; montoExpensa: number }>
  periodosDisponibles: string[]
  onSelectExpensaParaMora: (item: ExpensaItem) => void
  onOpenQrSimulador: (item: ExpensaItem) => void
  onOpenEditarExpensa: (item: ExpensaItem) => void
  onOpenExtraModal: (item: ExpensaItem) => void
  onSelectExtracto: (item: ExpensaItem) => void
  onSelectReceipt: (item: ExpensaItem) => void
  onOpenCobro: (item: ExpensaItem) => void
  onVerEstadoCuenta: (idDepartamento: number) => void
}

export const ExpensasTableTab: React.FC<ExpensasTableTabProps> = React.memo(({
  expensasFiltradas,
  searchTerm,
  setSearchTerm,
  filtroTipoDpto,
  setFiltroTipoDpto,
  filtroPeriodo,
  setFiltroPeriodo,
  filtroEstado,
  setFiltroEstado,
  tiposDepartamento,
  periodosDisponibles,
  onSelectExpensaParaMora,
  onOpenQrSimulador,
  onOpenEditarExpensa,
  onOpenExtraModal,
  onSelectExtracto,
  onSelectReceipt,
  onOpenCobro,
  onVerEstadoCuenta,
}) => {
  return (
    <>
      {/* BUSCADOR Y FILTROS */}
      <div className="p-4 rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between shadow-sm">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#7d776f] dark:text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Buscar por dpto, propietario o inquilino..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-[#dfd9ce] dark:bg-slate-950 border border-[#cec8bc] dark:border-slate-700 rounded-xl text-xs sm:text-sm text-[#1c1917] dark:text-white placeholder-[#857f76] focus:outline-none focus:ring-2 focus:ring-emerald-600"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Filtro por Tipo de Departamento */}
          <div className="flex items-center gap-1.5 bg-[#dfd9ce] dark:bg-slate-950 px-3 py-2 rounded-xl border border-[#cec8bc] dark:border-slate-700 text-xs">
            <Layers className="w-3.5 h-3.5 text-[#7d776f] dark:text-slate-400" />
            <select
              value={filtroTipoDpto}
              onChange={(e) => setFiltroTipoDpto(e.target.value)}
              className="bg-transparent text-[#262422] dark:text-white focus:outline-none cursor-pointer font-medium"
            >
              <option value="Todos">Tipo Dpto: Todos</option>
              {tiposDepartamento.map((t) => (
                <option key={t.idTipo} value={t.nombre}>
                  {t.nombre} (Bs {Number(t.montoExpensa).toFixed(2)})
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5 bg-[#dfd9ce] dark:bg-slate-950 px-3 py-2 rounded-xl border border-[#cec8bc] dark:border-slate-700 text-xs">
            <Calendar className="w-3.5 h-3.5 text-[#7d776f] dark:text-slate-400" />
            <select
              value={filtroPeriodo}
              onChange={(e) => setFiltroPeriodo(e.target.value)}
              className="bg-transparent text-[#262422] dark:text-white focus:outline-none cursor-pointer font-medium"
            >
              <option value="Todos">Período: Todos</option>
              {periodosDisponibles.map((p) => (
                <option key={p} value={p}>
                  Período: {p}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5 bg-[#dfd9ce] dark:bg-slate-950 px-3 py-2 rounded-xl border border-[#cec8bc] dark:border-slate-700 text-xs">
            <Filter className="w-3.5 h-3.5 text-[#7d776f] dark:text-slate-400" />
            <select
              value={filtroEstado}
              onChange={(e) => setFiltroEstado(e.target.value)}
              className="bg-transparent text-[#262422] dark:text-white focus:outline-none cursor-pointer font-medium"
            >
              <option value="Todos">Estado: Todos</option>
              <option value="Pagado">Pagados</option>
              <option value="Pendiente">Pendientes</option>
              <option value="Parcial">Pagos Parciales / En Cuotas</option>
              <option value="Moroso">En Mora</option>
            </select>
          </div>
        </div>
      </div>

      {/* TABLA Y TARJETAS DE EXPENSAS */}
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
                <th className="py-2.5 px-1.5 font-mono text-right text-amber-700 dark:text-amber-400 whitespace-nowrap">
                  Anticipo (Bs)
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
                  <td
                    colSpan={12}
                    className="py-8 text-center text-[#7d776f] dark:text-slate-500"
                  >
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
                          <td colSpan={12} className="py-2 px-3">
                            <div className="flex items-center justify-between text-xs">
                              <div className="flex items-center gap-2">
                                <Calendar className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                                <span className="font-extrabold text-[#262422] dark:text-white uppercase tracking-wider">
                                  Período: {item.periodo}
                                </span>
                                <span className="text-[11px] text-[#7d776f] dark:text-slate-400 font-medium hidden sm:inline">
                                  • Listado ordenado por Tipo de Dpto
                                </span>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}

                      <tr className="hover:bg-[#dfd9ce]/40 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="py-2.5 px-2 whitespace-nowrap">
                          <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-extrabold bg-blue-100 text-blue-900 dark:bg-blue-950/80 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                            {item.departamento?.tipologia?.includes('Tipo')
                              ? item.departamento.tipologia
                              : `Tipo ${item.departamento?.tipologia || 'A'}`}
                          </span>
                        </td>

                        <td className="py-2.5 px-1.5 font-extrabold text-xs sm:text-sm text-[#262422] dark:text-white font-mono whitespace-nowrap">
                          {item.departamento?.numero || item.idDepartamento}
                        </td>

                        <td className="py-2.5 px-2">
                          <div
                            className="font-bold text-[#262422] dark:text-white leading-tight truncate max-w-[130px] lg:max-w-[170px]"
                            title={item.propietarioNombre}
                          >
                            {item.propietarioNombre || 'Propietario Titular'}
                          </div>
                          {item.inquilinoNombre && item.inquilinoNombre !== '—' && (
                            <div
                              className="text-[10px] text-[#7d776f] dark:text-slate-400 truncate max-w-[130px]"
                              title={item.inquilinoNombre}
                            >
                              Ocupante: {item.inquilinoNombre}
                            </div>
                          )}
                          {item.pagadoPor && (
                            <div className="text-[9px] text-emerald-700 dark:text-emerald-400 font-semibold truncate max-w-[130px]">
                              Pagó: {item.pagadoPor}
                            </div>
                          )}
                        </td>

                        <td className="py-2.5 px-2 font-mono text-xs whitespace-nowrap">
                          {item.periodo}
                        </td>

                        <td className="py-2.5 px-2 font-mono text-right font-bold text-[#262422] dark:text-white whitespace-nowrap text-xs">
                          Bs.&nbsp;{(item.montoBase !== undefined
                            ? item.montoBase
                            : item.monto - (item.montoAgua || 0)
                          ).toFixed(2)}
                        </td>

                        <td className="py-2.5 px-1.5 font-mono text-right font-bold text-blue-700 dark:text-blue-400 whitespace-nowrap text-xs">
                          Bs.&nbsp;{(item.montoAgua || 0).toFixed(2)}
                        </td>

                        <td className="py-2.5 px-1.5 font-mono text-right text-indigo-700 dark:text-indigo-400 whitespace-nowrap text-xs">
                          <span className="font-bold">
                            {item.montoExtra && Number(item.montoExtra) > 0
                              ? `+Bs. ${Number(item.montoExtra).toFixed(2)}`
                              : '—'}
                          </span>
                          {Boolean(item.montoExtra && Number(item.montoExtra) > 0) && (
                            <div
                              className="text-[9px] text-[#7d776f] dark:text-slate-400 truncate max-w-[80px] ml-auto"
                              title={item.extraConcepto}
                            >
                              {item.extraConcepto || 'Extra'}
                            </div>
                          )}
                        </td>

                        <td className="py-2.5 px-1.5 font-mono text-right text-amber-700 dark:text-amber-400 whitespace-nowrap text-xs">
                          <span className="font-bold">
                            {item.anticipoAplicado && Number(item.anticipoAplicado) > 0
                              ? `-Bs. ${Number(item.anticipoAplicado).toFixed(2)}`
                              : '—'}
                          </span>
                        </td>

                        <td className="py-2.5 px-2 font-mono text-right whitespace-nowrap">
                          <span className="font-extrabold text-emerald-800 dark:text-emerald-300 text-xs">
                            Bs.&nbsp;{item.monto.toFixed(2)}
                          </span>
                        </td>

                        <td className="py-2.5 px-2 font-bold font-mono text-right whitespace-nowrap text-xs">
                          <span
                            className={
                              item.saldoPendiente > 0
                                ? 'text-red-600 dark:text-red-400'
                                : 'text-emerald-700 dark:text-emerald-400'
                            }
                          >
                            Bs.&nbsp;{item.saldoPendiente.toFixed(2)}
                          </span>
                        </td>

                        <td className="py-2.5 px-1.5 text-center whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => onSelectExpensaParaMora(item)}
                            className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-extrabold cursor-pointer transition-transform hover:scale-105 ${item.estado === 'Pagado'
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-400'
                              : item.estado === 'Pendiente'
                                ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-400'
                                : item.estado === 'Parcial'
                                  ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-300 dark:border-blue-700'
                                  : 'bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-400'
                              }`}
                            title="Click para ver el cálculo y desglose de mora acumulada"
                          >
                            {item.estado === 'Parcial' ? 'Parcial (Cuotas)' : item.estado}
                          </button>
                        </td>

                        <td className="py-2.5 px-2 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => onSelectExpensaParaMora(item)}
                              className="p-1 rounded-lg bg-rose-100 text-rose-800 hover:bg-rose-200 dark:bg-rose-950/60 dark:text-rose-300 transition-all cursor-pointer"
                              title="Ver desglose de mora"
                            >
                              <TrendingUp className="w-3.5 h-3.5" />
                            </button>

                            <button
                              onClick={() => onOpenQrSimulador(item)}
                              className="px-1.5 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-[11px] font-bold transition-all cursor-pointer flex items-center gap-0.5 shadow-xs"
                              title="Simulador de Cobro QR"
                            >
                              <QrCode className="w-3.5 h-3.5" />
                              <span className="text-[10px]">QR</span>
                            </button>

                            <button
                              onClick={() => onOpenEditarExpensa(item)}
                              className="p-1 rounded-lg bg-amber-100 text-amber-800 hover:bg-amber-200 dark:bg-amber-950/60 dark:text-amber-300 transition-all cursor-pointer"
                              title="Editar montos de Expensa Base y Agua"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>

                            <button
                              onClick={() => onOpenExtraModal(item)}
                              className="p-1 rounded-lg bg-indigo-100 text-indigo-800 hover:bg-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 transition-all cursor-pointer"
                              title="Registrar monto extra individual"
                            >
                              <PlusCircle className="w-3.5 h-3.5" />
                            </button>

                            <button
                              onClick={() => onSelectExtracto(item)}
                              className="p-1 rounded-lg bg-blue-100 text-blue-800 hover:bg-blue-200 dark:bg-blue-950/50 dark:text-blue-300 transition-all cursor-pointer"
                              title="Ver extracto de lo que se cobra"
                            >
                              <FileText className="w-3.5 h-3.5" />
                            </button>

                            {item.estado === 'Pagado' ? (
                              <button
                                onClick={() => onSelectReceipt(item)}
                                className="px-2 py-1 rounded-lg bg-emerald-100 text-emerald-800 hover:bg-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 text-[11px] font-bold transition-all cursor-pointer"
                                title="Ver Recibo Oficial de Caja"
                              >
                                Recibo
                              </button>
                            ) : (
                              <button
                                onClick={() => onOpenCobro(item)}
                                className={`px-2 py-1 rounded-lg text-white text-[11px] font-bold cursor-pointer transition-colors ${
                                  item.estado === 'Parcial'
                                    ? 'bg-blue-700 hover:bg-blue-800'
                                    : 'bg-emerald-700 hover:bg-emerald-800'
                                }`}
                                title={item.estado === 'Parcial' ? 'Abonar siguiente cuota' : 'Cobrar expensa'}
                              >
                                {item.estado === 'Parcial' ? 'Abonar Cuota' : 'Cobrar'}
                              </button>
                            )}

                            <button
                              onClick={() => onVerEstadoCuenta(item.idDepartamento)}
                              className="p-1 rounded-lg text-[#5c5750] hover:text-[#262422] hover:bg-[#ded8cc] dark:hover:bg-slate-800"
                              title="Ver Estado de Cuenta"
                            >
                              <History className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    </React.Fragment>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {/* VISTA MÓVIL (< md) */}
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

                  <div className="p-3.5 rounded-xl bg-[#f5f1e8] dark:bg-slate-950 border border-[#cec8bc] dark:border-slate-800 shadow-xs space-y-3">
                    <div className="flex items-center justify-between gap-2 border-b border-[#cec8bc]/50 dark:border-slate-800 pb-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-black text-sm text-[#262422] dark:text-white bg-[#dfd9ce] dark:bg-slate-800 px-2 py-0.5 rounded-md">
                          Dpto {item.departamento?.numero || item.idDepartamento}
                        </span>
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-blue-100 text-blue-900 dark:bg-blue-950/80 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                          {item.departamento?.tipologia?.includes('Tipo')
                            ? item.departamento.tipologia
                            : `Tipo ${item.departamento?.tipologia || 'A'}`}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => onSelectExpensaParaMora(item)}
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-extrabold ${item.estado === 'Pagado'
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-400'
                          : item.estado === 'Pendiente'
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-400'
                            : item.estado === 'Parcial'
                              ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-300 dark:border-blue-700'
                              : 'bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-400'
                          }`}
                      >
                        {item.estado === 'Parcial' ? 'Parcial (Cuotas)' : item.estado}
                      </button>
                    </div>

                    <div className="text-xs space-y-0.5">
                      <div className="font-bold text-[#262422] dark:text-white">
                        {item.propietarioNombre || 'Propietario Titular'}
                      </div>
                      {item.inquilinoNombre && item.inquilinoNombre !== '—' && (
                        <div className="text-[11px] text-[#7d776f] dark:text-slate-400">
                          Ocupante: {item.inquilinoNombre}
                        </div>
                      )}
                      {item.pagadoPor && (
                        <div className="text-[10px] text-emerald-700 dark:text-emerald-400 font-semibold">
                          Pagado por: {item.pagadoPor}
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-3 gap-2 bg-[#dfd9ce]/40 dark:bg-slate-900/50 p-2.5 rounded-lg text-xs font-mono">
                      <div>
                        <div className="text-[10px] text-[#7d776f] dark:text-slate-400 font-sans">Base</div>
                        <div className="font-bold text-[#262422] dark:text-white whitespace-nowrap">
                          Bs.&nbsp;{(item.montoBase !== undefined ? item.montoBase : item.monto - (item.montoAgua || 0)).toFixed(2)}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-blue-700 dark:text-blue-400 font-sans">Agua</div>
                        <div className="font-bold text-blue-700 dark:text-blue-400 whitespace-nowrap">
                          Bs.&nbsp;{(item.montoAgua || 0).toFixed(2)}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-indigo-700 dark:text-indigo-400 font-sans">Extra</div>
                        <div className="font-bold text-indigo-700 dark:text-indigo-400 whitespace-nowrap">
                          {item.montoExtra && Number(item.montoExtra) > 0 ? `+Bs.&nbsp;${Number(item.montoExtra).toFixed(2)}` : '—'}
                        </div>
                      </div>
                      <div className="col-span-3 pt-1.5 mt-0.5 border-t border-[#cec8bc]/50 dark:border-slate-800 flex flex-wrap justify-between items-center gap-2 text-xs">
                        <div>
                          <span className="text-[10px] text-amber-700 dark:text-amber-400 font-sans">Anticipo: </span>
                          <span className="font-bold text-amber-700 dark:text-amber-400 whitespace-nowrap">
                            {item.anticipoAplicado && Number(item.anticipoAplicado) > 0
                              ? `-Bs.\u00a0${Number(item.anticipoAplicado).toFixed(2)}`
                              : '—'}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] text-[#7d776f] dark:text-slate-400 font-sans">Total: </span>
                          <span className="font-black text-emerald-800 dark:text-emerald-300 whitespace-nowrap">
                            Bs.&nbsp;{item.monto.toFixed(2)}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] text-[#7d776f] dark:text-slate-400 font-sans">Saldo: </span>
                          <span className={`font-black whitespace-nowrap ${item.saldoPendiente > 0 ? 'text-red-600 dark:text-red-400' : 'text-emerald-700 dark:text-emerald-400'}`}>
                            Bs.&nbsp;{item.saldoPendiente.toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-1.5 pt-1">
                      <button
                        onClick={() => onSelectExpensaParaMora(item)}
                        className="p-1.5 rounded-lg bg-rose-100 text-rose-800 hover:bg-rose-200 dark:bg-rose-950/60 dark:text-rose-300"
                        title="Ver desglose de mora"
                      >
                        <TrendingUp className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onOpenQrSimulador(item)}
                        className="px-2.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold flex items-center gap-1 shadow-xs"
                      >
                        <QrCode className="w-3.5 h-3.5" />
                        <span>QR</span>
                      </button>
                      <button
                        onClick={() => onOpenExtraModal(item)}
                        className="p-1.5 rounded-lg bg-indigo-100 text-indigo-800 hover:bg-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300"
                        title="Registrar extra"
                      >
                        <PlusCircle className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onSelectExtracto(item)}
                        className="px-2 py-1.5 rounded-lg bg-blue-100 text-blue-800 hover:bg-blue-200 dark:bg-blue-950/50 dark:text-blue-300 text-xs font-bold flex items-center gap-1"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>Extracto</span>
                      </button>
                      {item.estado === 'Pagado' ? (
                        <button
                          onClick={() => onSelectReceipt(item)}
                          className="px-2.5 py-1.5 rounded-lg bg-emerald-100 text-emerald-800 hover:bg-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 text-xs font-bold"
                        >
                          Recibo
                        </button>
                      ) : (
                        <button
                          onClick={() => onOpenCobro(item)}
                          className={`px-2.5 py-1.5 rounded-lg text-white text-xs font-bold transition-colors ${
                            item.estado === 'Parcial'
                              ? 'bg-blue-700 hover:bg-blue-800'
                              : 'bg-emerald-700 hover:bg-emerald-800'
                          }`}
                        >
                          {item.estado === 'Parcial' ? 'Abonar Cuota' : 'Cobrar'}
                        </button>
                      )}
                      <button
                        onClick={() => onVerEstadoCuenta(item.idDepartamento)}
                        className="p-1.5 rounded-lg text-[#5c5750] hover:text-[#262422] hover:bg-[#ded8cc] dark:hover:bg-slate-800"
                      >
                        <History className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </div>
    </>
  )
})

ExpensasTableTab.displayName = 'ExpensasTableTab'
