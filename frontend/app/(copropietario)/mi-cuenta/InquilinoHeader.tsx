// frontend/app/(copropietario)/mi-cuenta/InquilinoHeader.tsx
import { FileText, QrCode, Upload } from 'lucide-react'
import { ExpensaResidenteItem, UnidadPropietarioItem } from './types'

interface InquilinoHeaderProps {
  expensas: ExpensaResidenteItem[]
  unidadActiva?: UnidadPropietarioItem | null
  usandoDatosReales?: boolean
  onVerExtracto: (periodo: string) => void
  onAbrirQrSimulador: (expensa: any) => void
  onAbrirPagoModal: () => void
}

export function InquilinoHeader({
  expensas,
  unidadActiva,
  usandoDatosReales,
  onVerExtracto,
  onAbrirQrSimulador,
  onAbrirPagoModal,
}: InquilinoHeaderProps) {
  const numero = unidadActiva?.numero || expensas[0]?.deptoNumero || '—'
  const tipo = unidadActiva?.tipo || expensas[0]?.tipologia || 'Estándar'
  const area = unidadActiva?.areaM2 || 80
  const prop = unidadActiva?.propietarioNombre || expensas[0]?.propietario || 'Propietario Titular'
  const ocupante = unidadActiva?.inquilinoNombre || expensas[0]?.inquilino || 'Titular Residente'
  const expensaBase = unidadActiva?.expensaMes || expensas[0]?.montoExpensa || 0
  const primerPeriodo = expensas[0]?.periodo || 'Período Actual'

  return (
    <div className="bg-[#ede9e1]/90 dark:bg-slate-900/90 p-4 sm:p-6 rounded-2xl border border-[#cec8bc] dark:border-slate-800 shadow-sm backdrop-blur-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
      <div className="flex items-center gap-3 sm:gap-4 min-w-0">
        <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-emerald-700 dark:bg-emerald-600 text-white flex items-center justify-center font-black text-base sm:text-xl shadow-lg shadow-emerald-800/20 shrink-0">
          {numero}
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-base sm:text-xl font-black text-[#262422] dark:text-white truncate">
              Departamento {numero} — {tipo} ({area} m²)
            </h1>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-400">
              {usandoDatosReales ? 'Cuenta Sincronizada' : 'Vista Residente'}
            </span>
          </div>
          <p className="text-xs text-[#7d776f] dark:text-slate-400 mt-0.5">
            {ocupante} • Propietario:{' '}
            <span className="font-bold text-[#262422] dark:text-slate-200">{prop}</span> • Expensa base:{' '}
            <span className="font-bold font-mono text-emerald-700 dark:text-emerald-400">
              Bs {expensaBase.toFixed(2)}
            </span>
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-2 sm:gap-3 w-full md:w-auto">
        <button
          onClick={() => onVerExtracto(primerPeriodo)}
          className="flex items-center justify-center gap-2 bg-[#ded8cc] hover:bg-[#d5cfc2] dark:bg-slate-800 dark:hover:bg-slate-700 text-[#262422] dark:text-slate-100 px-3.5 py-2 rounded-xl text-xs font-bold transition-all border border-[#cec8bc] dark:border-slate-700 cursor-pointer"
        >
          <FileText className="w-4 h-4 text-blue-700 dark:text-blue-400" />
          Ver Extracto
        </button>
        <button
          onClick={() => {
            const pending = expensas.find((e) => e.estado === 'PENDIENTE' || e.estado === 'EN_MORA') || expensas[0]
            if (!pending) return
            onAbrirQrSimulador({
              idExpensa: pending.idExpensaReal || Number(pending.id) || 0,
              periodo: pending.periodo,
              fechaVencimiento: pending.vencimiento,
              monto: pending.total,
              montoBase: pending.montoExpensa,
              montoAgua: 0,
              saldoPendiente: pending.total,
              departamento: { numero: pending.deptoNumero, tipologia: pending.tipologia },
              propietarioNombre: pending.propietario,
              inquilinoNombre: pending.inquilino,
            })
          }}
          className="flex items-center justify-center gap-2 bg-[#ded8cc] hover:bg-[#d5cfc2] dark:bg-slate-800 dark:hover:bg-slate-700 text-[#262422] dark:text-slate-100 px-3.5 py-2 rounded-xl text-xs font-bold transition-all border border-[#cec8bc] dark:border-slate-700 cursor-pointer"
        >
          <QrCode className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
          QR de Pago
        </button>
        <button
          onClick={onAbrirPagoModal}
          className="flex items-center justify-center gap-2 bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-700 text-white px-3.5 py-2 rounded-xl text-xs font-bold transition-all shadow-md shadow-emerald-900/20 active:scale-95 cursor-pointer"
        >
          <Upload className="w-4 h-4" />
          Pagar Expensa
        </button>
      </div>
    </div>
  )
}
