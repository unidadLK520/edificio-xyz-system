// frontend/components/expensas/ExpensasFiltros.tsx
// Buscador y filtros del listado de expensas
'use client'

import React from 'react'
import { Search, Filter, Calendar, Layers } from 'lucide-react'
import { TipoDepartamento } from './types'

interface ExpensasFiltrosProps {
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
}

export default function ExpensasFiltros({
  searchTerm,
  setSearchTerm,
  filtroTipoDpto,
  setFiltroTipoDpto,
  tiposDepartamento,
  filtroPeriodo,
  setFiltroPeriodo,
  periodosDisponibles,
  filtroEstado,
  setFiltroEstado
}: ExpensasFiltrosProps) {
  return (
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
            <option value="Moroso">En Mora</option>
          </select>
        </div>
      </div>
    </div>
  )
}
