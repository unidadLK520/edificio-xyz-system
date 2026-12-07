// frontend/app/(copropietario)/incidentes/components/IncidentesHeader.tsx
import React from 'react'
import { AlertTriangle, Plus, Search, Filter } from 'lucide-react'
import { EstadoIncidente } from '../types'

interface IncidentesHeaderProps {
  kpis: {
    total: number
    reportados: number
    enRevision: number
    resueltos: number
  }
  searchTerm: string
  setSearchTerm: (s: string) => void
  filtroEstado: 'Todos' | EstadoIncidente
  setFiltroEstado: (e: 'Todos' | EstadoIncidente) => void
  onOpenModal: () => void
}

export const IncidentesHeader: React.FC<IncidentesHeaderProps> = ({
  kpis,
  searchTerm,
  setSearchTerm,
  filtroEstado,
  setFiltroEstado,
  onOpenModal,
}) => {
  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 sm:pb-4 border-b border-[#cec8bc] dark:border-slate-800">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 sm:py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-800 dark:text-amber-300 text-[10px] sm:text-xs font-semibold mb-1.5">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            <span>Atención de Fallas y Novedades</span>
          </div>
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight text-[#262422] dark:text-white">
            Reporte de Incidentes del Edificio
          </h1>
          <p className="text-xs sm:text-sm text-[#66615b] dark:text-slate-400 mt-0.5 leading-snug">
            Registro y seguimiento de averías, fallas eléctricas, plomería, ascensor y seguridad en áreas comunes.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenModal}
          className="inline-flex items-center justify-center gap-1.5 w-full sm:w-auto px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs sm:text-sm font-bold shadow-md shadow-amber-900/20 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4 shrink-0" />
          <span>Reportar Incidente</span>
        </button>
      </div>

      {/* KPIs compactos */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-4">
        {[
          { label: 'Total', value: kpis.total, color: 'text-[#262422] dark:text-white' },
          { label: 'Reportados', value: kpis.reportados, color: 'text-rose-700 dark:text-rose-400' },
          { label: 'En Revisión', value: kpis.enRevision, color: 'text-amber-700 dark:text-amber-400' },
          { label: 'Resueltos', value: kpis.resueltos, color: 'text-emerald-700 dark:text-emerald-400' },
        ].map((k) => (
          <div
            key={k.label}
            className="p-3 sm:p-4 rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 shadow-xs"
          >
            <div className="text-[10px] sm:text-xs font-bold uppercase text-[#7d776f] dark:text-slate-400">
              {k.label}
            </div>
            <div className={`text-lg sm:text-2xl font-black mt-0.5 ${k.color}`}>{k.value}</div>
          </div>
        ))}
      </div>

      {/* Buscador y filtro */}
      <div className="p-3 sm:p-4 rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center justify-between shadow-sm">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#7d776f] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Buscar por título, categoría o ubicación..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-[#dfd9ce] dark:bg-slate-950 border border-[#cec8bc] dark:border-slate-700 rounded-xl text-xs sm:text-sm text-[#1c1917] dark:text-white placeholder-[#857f76] focus:outline-none focus:ring-2 focus:ring-amber-600"
          />
        </div>

        <div className="flex items-center gap-1.5 bg-[#dfd9ce] dark:bg-slate-950 px-3 py-2 rounded-xl border border-[#cec8bc] dark:border-slate-700 text-xs">
          <Filter className="w-3.5 h-3.5 text-[#7d776f] shrink-0" />
          <select
            value={filtroEstado}
            onChange={(e) => setFiltroEstado(e.target.value as any)}
            className="bg-transparent text-[#262422] dark:text-white focus:outline-none cursor-pointer font-semibold w-full"
          >
            <option value="Todos" className="dark:bg-slate-900">Estado: Todos</option>
            <option value="Reportado" className="dark:bg-slate-900">Reportados</option>
            <option value="En Revisión" className="dark:bg-slate-900">En Revisión</option>
            <option value="Resuelto" className="dark:bg-slate-900">Resueltos</option>
          </select>
        </div>
      </div>
    </div>
  )
}
