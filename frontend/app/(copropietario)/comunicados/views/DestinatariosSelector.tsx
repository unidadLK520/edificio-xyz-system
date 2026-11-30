// frontend\app\(copropietario)\comunicados\views\DestinatariosSelector.tsx
import { useState } from 'react'

interface DestinatariosSelectorProps {
  personasCount: number
  formTipoDestinatarios: 'todos' | 'seleccion'
  formDestinatariosIds: number[]
  onTipoChange: (tipo: 'todos' | 'seleccion') => void
  onIdsChange: (ids: number[]) => void
}

export function DestinatariosSelector({
  personasCount,
  formTipoDestinatarios,
  formDestinatariosIds,
  onTipoChange,
  onIdsChange
}: DestinatariosSelectorProps) {
  return (
    <div className="p-3.5 rounded-2xl bg-[#dfd9ce]/60 dark:bg-slate-800/60 border border-[#cec8bc] dark:border-slate-700 space-y-2">
      <label className="block text-xs font-black text-[#262422] dark:text-white">
        3. ¿A quiénes se lo enviamos? *
      </label>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
        <label
          onClick={() => onTipoChange('todos')}
          className={`flex items-center gap-2.5 p-3 rounded-xl border cursor-pointer font-bold ${formTipoDestinatarios === 'todos'
              ? 'bg-blue-100 border-blue-500 text-blue-900 dark:bg-blue-950 dark:text-blue-200'
              : 'bg-[#dfd9ce] border-[#cec8bc] dark:bg-slate-800 dark:border-slate-700'
            }`}
        >
          <input
            type="radio"
            name="tipoDest"
            checked={formTipoDestinatarios === 'todos'}
            onChange={() => onTipoChange('todos')}
            className="text-blue-600"
          />
          <span>A todos los vecinos ({personasCount} residentes)</span>
        </label>

        <label
          onClick={() => onTipoChange('seleccion')}
          className={`flex items-center gap-2.5 p-3 rounded-xl border cursor-pointer font-bold ${formTipoDestinatarios === 'seleccion'
              ? 'bg-blue-100 border-blue-500 text-blue-900 dark:bg-blue-950 dark:text-blue-200'
              : 'bg-[#dfd9ce] border-[#cec8bc] dark:bg-slate-800 dark:border-slate-700'
            }`}
        >
          <input
            type="radio"
            name="tipoDest"
            checked={formTipoDestinatarios === 'seleccion'}
            onChange={() => onTipoChange('seleccion')}
            className="text-blue-600"
          />
          <span>Elegir vecinos específicos ({formDestinatariosIds.length})</span>
        </label>
      </div>

      {formTipoDestinatarios === 'seleccion' && (
        <div className="pt-2">
          <div className="p-3 text-center text-xs text-[#7d776f] bg-[#ede9e1] dark:bg-slate-900 rounded-xl border border-[#cec8bc] dark:border-slate-700">
            La selección específica de vecinos requiere implementación de búsqueda.
          </div>
        </div>
      )}
    </div>
  )
}
