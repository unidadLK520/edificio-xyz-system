// frontend/app/(copropietario)/documentos/components/DocumentosHeader.tsx
import React from 'react'
import { FolderOpen, Plus, RefreshCw, Search, Filter } from 'lucide-react'
import { TIPOS_DOCUMENTO } from '../types'

interface DocumentosHeaderProps {
  totalDocs: number
  puedeGestionar: boolean
  loading: boolean
  searchTerm: string
  setSearchTerm: (v: string) => void
  filtroTipo: string
  setFiltroTipo: (v: string) => void
  onRefresh: () => void
  onOpenCreate: () => void
}

export const DocumentosHeader: React.FC<DocumentosHeaderProps> = ({
  totalDocs,
  puedeGestionar,
  loading,
  searchTerm,
  setSearchTerm,
  filtroTipo,
  setFiltroTipo,
  onRefresh,
  onOpenCreate,
}) => {
  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 sm:pb-4 border-b border-[#cec8bc] dark:border-slate-800">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 sm:py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-800 dark:text-blue-400 text-[10px] sm:text-xs font-semibold mb-1.5">
            <FolderOpen className="w-3.5 h-3.5 shrink-0" />
            <span>Gestión Documental Digital</span>
          </div>
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight text-[#262422] dark:text-white">
            Gestor Documental Digital
          </h1>
          <p className="text-xs sm:text-sm text-[#66615b] dark:text-slate-400 mt-0.5 leading-snug">
            Repositorio oficial de reglamentos, actas de asamblea, contratos, informes y comprobantes ({totalDocs} archivos).
          </p>
        </div>

        <div className="grid grid-cols-2 sm:flex items-center gap-2 w-full sm:w-auto">
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#dfd9ce] hover:bg-[#d5cfc2] dark:bg-slate-800 dark:hover:bg-slate-700 text-[#262422] dark:text-white text-xs font-bold border border-[#cec8bc] dark:border-slate-700 transition-all cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-blue-600 ${loading ? 'animate-spin' : ''}`} />
            <span>Actualizar</span>
          </button>

          {puedeGestionar && (
            <button
              type="button"
              onClick={onOpenCreate}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-700 hover:bg-blue-600 active:bg-blue-800 text-white text-xs font-bold shadow-md shadow-blue-900/20 transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 shrink-0" />
              <span>Subir Documento</span>
            </button>
          )}
        </div>
      </div>

      {/* Buscador y filtros responsivos */}
      <div className="p-3 sm:p-4 rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center justify-between shadow-sm">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#7d776f] dark:text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Buscar por nombre, categoría o descripción..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-[#dfd9ce] dark:bg-slate-950 border border-[#cec8bc] dark:border-slate-700 rounded-xl text-xs sm:text-sm text-[#1c1917] dark:text-white placeholder-[#857f76] focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        <div className="flex items-center gap-1.5 bg-[#dfd9ce] dark:bg-slate-950 px-3 py-2 rounded-xl border border-[#cec8bc] dark:border-slate-700 text-xs">
          <Filter className="w-3.5 h-3.5 text-[#7d776f] shrink-0" />
          <select
            value={filtroTipo}
            onChange={(e) => setFiltroTipo(e.target.value)}
            className="bg-transparent text-[#262422] dark:text-white focus:outline-none cursor-pointer font-semibold w-full"
          >
            <option value="Todos" className="dark:bg-slate-900">Todos los tipos</option>
            {TIPOS_DOCUMENTO.map((t) => (
              <option key={t} value={t} className="dark:bg-slate-900">
                {t}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  )
}
