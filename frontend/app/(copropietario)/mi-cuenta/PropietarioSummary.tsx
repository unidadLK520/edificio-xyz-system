// frontend\app\(copropietario)\mi-cuenta\PropietarioSummary.tsx
import { UnidadPropietarioItem } from './types'

interface PropietarioSummaryProps {
  unidades: UnidadPropietarioItem[]
}

export function PropietarioSummary({ unidades }: PropietarioSummaryProps) {
  const totalExpensaMensual = unidades.reduce((acc, u) => acc + u.expensaMes, 0)
  const alquiladas = unidades.filter((u) => u.estadoOcupacion === 'Alquilado').length
  const vacias = unidades.filter((u) => u.estadoOcupacion === 'Desocupado').length

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div className="bg-[#ede9e1]/80 dark:bg-slate-900/80 p-5 rounded-2xl border border-[#cec8bc] dark:border-slate-800">
        <span className="text-xs font-bold text-[#7d776f] dark:text-slate-400 uppercase">
          Unidades en Copropiedad
        </span>
        <div className="text-2xl font-black text-[#262422] dark:text-white mt-2">
          {unidades.length} Departamentos
        </div>
        <p className="text-xs text-[#7d776f] mt-1">{unidades.map((u) => `Dpto ${u.numero}`).join(' y ')}</p>
      </div>

      <div className="bg-[#ede9e1]/80 dark:bg-slate-900/80 p-5 rounded-2xl border border-[#cec8bc] dark:border-slate-800">
        <span className="text-xs font-bold text-[#7d776f] dark:text-slate-400 uppercase">
          Estado de Ocupación
        </span>
        <div className="text-2xl font-black text-[#262422] dark:text-white mt-2">
          {alquiladas} Alquilado • {vacias} Vacío
        </div>
        <p className="text-xs text-[#7d776f] mt-1">
          {unidades
            .filter((u) => u.estadoOcupacion === 'Alquilado')
            .map((u) => `Dpto ${u.numero} (${u.inquilinoNombre})`)
            .join(' / ')} / {unidades.filter((u) => u.estadoOcupacion === 'Desocupado').map((u) => `Dpto ${u.numero} (Desocupado)`).join(' / ')}
        </p>
      </div>

      <div className="bg-[#ede9e1]/80 dark:bg-slate-900/80 p-5 rounded-2xl border border-[#cec8bc] dark:border-slate-800">
        <span className="text-xs font-bold text-[#7d776f] dark:text-slate-400 uppercase">
          Expensa Total Mensual
        </span>
        <div className="text-2xl font-black text-emerald-700 dark:text-emerald-400 mt-2">
          Bs. {totalExpensaMensual.toFixed(2)}
        </div>
        <p className="text-xs text-[#7d776f] mt-1">
          Bs. {(unidades.length > 0 ? totalExpensaMensual / unidades.length : 0).toFixed(2)}/mes por c/u (las unidades vacías generan expensa obligatoria)
        </p>
      </div>
    </div>
  )
}
