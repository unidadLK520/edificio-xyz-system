// frontend\app\(copropietario)\mi-cuenta\modals\PaymentModal.tsx
import { X, Upload } from 'lucide-react'
import { ExpensaResidenteItem } from '../types'

interface PaymentModalProps {
  isOpen: boolean
  expensas: ExpensaResidenteItem[]
  paymentForm: any
  onCerrar: () => void
  onSubmit: (e: React.FormEvent) => void
  onFormChange: (form: any) => void
}

export function PaymentModal({ isOpen, expensas, paymentForm, onCerrar, onSubmit, onFormChange }: PaymentModalProps) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 w-full max-w-lg rounded-2xl shadow-2xl p-6 space-y-4 animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between border-b border-[#cec8bc] dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-700 text-white">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-[#262422] dark:text-white">
                Reportar Pago de Expensa (Dpto 305)
              </h3>
              <p className="text-xs text-[#7d776f] dark:text-slate-400">
                Ingresa los datos del pago directo a la cuenta de la administración.
              </p>
            </div>
          </div>
          <button onClick={onCerrar} className="text-[#7d776f] hover:text-[#262422] dark:hover:text-white p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#5c5750] dark:text-slate-300 mb-1">
                Expensa a Cancelar
              </label>
              <select
                value={paymentForm.expensaId}
                onChange={(e) => onFormChange({ ...paymentForm, expensaId: e.target.value })}
                className="w-full bg-[#ded8cc] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 text-[#262422] dark:text-slate-100 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-600"
              >
                {expensas.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.periodo} — Bs. {e.total.toFixed(2)} ({e.estado})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#5c5750] dark:text-slate-300 mb-1">
                Monto a Transferir (Bs.)
              </label>
              <input
                type="number"
                step="0.01"
                required
                value={paymentForm.monto}
                onChange={(e) => onFormChange({ ...paymentForm, monto: e.target.value })}
                className="w-full bg-[#ded8cc] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 text-[#262422] dark:text-slate-100 rounded-xl px-3 py-2 text-xs font-mono font-bold focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#5c5750] dark:text-slate-300 mb-1">
                Pagado Por (Nombre) *
              </label>
              <input
                type="text"
                required
                value={paymentForm.pagadoPorNombre}
                onChange={(e) => onFormChange({ ...paymentForm, pagadoPorNombre: e.target.value })}
                className="w-full bg-[#ded8cc] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 text-[#262422] dark:text-slate-100 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#5c5750] dark:text-slate-300 mb-1">
                Rol del Pagador
              </label>
              <select
                value={paymentForm.pagadoPorRol}
                onChange={(e) => onFormChange({ ...paymentForm, pagadoPorRol: e.target.value })}
                className="w-full bg-[#ded8cc] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 text-[#262422] dark:text-slate-100 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-600"
              >
                <option value="Inquilina">Inquilino (por acuerdo con dueño)</option>
                <option value="Propietario">Propietario Titular</option>
                <option value="Apoderado">Persona Autorizada</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#5c5750] dark:text-slate-300 mb-1">
                Método de Pago
              </label>
              <select
                value={paymentForm.metodo}
                onChange={(e) => onFormChange({ ...paymentForm, metodo: e.target.value })}
                className="w-full bg-[#ded8cc] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 text-[#262422] dark:text-slate-100 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-600"
              >
                <option value="QR_SIMPLE">QR Simple Interbancario</option>
                <option value="TRANSFERENCIA">Transferencia Bancaria (BMSC)</option>
                <option value="DEPOSITO">Depósito en Ventanilla</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#5c5750] dark:text-slate-300 mb-1">
                Nro. de Operación / Ref.
              </label>
              <input
                type="text"
                required
                placeholder="Ej. 902184712"
                value={paymentForm.nroReferencia}
                onChange={(e) => onFormChange({ ...paymentForm, nroReferencia: e.target.value })}
                className="w-full bg-[#ded8cc] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 text-[#262422] dark:text-slate-100 rounded-xl px-3 py-2 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>
          </div>

          <div className="pt-3 flex justify-end gap-2 border-t border-[#cec8bc] dark:border-slate-800">
            <button
              type="button"
              onClick={onCerrar}
              className="px-4 py-2 rounded-xl text-xs font-bold text-[#5c5750] dark:text-slate-400 hover:bg-[#ded8cc] dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white transition-all shadow-md active:scale-95 cursor-pointer"
            >
              Enviar para Conciliación
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
