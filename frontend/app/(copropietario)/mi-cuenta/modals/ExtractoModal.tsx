// frontend\app\(copropietario)\mi-cuenta\modals\ExtractoModal.tsx
import { X, FileText, Printer } from 'lucide-react'
import { RUBROS_GASTOS_COMUNES } from '../constants'

interface ExtractoModalProps {
  isOpen: boolean
  periodo: string
  onCerrar: () => void
}

export function ExtractoModal({ isOpen, periodo, onCerrar }: ExtractoModalProps) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 w-full max-w-2xl rounded-2xl shadow-2xl p-6 space-y-4 max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between border-b border-[#cec8bc] dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 rounded-xl">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-[#262422] dark:text-white">
                Extracto de Gastos Comunes — Dpto 305 ({periodo})
              </h3>
              <p className="text-xs text-[#7d776f] dark:text-slate-400">
                Composición y liquidación analítica de los rubros comunes que financia la expensa.
              </p>
            </div>
          </div>
          <button onClick={onCerrar} className="text-[#7d776f] hover:text-[#262422] dark:hover:text-white p-1 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="bg-white/80 dark:bg-slate-950/80 p-4 rounded-xl border border-[#cec8bc] dark:border-slate-800 text-xs space-y-2.5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center sm:text-left">
            <div>
              <span className="text-[#7d776f] text-[10px] uppercase font-bold block">Período</span>
              <span className="font-bold text-[#262422] dark:text-white">{periodo}</span>
            </div>
            <div>
              <span className="text-[#7d776f] text-[10px] uppercase font-bold block">Gastos Totales Edificio</span>
              <span className="font-bold font-mono text-emerald-700 dark:text-emerald-400">Bs 15.500,00</span>
            </div>
            <div>
              <span className="text-[#7d776f] text-[10px] uppercase font-bold block">Superficie Privada</span>
              <span className="font-bold font-mono">80.00 m² (Tipo B)</span>
            </div>
            <div>
              <span className="text-[#7d776f] text-[10px] uppercase font-bold block">Alícuota Aplicada</span>
              <span className="font-bold font-mono text-emerald-700 dark:text-emerald-400">5.00%</span>
            </div>
          </div>

          <div className="border-t border-slate-200 dark:border-slate-800 pt-2 flex flex-wrap justify-between items-center text-[11px] gap-2">
            <span><strong>Propietario Responsable:</strong> Juan Pérez</span>
            <span><strong>Ocupante Actual:</strong> María López (Inquilina)</span>
            <span><strong>Total Expensa Asignada:</strong> <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400 text-xs">Bs 775.00</span></span>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-[#cec8bc] dark:border-slate-800">
          <table className="w-full text-left text-xs bg-white dark:bg-slate-950">
            <thead>
              <tr className="border-b border-[#cec8bc] dark:border-slate-800 bg-[#dfd9ce]/60 dark:bg-slate-900/60 text-[#7d776f] dark:text-slate-400 font-bold uppercase text-[10px]">
                <th className="py-2.5 px-3">Rubro de Gasto Común</th>
                <th className="py-2.5 px-3 text-right">Presupuesto Edificio</th>
                <th className="py-2.5 px-3 text-right">% Ponderado</th>
                <th className="py-2.5 px-3 text-right font-extrabold text-emerald-800 dark:text-emerald-400">Cuota Dpto 305 (5%)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {RUBROS_GASTOS_COMUNES.map((r, idx) => {
                const cuotaRubro = 775.0 * (r.porcentaje / 100)
                return (
                  <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-900/40">
                    <td className="py-2 px-3 font-medium text-[#262422] dark:text-slate-200">{r.concepto}</td>
                    <td className="py-2 px-3 text-right font-mono text-[#7d776f] dark:text-slate-400">Bs. {r.totalPresupuesto.toFixed(2)}</td>
                    <td className="py-2 px-3 text-right font-mono text-[#7d776f] dark:text-slate-400">{r.porcentaje.toFixed(2)}%</td>
                    <td className="py-2 px-3 text-right font-mono font-bold text-[#262422] dark:text-white">Bs. {cuotaRubro.toFixed(2)}</td>
                  </tr>
                )
              })}
              <tr className="border-t-2 border-slate-900 dark:border-slate-200 font-black bg-slate-50 dark:bg-slate-900">
                <td className="py-2.5 px-3 uppercase text-[11px]">Total Liquidación de Gastos</td>
                <td className="py-2.5 px-3 text-right font-mono">Bs. 15.500,00</td>
                <td className="py-2.5 px-3 text-right font-mono">100.00%</td>
                <td className="py-2.5 px-3 text-right font-mono text-emerald-700 dark:text-emerald-400 text-sm">Bs. 775,00</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="grid grid-cols-3 gap-2 text-center text-xs bg-[#dfd9ce]/40 dark:bg-slate-950/40 p-2.5 rounded-xl border border-[#cec8bc] dark:border-slate-800">
          <div>
            <span className="text-[10px] text-[#7d776f] uppercase font-bold block">Tipo A (60 m² • 3.75%)</span>
            <span className="font-mono font-bold text-emerald-800 dark:text-emerald-400">Bs. 581,25</span>
          </div>
          <div className="border-2 border-emerald-600/40 rounded-lg p-1 bg-emerald-50/50 dark:bg-emerald-950/20">
            <span className="text-[10px] text-emerald-800 dark:text-emerald-300 uppercase font-black block">Tipo B (80 m² • 5.00%) ★</span>
            <span className="font-mono font-black text-emerald-800 dark:text-emerald-400">Bs. 775,00</span>
          </div>
          <div>
            <span className="text-[10px] text-[#7d776f] uppercase font-bold block">Tipo C (100 m² • 6.25%)</span>
            <span className="font-mono font-bold text-emerald-800 dark:text-emerald-400">Bs. 968,75</span>
          </div>
        </div>

        <div className="text-[10px] text-[#7d776f] bg-blue-50 dark:bg-blue-950/30 p-2.5 rounded-xl border border-blue-200 dark:border-blue-800 leading-relaxed">
          ℹ️ <strong>Transparencia Administrativa:</strong> Este extracto demuestra a dónde se destina cada boliviano aportado en la expensa común del edificio. El alquiler de Bs 3,000 es un acuerdo privado directo entre propietario e inquilino y no forma parte de este cobro administrativo.
        </div>

        <div className="flex justify-end gap-2 pt-2 border-t border-[#cec8bc] dark:border-slate-800">
          <button onClick={onCerrar} className="px-4 py-2 rounded-xl text-xs font-bold text-[#5c5750] dark:text-slate-400 hover:bg-[#ded8cc] dark:hover:bg-slate-800 transition-colors cursor-pointer">Cerrar</button>
          <button onClick={() => window.print()} className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white transition-all shadow-md cursor-pointer">
            <Printer className="w-4 h-4" />
            Imprimir Extracto
          </button>
        </div>
      </div>
    </div>
  )
}
