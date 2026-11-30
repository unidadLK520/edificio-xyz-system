// frontend\app\(copropietario)\comunicados\views\PlantillasSelector.tsx
import { Sparkles } from 'lucide-react'
import { PlantillaComunicado } from '../types'
import { PLANTILLAS_AMIGABLES } from '../constants'

interface PlantillasSelectorProps {
  onAplicarPlantilla: (p: PlantillaComunicado) => void
}

export function PlantillasSelector({ onAplicarPlantilla }: PlantillasSelectorProps) {
  return (
    <div className="p-5 rounded-3xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 shadow-sm space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-amber-600" />
          <h3 className="text-xs sm:text-sm font-black text-[#262422] dark:text-white uppercase tracking-wider">
            Avisos Comunes Listos para Usar (Haz 1 Clic para rellenar)
          </h3>
        </div>
        <span className="text-[11px] font-bold text-blue-700 dark:text-blue-400">
          Ahorra tiempo ⚡
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {PLANTILLAS_AMIGABLES.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => onAplicarPlantilla(p)}
            className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#dfd9ce] hover:bg-[#d5cfc2] dark:bg-slate-800 dark:hover:bg-slate-700/80 border border-[#cec8bc] dark:border-slate-700 text-left transition-all cursor-pointer group hover:scale-[1.01]"
          >
            <span className="text-2xl p-2 rounded-xl bg-white dark:bg-slate-900 shadow-xs shrink-0">
              {p.icono}
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-xs sm:text-sm font-extrabold text-[#262422] dark:text-white group-hover:text-blue-700 dark:group-hover:text-blue-400 leading-snug">
                {p.tituloBoton}
              </div>
              <div className="text-[11px] text-[#7d776f] leading-snug mt-0.5 line-clamp-2">
                {p.descripcionCorta}
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}
