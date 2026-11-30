// frontend\app\(copropietario)\comunicados\views\ListaView.tsx
import { useState, useMemo } from 'react'
import { Search, RotateCcw } from 'lucide-react'
import { ComunicadoItem } from '../types'
import { ComunicadoCard } from './ComunicadoCard'

interface ListaViewProps {
  comunicados: ComunicadoItem[]
  isLoadingComunicados: boolean
  userRole: string
  onAbrirDetalle: (item: ComunicadoItem) => void
  onLeer: (item: ComunicadoItem) => void
  onEliminar: (item: ComunicadoItem) => void
  onFetchComunicados: () => void
}

export function ListaView({
  comunicados,
  isLoadingComunicados,
  userRole,
  onAbrirDetalle,
  onLeer,
  onEliminar,
  onFetchComunicados
}: ListaViewProps) {
  const [searchTerm, setSearchTerm] = useState('')
  const [filtroCategoria, setFiltroCategoria] = useState<string>('TODOS')

  const comunicadosFiltrados = useMemo(() => {
    return comunicados.filter((c) => {
      const matchSearch =
        c.titulo.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.contenido.toLowerCase().includes(searchTerm.toLowerCase())
      const matchCat = filtroCategoria === 'TODOS' || c.categoria === filtroCategoria
      return matchSearch && matchCat
    })
  }, [comunicados, searchTerm, filtroCategoria])

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="p-4 rounded-3xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 flex flex-col sm:flex-row gap-3 items-center justify-between shadow-sm">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-[#7d776f] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Buscar aviso por palabra clave (ej: agua, asamblea, portón)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-[#dfd9ce] dark:bg-slate-950 border border-[#cec8bc] dark:border-slate-700 rounded-2xl text-xs sm:text-sm font-semibold text-[#1c1917] dark:text-white placeholder-[#857f76] focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={filtroCategoria}
            onChange={(e) => setFiltroCategoria(e.target.value)}
            className="w-full sm:w-auto px-4 py-2.5 bg-[#dfd9ce] dark:bg-slate-950 border border-[#cec8bc] dark:border-slate-700 rounded-2xl text-xs font-bold text-[#262422] dark:text-white cursor-pointer"
          >
            <option value="TODOS">Ver todos los avisos</option>
            <option value="ASAMBLEA">Asamblea</option>
            <option value="MANTENIMIENTO">Mantenimiento</option>
            <option value="URGENTE">Urgente</option>
            <option value="NORMATIVA">Normas de Convivencia</option>
            <option value="FINANZAS">Expensas y Mora</option>
          </select>

          <button
            type="button"
            onClick={onFetchComunicados}
            disabled={isLoadingComunicados}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[#dfd9ce] hover:bg-[#d5cfc2] dark:bg-slate-800 hover:dark:bg-slate-700 text-[#262422] dark:text-white text-xs font-bold border border-[#cec8bc] dark:border-slate-700 transition-all cursor-pointer shrink-0 disabled:opacity-50"
            title="Actualizar estados de entrega"
          >
            <RotateCcw className={`w-3.5 h-3.5 ${isLoadingComunicados ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Actualizar estados</span>
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {isLoadingComunicados ? (
          <div className="p-12 text-center bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 rounded-3xl space-y-3">
            <RotateCcw className="w-8 h-8 text-blue-600 animate-spin mx-auto" />
            <p className="text-xs sm:text-sm font-bold text-[#7d776f]">Cargando avisos comunicados...</p>
          </div>
        ) : comunicadosFiltrados.length === 0 ? (
          <div className="p-10 text-center bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 rounded-3xl text-sm text-[#7d776f] font-semibold">
            {comunicados.length === 0
              ? 'No hay avisos registrados en el sistema.'
              : 'No se encontraron avisos con esa búsqueda.'}
          </div>
        ) : (
          comunicadosFiltrados.map((item) => (
            <ComunicadoCard
              key={item.idComunicado}
              item={item}
              userRole={userRole}
              onAbrirDetalle={onAbrirDetalle}
              onLeer={onLeer}
              onEliminar={onEliminar}
            />
          ))
        )}
      </div>
    </div>
  )
}
