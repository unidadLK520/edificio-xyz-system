// frontend/app/(admin)/expensas/components/MorososTab.tsx
'use client'

import React from 'react'
import { UserX } from 'lucide-react'
import { formatearPeriodoMesAnio } from '@/lib/fecha'

interface MorososTabProps {
  listadoMorosos: any[]
  totalDeudaMorosos: number
  onVerEstadoCuenta: (idDepartamento: number) => void
}

export const MorososTab: React.FC<MorososTabProps> = React.memo(({
  listadoMorosos,
  totalDeudaMorosos,
  onVerEstadoCuenta,
}) => {
  return (
    <div className="space-y-4">
      <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 flex justify-between items-center">
        <div>
          <h3 className="font-black text-red-900 dark:text-red-300 text-sm">
            Control de Morosidad — Edificio XYZ
          </h3>
          <p className="text-xs text-red-700 dark:text-red-400">
            La obligación de expensas permanece activa aunque el departamento esté vacío o el
            inquilino no haya pagado.
          </p>
        </div>
        <div className="text-right">
          <span className="text-xs font-bold text-[#7d776f]">Total Deuda Vencida:</span>
          <div className="text-xl font-black text-red-700 dark:text-red-400 font-mono">
            Bs. {totalDeudaMorosos.toFixed(2)}
          </div>
        </div>
      </div>

      {listadoMorosos.length === 0 ? (
        <div className="p-8 text-center text-xs text-[#7d776f] bg-[#ede9e1] dark:bg-slate-900 rounded-2xl border border-[#cec8bc] dark:border-slate-800">
          <UserX className="w-8 h-8 mx-auto text-emerald-600 mb-2" />
          <p className="font-bold text-sm text-[#262422] dark:text-white">¡No hay departamentos morosos!</p>
          <p className="mt-1">Todos los copropietarios e inquilinos se encuentran al día con sus expensas.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {listadoMorosos.map((m) => (
            <div
              key={`moroso-dpto-${m.idDepartamento}`}
              className="p-4 rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 space-y-3"
            >
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-black text-base text-[#262422] dark:text-white">
                    Departamento {m.numero}{m.piso ? ` (Piso ${m.piso})` : ''}
                  </h4>
                  <p className="text-xs text-[#7d776f] dark:text-slate-400">
                    Propietario:{' '}
                    <span className="font-bold">
                      {m.propietario
                        ? `${m.propietario.nombres} ${m.propietario.apellidos}`
                        : 'No registrado'}
                    </span>
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-red-100 text-red-800 text-xs font-black">
                  {m.expensasMoraCount} {m.expensasMoraCount === 1 ? 'expensa' : 'expensas'}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-[#dfd9ce]/60 dark:bg-slate-950/60 font-mono text-xs space-y-1.5">
                <div className="flex justify-between font-bold">
                  <span>Saldo Vencido:</span>
                  <span className="text-red-600 dark:text-red-400">
                    Bs. {Number(m.totalDeuda || 0).toFixed(2)}
                  </span>
                </div>
                {Array.isArray(m.detalleExpensas) && m.detalleExpensas.length > 0 && (
                  <div className="flex flex-wrap gap-1 pt-1">
                    {m.detalleExpensas.map((d: any) => (
                      <span
                        key={d.idExpensa}
                        className="px-2 py-0.5 rounded-md bg-[#ede9e1] dark:bg-slate-800 text-[10px] text-[#5c5750] dark:text-slate-300"
                      >
                        {formatearPeriodoMesAnio(d.periodo)}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  onClick={() => onVerEstadoCuenta(m.idDepartamento)}
                  className="px-3 py-1.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold"
                >
                  Ver Estado de Cuenta
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
})

MorososTab.displayName = 'MorososTab'
