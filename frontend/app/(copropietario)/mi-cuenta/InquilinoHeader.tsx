// frontend\app\(copropietario)\mi-cuenta\InquilinoHeader.tsx
import { FileText, QrCode, Upload } from 'lucide-react'
import { ExpensaResidenteItem } from './types'

interface InquilinoHeaderProps {
  expensas: ExpensaResidenteItem[]
  onVerExtracto: (periodo: string) => void
  onAbrirQrSimulador: (expensa: any) => void
  onAbrirPagoModal: () => void
}

export function InquilinoHeader({ expensas, onVerExtracto, onAbrirQrSimulador, onAbrirPagoModal }: InquilinoHeaderProps) {
  return (
    <div className="bg-[#ede9e1]/90 dark:bg-slate-900/90 p-5 sm:p-6 rounded-2xl border border-[#cec8bc] dark:border-slate-800 shadow-sm backdrop-blur-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
      <div className="flex items-center gap-4">
        <div className="w-14 h-14 rounded-2xl bg-emerald-700 dark:bg-emerald-600 text-white flex items-center justify-center font-black text-xl shadow-lg shadow-emerald-800/20">
          305
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-lg sm:text-xl font-black text-[#262422] dark:text-white">
              Departamento 305 — Tipo B (80 m²)
            </h1>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-400">
              Inquilina Residente
            </span>
          </div>
          <p className="text-xs text-[#7d776f] dark:text-slate-400 mt-0.5">
            María López • Propietario Responsable:{' '}
            <span className="font-bold text-[#262422] dark:text-slate-200">Juan Pérez</span> • Alícuota:{' '}
            <span className="font-bold font-mono">5.00%</span> • Expensa mensual fijada:{' '}
            <span className="font-bold font-mono text-emerald-700 dark:text-emerald-400">Bs 775.00</span>
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
        <button
          onClick={() => onVerExtracto('Octubre 2026')}
          className="flex-1 md:flex-initial flex items-center justify-center gap-2 bg-[#ded8cc] hover:bg-[#d5cfc2] dark:bg-slate-800 dark:hover:bg-slate-700 text-[#262422] dark:text-slate-100 px-4 py-2.5 rounded-xl text-xs font-bold transition-all border border-[#cec8bc] dark:border-slate-700 cursor-pointer"
        >
          <FileText className="w-4 h-4 text-blue-700 dark:text-blue-400" />
          Ver Extracto de Expensa
        </button>
        <button
          onClick={() => {
            const pending = expensas.find((e) => e.estado === 'PENDIENTE') || expensas[0]
            onAbrirQrSimulador({
              idExpensa: 999,
              periodo: pending.periodo,
              fechaVencimiento: '2026-11-10',
              monto: pending.total,
              montoBase: pending.montoExpensa,
              montoAgua: 20,
              saldoPendiente: pending.total,
              departamento: { numero: pending.deptoNumero, tipologia: pending.tipologia }
            })
          }}
          className="flex-1 md:flex-initial flex items-center justify-center gap-2 bg-[#ded8cc] hover:bg-[#d5cfc2] dark:bg-slate-800 dark:hover:bg-slate-700 text-[#262422] dark:text-slate-100 px-4 py-2.5 rounded-xl text-xs font-bold transition-all border border-[#cec8bc] dark:border-slate-700 cursor-pointer"
        >
          <QrCode className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
          QR de Pago
        </button>
        <button
          onClick={onAbrirPagoModal}
          className="flex-1 md:flex-initial flex items-center justify-center gap-2 bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-700 text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md shadow-emerald-900/20 active:scale-95 cursor-pointer"
        >
          <Upload className="w-4 h-4" />
          Pagar Expensa
        </button>
      </div>
    </div>
  )
}
