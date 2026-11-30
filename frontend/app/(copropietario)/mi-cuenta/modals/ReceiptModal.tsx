// frontend\app\(copropietario)\mi-cuenta\modals\ReceiptModal.tsx
import { X, ShieldCheck, Printer } from 'lucide-react'
import { ExpensaResidenteItem } from '../types'

interface ReceiptModalProps {
  isOpen: boolean
  receipt: ExpensaResidenteItem | null
  onCerrar: () => void
}

export function ReceiptModal({ isOpen, receipt, onCerrar }: ReceiptModalProps) {
  if (!isOpen || !receipt) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="bg-white dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 w-full max-w-lg rounded-2xl shadow-2xl p-6 space-y-4 animate-in fade-in zoom-in-95 duration-200 text-[#262422] dark:text-slate-100 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b pb-3 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
            <h3 className="font-black text-base uppercase tracking-tight">Recibo Oficial de Caja — Expensas</h3>
          </div>
          <button onClick={onCerrar} className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-4 bg-slate-50 dark:bg-slate-950/60 space-y-3">
          <div className="flex justify-between items-start text-xs">
            <div>
              <div className="font-black text-sm text-emerald-800 dark:text-emerald-400">EDIFICIO RESIDENCIAL XYZ</div>
              <div className="text-[11px] text-slate-500">NIT: 1029384029 • Cochabamba, Bolivia</div>
            </div>
            <div className="text-right">
              <div className="font-mono font-bold text-slate-900 dark:text-white">{receipt.nroComprobante}</div>
              <div className="text-[11px] text-slate-500 font-mono">Fecha de Pago: {receipt.fechaPago}</div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs border-t pt-2 dark:border-slate-800">
            <div>
              <span className="text-slate-500 block text-[10px] uppercase font-bold">Departamento:</span>
              <span className="font-bold text-slate-900 dark:text-white">Dpto {receipt.deptoNumero} ({receipt.tipologia})</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[10px] uppercase font-bold">Propietario Responsable:</span>
              <span className="font-bold text-slate-900 dark:text-white">{receipt.propietario}</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[10px] uppercase font-bold">Inquilino Asignado:</span>
              <span>{receipt.inquilino || 'Ninguno'}</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[10px] uppercase font-bold">Pagado Por:</span>
              <span className="font-bold text-emerald-700 dark:text-emerald-400">{receipt.pagadoPor || 'Titular'}</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[10px] uppercase font-bold">Concepto:</span>
              <span>Expensa Común {receipt.periodo}</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[10px] uppercase font-bold">Canal:</span>
              <span>{receipt.metodoPago}</span>
            </div>
          </div>
        </div>

        <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-3 bg-slate-50 dark:bg-slate-950/60 space-y-1.5 text-xs">
          <div className="flex justify-between items-center text-[10px] font-bold text-slate-500 uppercase pb-1 border-b dark:border-slate-800">
            <span>Extracto Composición de la Expensa</span>
            <span>Base Edificio: Bs 15.500 (Alícuota 5%)</span>
          </div>
          <div className="flex justify-between text-[11px]"><span className="text-slate-600 dark:text-slate-300">• Seguridad y Vigilancia 24/7 (36.13%)</span><span className="font-mono">Bs. {(receipt.total * 0.3613).toFixed(2)}</span></div>
          <div className="flex justify-between text-[11px]"><span className="text-slate-600 dark:text-slate-300">• Administración Central y Gestión (22.58%)</span><span className="font-mono">Bs. {(receipt.total * 0.2258).toFixed(2)}</span></div>
          <div className="flex justify-between text-[11px]"><span className="text-slate-600 dark:text-slate-300">• Limpieza e Insumos Comunes (14.19%)</span><span className="font-mono">Bs. {(receipt.total * 0.1419).toFixed(2)}</span></div>
          <div className="flex justify-between text-[11px]"><span className="text-slate-600 dark:text-slate-300">• Mantenimiento de Edificación (9.68%)</span><span className="font-mono">Bs. {(receipt.total * 0.0968).toFixed(2)}</span></div>
          <div className="flex justify-between text-[11px]"><span className="text-slate-600 dark:text-slate-300">• Electricidad Común ELFEC (5.16%)</span><span className="font-mono">Bs. {(receipt.total * 0.0516).toFixed(2)}</span></div>
          <div className="flex justify-between text-[11px]"><span className="text-slate-600 dark:text-slate-300">• Mantenimiento Ascensor Otis (4.52%)</span><span className="font-mono">Bs. {(receipt.total * 0.0452).toFixed(2)}</span></div>
          <div className="flex justify-between text-[11px]"><span className="text-slate-600 dark:text-slate-300">• Agua Común SEMAPA (1.94%)</span><span className="font-mono">Bs. {(receipt.total * 0.0194).toFixed(2)}</span></div>
          <div className="flex justify-between text-[11px]"><span className="text-slate-600 dark:text-slate-300">• Imprevistos y Fondo Menor (5.80%)</span><span className="font-mono">Bs. {(receipt.total * 0.058).toFixed(2)}</span></div>
        </div>

        <div className="space-y-1.5 text-xs">
          <div className="flex justify-between py-2 text-sm font-black text-emerald-800 dark:text-emerald-400 border-t-2 border-slate-900 dark:border-slate-100">
            <span>TOTAL EXPENSA RECAUDADA</span>
            <span className="font-mono">Bs. {receipt.total.toFixed(2)}</span>
          </div>
        </div>

        <div className="text-[10px] text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/40 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800">
          ℹ️ Comprobante oficial de expensas. La administración no cobra alquileres ni servicios de medidores individuales (ELFEC/Agua domiciliaria).
        </div>

        <div className="flex justify-end gap-2 border-t pt-3 dark:border-slate-800">
          <button onClick={onCerrar} className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer">Cerrar</button>
          <button onClick={() => window.print()} className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white transition-all shadow-md cursor-pointer">
            <Printer className="w-4 h-4" />
            Imprimir Recibo
          </button>
        </div>
      </div>
    </div>
  )
}
