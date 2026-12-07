// frontend\app\(copropietario)\mi-cuenta\ExpensasTable.tsx
import { Receipt, FileText, CheckCircle2, Clock, AlertCircle, Eye, Upload, TrendingUp } from 'lucide-react'
import { ExpensaResidenteItem } from './types'

interface ExpensasTableProps {
  expensas: ExpensaResidenteItem[]
  deptoNumero?: string
  onVerExtracto: (periodo: string) => void
  onAbrirMoraModal: (expensa: any) => void
  onVerRecibo: (expensa: ExpensaResidenteItem) => void
  onPagarExpensa: (expensa: ExpensaResidenteItem) => void
}

export function ExpensasTable({
  expensas,
  deptoNumero = '305',
  onVerExtracto,
  onAbrirMoraModal,
  onVerRecibo,
  onPagarExpensa
}: ExpensasTableProps) {
  return (
    <div className="bg-[#ede9e1]/80 dark:bg-slate-900/80 p-5 sm:p-6 rounded-2xl border border-[#cec8bc] dark:border-slate-800 shadow-xs space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#cec8bc] dark:border-slate-800 pb-3">
        <div>
          <h2 className="text-base font-bold text-[#262422] dark:text-white flex items-center gap-2">
            <Receipt className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
            Historial de Expensas Comunes (Dpto {deptoNumero})
          </h2>
          <p className="text-xs text-[#7d776f] dark:text-slate-400">
            Desglose de cuotas mensuales de áreas comunes recaudadas por la administración del edificio.
          </p>
        </div>

        <button
          onClick={() => onVerExtracto('Octubre 2026')}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#cec8bc] dark:border-slate-700 bg-[#dfd9ce] hover:bg-[#d5cfc2] dark:bg-slate-800 text-xs font-bold text-[#262422] dark:text-white transition-all cursor-pointer self-start sm:self-auto"
        >
          <FileText className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />
          Ver Extracto de Gastos (Bs 15.500)
        </button>
      </div>

      {/* Tarjetas Móvil */}
      <div className="block md:hidden divide-y divide-[#cec8bc]/60 dark:divide-slate-800">
        {expensas.map((item) => (
          <div key={`mob-${item.id}`} className="py-3 space-y-2 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-sm text-[#262422] dark:text-white">{item.periodo}</span>
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  item.estado === 'PAGADA'
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-400'
                    : item.estado === 'EN_REVISION'
                    ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-400'
                    : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-400'
                }`}
              >
                {item.estado}
              </span>
            </div>
            <div className="flex items-center justify-between text-[11px] text-[#7d776f]">
              <span>Vence: {item.vencimiento}</span>
              <span className="font-mono font-black text-sm text-[#262422] dark:text-white">
                Bs. {item.total.toFixed(2)}
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-end gap-1.5 pt-1">
              <button
                onClick={() => onVerExtracto(item.periodo)}
                className="px-2.5 py-1 rounded-lg bg-blue-100 text-blue-800 dark:bg-blue-950/50 dark:text-blue-300 text-[11px] font-bold cursor-pointer"
              >
                Extracto
              </button>
              {item.estado === 'PAGADA' ? (
                <button
                  onClick={() => onVerRecibo(item)}
                  className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Eye className="w-3 h-3" />
                  Ver Recibo
                </button>
              ) : (
                <button
                  onClick={() => onPagarExpensa(item)}
                  className="px-2.5 py-1 rounded-lg bg-emerald-700 text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Upload className="w-3 h-3" />
                  Pagar
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Tabla Escritorio */}
      <div className="hidden md:block overflow-x-auto scrollbar-thin">
        <table className="w-full text-left text-xs min-w-[650px]">
          <thead>
            <tr className="border-b border-[#cec8bc] dark:border-slate-800 text-[#7d776f] dark:text-slate-400 font-bold uppercase tracking-wider">
              <th className="pb-3 px-3">Período</th>
              <th className="pb-3 px-3">Vencimiento</th>
              <th className="pb-3 px-3">Expensa Mensual</th>
              <th className="pb-3 px-3">Total a Pagar</th>
              <th className="pb-3 px-3">Pagado Por</th>
              <th className="pb-3 px-3">Estado</th>
              <th className="pb-3 px-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#cec8bc]/50 dark:divide-slate-800/60">
            {expensas.map((item) => (
              <tr
                key={item.id}
                className="hover:bg-[#e4ded4]/60 dark:hover:bg-slate-800/40 transition-colors"
              >
                <td className="py-3.5 px-3 font-bold text-[#262422] dark:text-white">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                    <span>{item.periodo}</span>
                  </div>
                </td>
                <td className="py-3.5 px-3 font-mono text-[#7d776f] dark:text-slate-400">
                  {item.vencimiento}
                </td>
                <td className="py-3.5 px-3 font-mono">Bs. {item.montoExpensa.toFixed(2)}</td>
                <td className="py-3.5 px-3 font-mono font-bold text-sm text-[#262422] dark:text-white">
                  Bs. {item.total.toFixed(2)}
                </td>
                <td className="py-3.5 px-3 text-[#5c5750] dark:text-slate-300">
                  {item.pagadoPor || 'Pendiente'}
                </td>
                <td className="py-3.5 px-3">
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      item.estado === 'PAGADA'
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-400'
                        : item.estado === 'EN_REVISION'
                          ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-400'
                          : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-400'
                    }`}
                  >
                    {item.estado === 'PAGADA' && <CheckCircle2 className="w-3 h-3" />}
                    {item.estado === 'EN_REVISION' && <Clock className="w-3 h-3" />}
                    {item.estado === 'PENDIENTE' && <AlertCircle className="w-3 h-3" />}
                    {item.estado}
                  </span>
                </td>
                <td className="py-3.5 px-3 text-right">
                  <div className="flex items-center justify-end gap-1.5">
                    <button
                      onClick={() => onVerExtracto(item.periodo)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-100 text-blue-800 hover:bg-blue-200 dark:bg-blue-950/50 dark:text-blue-300 text-xs font-bold transition-all cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      Extracto
                    </button>

                    {item.estado !== 'PAGADA' && (
                      <button
                        onClick={() =>
                          onAbrirMoraModal({
                            departamento: { numero: item.deptoNumero, tipologia: item.tipologia },
                            propietarioNombre: item.propietario,
                            inquilinoNombre: item.inquilino,
                            montoBase: item.montoExpensa,
                            saldoPendiente: item.total,
                            fechaVencimiento: item.vencimiento.includes('/')
                              ? item.vencimiento.split('/').reverse().join('-')
                              : item.vencimiento,
                            periodo: item.periodo
                          })
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-100 text-rose-800 hover:bg-rose-200 dark:bg-rose-950/50 dark:text-rose-300 text-xs font-bold transition-all cursor-pointer"
                      >
                        <TrendingUp className="w-3.5 h-3.5" />
                        Mora
                      </button>
                    )}

                    {item.estado === 'PAGADA' ? (
                      <button
                        onClick={() => onVerRecibo(item)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-100 text-emerald-800 hover:bg-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:hover:bg-emerald-900/50 text-xs font-bold transition-all cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Ver Recibo
                      </button>
                    ) : (
                      <button
                        onClick={() => onPagarExpensa(item)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-700 text-white hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-700 text-xs font-bold transition-all shadow-xs cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        Pagar
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
