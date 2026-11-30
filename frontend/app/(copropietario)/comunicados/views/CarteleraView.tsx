// frontend\app\(copropietario)\comunicados\views\CarteleraView.tsx
import { Megaphone, Building2, ChevronRight, RotateCcw } from 'lucide-react'
import { ComunicadoItem } from '../types'
import { fechaSolo } from '@/lib/fecha'

interface CarteleraViewProps {
  comunicados: ComunicadoItem[]
  isLoadingComunicados: boolean
  onLeer: (item: ComunicadoItem) => void
}

export function CarteleraView({
  comunicados,
  isLoadingComunicados,
  onLeer
}: CarteleraViewProps) {
  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="p-4 sm:p-5 rounded-3xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-300 dark:border-emerald-800 text-emerald-950 dark:text-emerald-200 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Megaphone className="w-6 h-6 text-emerald-600 shrink-0" />
          <div>
            <h3 className="font-black text-sm sm:text-base">
              Cartelera Oficial del Condominio Edificio XYZ
            </h3>
            <p className="text-xs text-emerald-800 dark:text-emerald-300">
              Esta es la vista que los vecinos ven en sus teléfonos y computadoras para leer avisos oficiales.
            </p>
          </div>
        </div>
        <span className="text-xs font-black bg-emerald-200 dark:bg-emerald-900/60 px-3 py-1 rounded-full">
          {comunicados.length} Avisos Activos
        </span>
      </div>

      {isLoadingComunicados ? (
        <div className="p-12 text-center bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 rounded-3xl space-y-3">
          <RotateCcw className="w-8 h-8 text-emerald-600 animate-spin mx-auto" />
          <p className="text-xs sm:text-sm font-bold text-[#7d776f]">Cargando cartelera oficial...</p>
        </div>
      ) : comunicados.length === 0 ? (
        <div className="p-10 text-center bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 rounded-3xl text-sm text-[#7d776f] font-semibold">
          No hay avisos publicados en la cartelera en este momento.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {comunicados.map((notice) => (
            <div
              key={notice.idComunicado}
              onClick={() => onLeer(notice)}
              className="p-6 rounded-3xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 hover:border-emerald-600 shadow-sm hover:shadow-md transition-all cursor-pointer space-y-3 flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                    {notice.categoria}
                  </span>
                  <span className="text-[11px] text-[#7d776f] font-mono">
                    {fechaSolo(notice.fechaPublicacion)}
                  </span>
                </div>

                <h3 className="font-black text-base text-[#262422] dark:text-white leading-snug">
                  {notice.titulo}
                </h3>

                <p className="text-xs text-[#5c5750] dark:text-slate-300 line-clamp-3 leading-relaxed">
                  {notice.resumen || notice.contenido}
                </p>
              </div>

              <div className="pt-3 border-t border-[#cec8bc] dark:border-slate-800 flex items-center justify-between text-xs text-[#7d776f]">
                <span className="font-bold text-emerald-800 dark:text-emerald-400 flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5" />
                  {notice.autorNombre || 'Administración Edificio XYZ'}
                </span>
                <span className="text-blue-700 dark:text-blue-400 font-black flex items-center gap-1">
                  Leer aviso completo <ChevronRight className="w-4 h-4" />
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
