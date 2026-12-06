// frontend/app/(copropietario)/agenda/components/AgendaHeader.tsx
import React from 'react'
import { CalendarDays, Plus, RefreshCw } from 'lucide-react'
import { CATEGORIAS_AGENDA, CategoriaEventoAgenda } from '../types'

interface AgendaHeaderProps {
  totalMes: number
  puedeEditarAgenda: boolean
  loading: boolean
  filtroCategoria: CategoriaEventoAgenda | 'TODAS'
  setFiltroCategoria: (c: CategoriaEventoAgenda | 'TODAS') => void
  onRefresh: () => void
  onOpenModal: () => void
}

export const AgendaHeader: React.FC<AgendaHeaderProps> = ({
  totalMes,
  puedeEditarAgenda,
  loading,
  filtroCategoria,
  setFiltroCategoria,
  onRefresh,
  onOpenModal,
}) => {
  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 sm:pb-4 border-b border-[#cec8bc] dark:border-slate-800">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 sm:py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-800 dark:text-indigo-300 text-[10px] sm:text-xs font-semibold mb-1.5">
            <CalendarDays className="w-3.5 h-3.5 shrink-0" />
            <span>Calendarización y Agenda del Edificio</span>
          </div>
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight text-[#262422] dark:text-white">
            Agenda, Vencimientos y Reservas
          </h1>
          <p className="text-xs sm:text-sm text-[#66615b] dark:text-slate-400 mt-0.5 leading-snug">
            Calendario consolidado de vencimientos de expensas, reservas, mantenimientos y asambleas ({totalMes} eventos este mes).
          </p>
        </div>

        <div className="grid grid-cols-2 sm:flex items-center gap-2 w-full sm:w-auto">
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#dfd9ce] hover:bg-[#d5cfc2] dark:bg-slate-800 dark:hover:bg-slate-700 text-[#262422] dark:text-white text-xs font-bold border border-[#cec8bc] dark:border-slate-700 transition-all cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-indigo-600 ${loading ? 'animate-spin' : ''}`} />
            <span>Sincronizar</span>
          </button>

          {puedeEditarAgenda ? (
            <button
              type="button"
              onClick={onOpenModal}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-700 hover:bg-indigo-600 text-white text-xs font-bold shadow-md shadow-indigo-900/20 transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 shrink-0" />
              <span>Agendar Evento</span>
            </button>
          ) : (
            <span className="text-[11px] font-medium text-[#7d776f] dark:text-slate-400">
              Solo la administración agenda eventos
            </span>
          )}
        </div>
      </div>

      {/* Filtros por categoría (scroll horizontal limpio en móvil) */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        <button
          type="button"
          onClick={() => setFiltroCategoria('TODAS')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 cursor-pointer border transition-all ${
            filtroCategoria === 'TODAS'
              ? 'bg-indigo-700 text-white border-indigo-800 shadow-xs'
              : 'bg-[#ede9e1] dark:bg-slate-900 text-[#5c5750] dark:text-slate-300 border-[#cec8bc] dark:border-slate-800'
          }`}
        >
          Todas
        </button>

        {CATEGORIAS_AGENDA.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setFiltroCategoria(cat.id)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 cursor-pointer border transition-all ${
              filtroCategoria === cat.id
                ? 'bg-indigo-700 text-white border-indigo-800 shadow-xs'
                : 'bg-[#ede9e1] dark:bg-slate-900 text-[#5c5750] dark:text-slate-300 border-[#cec8bc] dark:border-slate-800'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${filtroCategoria === cat.id ? 'bg-white' : cat.dotClass}`} />
            <span>{cat.label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
