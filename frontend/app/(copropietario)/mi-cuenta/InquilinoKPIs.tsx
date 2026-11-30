// frontend\app\(copropietario)\mi-cuenta\InquilinoKPIs.tsx
import { DollarSign, Calendar, CheckCircle2, Building } from 'lucide-react'
import { ExpensaResidenteItem } from './types'

interface InquilinoKPIsProps {
  totalDeuda: number
  expensas: ExpensaResidenteItem[]
}

export function InquilinoKPIs({ totalDeuda, expensas }: InquilinoKPIsProps) {
  const lastPaid = expensas.find((e) => e.estado === 'PAGADA')

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div className="bg-[#ede9e1]/80 dark:bg-slate-900/80 p-5 rounded-2xl border border-[#cec8bc] dark:border-slate-800 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-[#7d776f] dark:text-slate-400 uppercase">
            Expensa a Pagar a Admin
          </span>
          <div
            className={`p-2 rounded-xl ${
              totalDeuda > 0
                ? 'bg-amber-100 dark:bg-amber-950/50 text-amber-700 dark:text-amber-400'
                : 'bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400'
            }`}
          >
            <DollarSign className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-3">
          <div
            className={`text-2xl font-black ${
              totalDeuda > 0
                ? 'text-amber-700 dark:text-amber-400'
                : 'text-emerald-700 dark:text-emerald-400'
            }`}
          >
            Bs. {totalDeuda.toFixed(2)}
          </div>
          <div className="flex items-center gap-1.5 mt-1 text-xs text-[#7d776f] dark:text-slate-400 font-medium">
            <span>Expensa Octubre 2026</span>
          </div>
        </div>
      </div>

      <div className="bg-[#ede9e1]/80 dark:bg-slate-900/80 p-5 rounded-2xl border border-[#cec8bc] dark:border-slate-800 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-[#7d776f] dark:text-slate-400 uppercase">
            Período en Curso
          </span>
          <div className="p-2 rounded-xl bg-blue-100 dark:bg-blue-950/50 text-blue-700 dark:text-blue-400">
            <Calendar className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-3">
          <div className="text-2xl font-black text-[#262422] dark:text-white">
            Octubre 2026
          </div>
          <div className="flex items-center gap-1.5 mt-1 text-xs text-blue-700 dark:text-blue-400 font-semibold">
            <span>Vencimiento: 10 de Octubre</span>
          </div>
        </div>
      </div>

      <div className="bg-[#ede9e1]/80 dark:bg-slate-900/80 p-5 rounded-2xl border border-[#cec8bc] dark:border-slate-800 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-[#7d776f] dark:text-slate-400 uppercase">
            Última Expensa Pagada
          </span>
          <div className="p-2 rounded-xl bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-3">
          <div className="text-2xl font-black text-[#262422] dark:text-white">
            Bs. {lastPaid?.total.toFixed(2) || '0.00'}
          </div>
          <div className="flex items-center gap-1.5 mt-1 text-xs text-emerald-700 dark:text-emerald-400 font-medium">
            <span>{lastPaid?.fechaPago || 'N/A'} • Pagado por {lastPaid?.pagadoPor || 'N/A'}</span>
          </div>
        </div>
      </div>

      <div className="bg-[#ede9e1]/80 dark:bg-slate-900/80 p-5 rounded-2xl border border-[#cec8bc] dark:border-slate-800 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-[#7d776f] dark:text-slate-400 uppercase">
            Alquiler del Dpto.
          </span>
          <div className="p-2 rounded-xl bg-purple-100 dark:bg-purple-950/50 text-purple-700 dark:text-purple-400">
            <Building className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-3">
          <div className="text-2xl font-black text-[#262422] dark:text-white">Bs. 3,000.00</div>
          <div className="flex items-center gap-1.5 mt-1 text-xs text-[#7d776f] dark:text-slate-400 font-medium">
            <span>Trato privado directo con Juan Pérez</span>
          </div>
        </div>
      </div>
    </div>
  )
}
