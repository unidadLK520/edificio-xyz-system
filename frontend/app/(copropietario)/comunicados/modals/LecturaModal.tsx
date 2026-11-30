// frontend\app\(copropietario)\comunicados\modals\LecturaModal.tsx
import { Printer, X } from 'lucide-react'
import { ComunicadoItem } from '../types'
import { fechaSolo } from '@/lib/fecha'

interface LecturaModalProps {
  comunicado: ComunicadoItem | null
  onCerrar: () => void
}

export function LecturaModal({ comunicado, onCerrar }: LecturaModalProps) {
  if (!comunicado) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 w-full max-w-2xl rounded-3xl shadow-2xl p-6 sm:p-8 space-y-5 max-h-[92vh] flex flex-col justify-between">
        <div className="space-y-4 overflow-y-auto pr-1">
          <div className="border-b-2 border-slate-700 pb-3 text-center space-y-1">
            <div className="text-xs uppercase font-mono tracking-widest text-[#7d776f]">
              CONDOMINIO RESIDENCIAL EDIFICIO XYZ
            </div>
            <div className="text-sm font-black text-[#262422] dark:text-white uppercase">
              CIRCULAR OFICIAL A COPROPIETARIOS Y RESIDENTES
            </div>
            <div className="text-[11px] text-[#7d776f]">
              Santa Cruz de la Sierra • Bolivia • {fechaSolo(comunicado.fechaPublicacion)}
            </div>
          </div>

          <div className="text-center space-y-1 pt-1">
            <h2 className="text-lg sm:text-xl font-black text-[#262422] dark:text-white">
              {comunicado.titulo}
            </h2>
            <span className="inline-block px-3 py-0.5 rounded-full text-[10px] font-black bg-blue-100 text-blue-900">
              {comunicado.categoria}
            </span>
          </div>

          <div className="p-5 rounded-2xl bg-white dark:bg-slate-950 border border-[#cec8bc] dark:border-slate-800 text-xs sm:text-sm text-[#262422] dark:text-slate-200 whitespace-pre-line leading-relaxed font-sans shadow-inner">
            {comunicado.contenido}
          </div>

          <div className="pt-4 flex justify-between items-end text-xs text-[#7d776f]">
            <div>
              <div className="font-bold text-[#262422] dark:text-white">
                Administración Edificio XYZ
              </div>
              <div>Comité de Convivencia y Mantenimiento</div>
            </div>
            <div className="text-right italic">
              Documento oficial emitido vía plataforma digital
            </div>
          </div>
        </div>

        <div className="pt-3 border-t border-[#cec8bc] dark:border-slate-800 flex justify-between items-center">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-700 hover:bg-blue-600 text-white text-xs font-bold rounded-2xl cursor-pointer shadow-md"
          >
            <Printer className="w-4 h-4" />
            <span>Imprimir Circular (para ascensor o vitrina)</span>
          </button>

          <button
            type="button"
            onClick={onCerrar}
            className="px-5 py-2.5 bg-[#dfd9ce] hover:bg-[#d5cfc2] dark:bg-slate-800 text-xs font-bold rounded-2xl cursor-pointer"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  )
}
