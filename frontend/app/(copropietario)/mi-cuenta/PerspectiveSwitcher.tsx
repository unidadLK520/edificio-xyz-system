// frontend\app\(copropietario)\mi-cuenta\PerspectiveSwitcher.tsx
import { User } from 'lucide-react'
import { RolPerspectiva } from './types'

interface PerspectiveSwitcherProps {
  rolPerspectiva: RolPerspectiva
  onCambiarPerspectiva: (rol: RolPerspectiva) => void
}

export function PerspectiveSwitcher({ rolPerspectiva, onCambiarPerspectiva }: PerspectiveSwitcherProps) {
  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-[#ede9e1]/70 dark:bg-slate-900/70 p-3 rounded-2xl border border-[#cec8bc] dark:border-slate-800">
      <div className="flex items-center gap-2">
        <User className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
        <span className="text-xs font-bold text-[#262422] dark:text-white">
          Perspectiva de Usuario en Edificio XYZ:
        </span>
      </div>
      <div className="inline-flex rounded-xl bg-[#ded8cc] dark:bg-slate-800 p-1 border border-[#cec8bc] dark:border-slate-700">
        <button
          onClick={() => onCambiarPerspectiva('INQUILINO')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            rolPerspectiva === 'INQUILINO'
              ? 'bg-emerald-700 text-white shadow-xs'
              : 'text-[#5c5750] dark:text-slate-300 hover:text-[#262422]'
          }`}
        >
          Vista: Inquilino (María López • Dpto 305)
        </button>
        <button
          onClick={() => onCambiarPerspectiva('PROPIETARIO')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            rolPerspectiva === 'PROPIETARIO'
              ? 'bg-emerald-700 text-white shadow-xs'
              : 'text-[#5c5750] dark:text-slate-300 hover:text-[#262422]'
          }`}
        >
          Vista: Propietario (Juan Pérez • Dptos 305 y 306)
        </button>
      </div>
    </div>
  )
}
