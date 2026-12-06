// frontend/app/(directorio)/indicadores/components/SaludEdificioGrid.tsx
import React from 'react'
import { Building2, Users2, Landmark, TrendingDown } from 'lucide-react'
import { IndicadoresData } from '../types'

interface SaludEdificioGridProps {
  data: IndicadoresData
}

export const SaludEdificioGrid: React.FC<SaludEdificioGridProps> = ({ data }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {/* Top Rubros de Egresos */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 shadow-sm space-y-3">
        <div className="flex items-center gap-2 border-b border-[#cec8bc] dark:border-slate-800 pb-2">
          <TrendingDown className="w-4 h-4 text-rose-600" />
          <h3 className="font-extrabold text-sm text-[#262422] dark:text-white">
            Distribución de Gastos ({data.periodoEtiqueta})
          </h3>
        </div>
        {data.topEgresos.length === 0 ? (
          <p className="text-xs text-[#7d776f] py-4 text-center">
            Sin egresos clasificados en esta gestión.
          </p>
        ) : (
          <div className="space-y-2.5">
            {data.topEgresos.map((r) => (
              <div key={r.nombre} className="space-y-1 text-xs">
                <div className="flex justify-between gap-2">
                  <span className="font-semibold text-[#262422] dark:text-slate-200 truncate">
                    {r.nombre}
                  </span>
                  <span className="font-mono font-bold text-rose-700 dark:text-rose-400 shrink-0">
                    Bs. {r.monto.toFixed(0)} ({r.porcentaje}%)
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-[#d5cfc2] dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-rose-600 transition-all duration-500"
                    style={{ width: `${Math.min(100, r.porcentaje)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Cuentas Bancarias y Caja */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 shadow-sm space-y-3">
        <div className="flex items-center gap-2 border-b border-[#cec8bc] dark:border-slate-800 pb-2">
          <Landmark className="w-4 h-4 text-blue-600" />
          <h3 className="font-extrabold text-sm text-[#262422] dark:text-white">
            Saldos en Cuentas y Caja
          </h3>
        </div>
        <div className="space-y-2 text-xs">
          <div className="p-2.5 rounded-xl bg-white/60 dark:bg-slate-950/60 border border-[#cec8bc]/80 dark:border-slate-800 flex items-center justify-between">
            <span className="font-bold text-[#262422] dark:text-white">Caja Chica Física</span>
            <span className="font-mono font-black text-emerald-700 dark:text-emerald-400">
              Bs. {data.saldoCaja.toLocaleString('es-BO', { minimumFractionDigits: 2 })}
            </span>
          </div>
          {data.cuentas.length === 0 ? (
            <p className="text-[11px] text-[#7d776f] text-center py-2">
              No hay cuentas bancarias registradas.
            </p>
          ) : (
            data.cuentas.map((c) => (
              <div
                key={c.idCuenta}
                className="p-2.5 rounded-xl bg-white/60 dark:bg-slate-950/60 border border-[#cec8bc]/80 dark:border-slate-800 flex items-center justify-between gap-2"
              >
                <span className="font-semibold text-[#5c5750] dark:text-slate-300 truncate">
                  {c.nombre}
                </span>
                <span className="font-mono font-bold text-blue-700 dark:text-blue-400 shrink-0">
                  Bs. {Number(c.saldo || 0).toLocaleString('es-BO', { minimumFractionDigits: 2 })}
                </span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Catastro y Planilla Operativa */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 shadow-sm space-y-3">
        <div className="flex items-center gap-2 border-b border-[#cec8bc] dark:border-slate-800 pb-2">
          <Building2 className="w-4 h-4 text-purple-600" />
          <h3 className="font-extrabold text-sm text-[#262422] dark:text-white">
            Resumen Operativo e Inventario
          </h3>
        </div>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="p-2.5 rounded-xl bg-white/60 dark:bg-slate-950/60 border border-[#cec8bc]/80 dark:border-slate-800">
            <span className="text-[10px] text-[#7d776f] block font-bold uppercase">Parqueos</span>
            <span className="text-lg font-black text-[#262422] dark:text-white">{data.totalParqueos}</span>
          </div>
          <div className="p-2.5 rounded-xl bg-white/60 dark:bg-slate-950/60 border border-[#cec8bc]/80 dark:border-slate-800">
            <span className="text-[10px] text-[#7d776f] block font-bold uppercase">Bauleras</span>
            <span className="text-lg font-black text-[#262422] dark:text-white">{data.totalBauleras}</span>
          </div>
          <div className="p-2.5 rounded-xl bg-white/60 dark:bg-slate-950/60 border border-[#cec8bc]/80 dark:border-slate-800 col-span-2 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users2 className="w-4 h-4 text-blue-600" />
              <div>
                <span className="text-[10px] text-[#7d776f] block font-bold uppercase">
                  Personal Activo ({data.empleadosActivos})
                </span>
                <span className="font-mono font-bold text-xs text-[#262422] dark:text-white">
                  Planilla base: Bs. {data.masaSalarial.toLocaleString('es-BO', { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
