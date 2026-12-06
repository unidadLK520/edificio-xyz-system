// frontend/app/(copropietario)/mi-cuenta/PropietarioHeader.tsx
import { FileText, QrCode, Home } from 'lucide-react'
import { UnidadPropietarioItem } from './types'

interface PropietarioHeaderProps {
  unidades?: UnidadPropietarioItem[]
  onVerExtracto: (periodo: string) => void
  onAbrirQrModal: () => void
}

export function PropietarioHeader({
  unidades = [],
  onVerExtracto,
  onAbrirQrModal,
}: PropietarioHeaderProps) {
  const primera = unidades[0]
  const propietarioNombre = primera?.propietarioNombre || 'Propietario Titular'
  const ci = primera?.propietarioCi
  const periodo = primera?.ultimoPeriodo || 'Período Actual'

  return (
    <div className="bg-[#ede9e1]/90 dark:bg-slate-900/90 p-4 sm:p-6 rounded-2xl border border-[#cec8bc] dark:border-slate-800 shadow-sm backdrop-blur-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
      <div className="flex items-center gap-3 sm:gap-4 min-w-0">
        <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-indigo-700 dark:bg-indigo-600 text-white flex items-center justify-center font-black text-xl shadow-lg shadow-indigo-800/20 shrink-0">
          <Home className="w-6 h-6 sm:w-7 sm:h-7" />
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-base sm:text-xl font-black text-[#262422] dark:text-white truncate">
              {propietarioNombre} — Propietario
            </h1>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-400">
              {unidades.length} {unidades.length === 1 ? 'Unidad' : 'Unidades'}
            </span>
          </div>
          <p className="text-xs text-[#7d776f] dark:text-slate-400 mt-0.5">
            {ci ? `CI/NIT: ${ci} • ` : ''}Responsable legal de las expensas de sus unidades frente a la administración.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 sm:gap-3 w-full md:w-auto">
        <button
          onClick={() => onVerExtracto(periodo)}
          className="flex-1 md:flex-initial flex items-center justify-center gap-2 bg-[#ded8cc] hover:bg-[#d5cfc2] dark:bg-slate-800 dark:hover:bg-slate-700 text-[#262422] dark:text-slate-100 px-3.5 py-2 rounded-xl text-xs font-bold transition-all border border-[#cec8bc] dark:border-slate-700 cursor-pointer"
        >
          <FileText className="w-4 h-4 text-blue-700 dark:text-blue-400" />
          Extracto de Gastos
        </button>
        <button
          onClick={onAbrirQrModal}
          className="flex-1 md:flex-initial flex items-center justify-center gap-2 bg-[#ded8cc] hover:bg-[#d5cfc2] dark:bg-slate-800 dark:hover:bg-slate-700 text-[#262422] dark:text-slate-100 px-3.5 py-2 rounded-xl text-xs font-bold transition-all border border-[#cec8bc] dark:border-slate-700 cursor-pointer"
        >
          <QrCode className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
          QR Cuenta Edificio
        </button>
      </div>
    </div>
  )
}
