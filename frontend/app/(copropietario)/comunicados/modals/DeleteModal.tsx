// frontend\app\(copropietario)\comunicados\modals\DeleteModal.tsx
import { Trash2, X } from 'lucide-react'
import { ComunicadoItem } from '../types'

interface DeleteModalProps {
  comunicado: ComunicadoItem | null
  onCerrar: () => void
  onConfirmar: () => void
}

export function DeleteModal({ comunicado, onCerrar, onConfirmar }: DeleteModalProps) {
  if (!comunicado) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 w-full max-w-md rounded-3xl shadow-2xl p-6 space-y-4 text-center">
        <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
          <Trash2 className="w-6 h-6" />
        </div>
        <div className="space-y-1">
          <h3 className="font-black text-base text-[#262422] dark:text-white">
            ¿Deseas retirar este aviso?
          </h3>
          <p className="text-xs text-[#7d776f]">
            El comunicado &quot;{comunicado.titulo}&quot; dejará de aparecer en la cartelera de los vecinos.
          </p>
        </div>
        <div className="flex items-center justify-center gap-2 pt-2">
          <button
            type="button"
            onClick={onCerrar}
            className="px-4 py-2.5 rounded-xl bg-[#dfd9ce] text-xs font-bold cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirmar}
            className="px-4 py-2.5 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-bold shadow-md cursor-pointer"
          >
            Sí, retirar aviso
          </button>
        </div>
      </div>
    </div>
  )
}
