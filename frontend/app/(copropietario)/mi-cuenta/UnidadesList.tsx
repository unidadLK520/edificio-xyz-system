// frontend\app\(copropietario)\mi-cuenta\UnidadesList.tsx
import { Building2 } from 'lucide-react'
import { UnidadPropietarioItem } from './types'

interface UnidadesListProps {
  unidades: UnidadPropietarioItem[]
}

export function UnidadesList({ unidades }: UnidadesListProps) {
  return (
    <div className="bg-[#ede9e1]/80 dark:bg-slate-900/80 p-5 sm:p-6 rounded-2xl border border-[#cec8bc] dark:border-slate-800 shadow-xs space-y-4">
      <div>
        <h2 className="text-base font-bold text-[#262422] dark:text-white flex items-center gap-2">
          <Building2 className="w-4 h-4 text-indigo-700 dark:text-indigo-400" />
          Mis Unidades y Control de Expensas
        </h2>
        <p className="text-xs text-[#7d776f] dark:text-slate-400">
          Como propietario eres el responsable legal ante la administración, independientemente de si la unidad está alquilada o vacía.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {unidades.map((u) => (
          <div
            key={u.numero}
            className="bg-[#ded8cc]/70 dark:bg-slate-800/70 p-4 rounded-xl border border-[#cec8bc] dark:border-slate-700 space-y-3"
          >
            <div className="flex justify-between items-start">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-base font-black text-[#262422] dark:text-white">
                    Dpto. {u.numero}
                  </span>
                  <span className="text-xs text-[#7d776f]">({u.tipo})</span>
                </div>
                <p className="text-xs text-[#7d776f] mt-0.5">
                  Alícuota: <span className="font-bold">{u.alicuota}%</span> • Expensa:{' '}
                  <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400">
                    Bs. {u.expensaMes.toFixed(2)}
                  </span>
                </p>
              </div>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  u.estadoOcupacion === 'Alquilado'
                    ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-400'
                    : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-400'
                }`}
              >
                {u.estadoOcupacion}
              </span>
            </div>

            <div className="border-t border-[#cec8bc] dark:border-slate-700 pt-2 text-xs space-y-1">
              <div className="flex justify-between">
                <span className="text-[#7d776f]">Inquilino actual:</span>
                <span className="font-bold text-[#262422] dark:text-white">
                  {u.inquilinoNombre || 'Ninguno (Unidad Desocupada)'}
                </span>
              </div>
              {u.estadoOcupacion === 'Alquilado' && (
                <div className="flex justify-between text-blue-800 dark:text-blue-400">
                  <span>Alquiler mensual convenido:</span>
                  <span className="font-bold">Bs. 3,000 (Trato Privado)</span>
                </div>
              )}
              <div className="flex justify-between items-center pt-1">
                <span className="text-[#7d776f]">Estado de Expensa:</span>
                <span
                  className={`font-bold ${
                    u.estadoExpensa === 'Al Día'
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-amber-700 dark:text-amber-400'
                  }`}
                >
                  {u.estadoExpensa} {u.ultimoPeriodo ? `(${u.ultimoPeriodo})` : ''}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
