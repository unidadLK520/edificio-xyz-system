// frontend\app\(copropietario)\comunicados\views\CanalSelector.tsx
import { Mail, Phone, Share2, AlertCircle } from 'lucide-react'
import { CanalEnvio } from '../types'

interface CanalSelectorProps {
  formCanal: CanalEnvio
  whatsappEstado: string | null
  onCanalChange: (canal: CanalEnvio) => void
}

export function CanalSelector({ formCanal, whatsappEstado, onCanalChange }: CanalSelectorProps) {
  return (
    <div>
      <label className="block text-xs font-black text-[#262422] dark:text-white mb-1">
        2. ¿Cómo deseas que les llegue a los vecinos? *
      </label>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <button
          type="button"
          onClick={() => onCanalChange('Ambos')}
          className={`p-3 rounded-2xl border text-left flex items-center gap-3 transition-all cursor-pointer ${formCanal === 'Ambos'
              ? 'bg-blue-700 text-white border-blue-600 shadow-md ring-2 ring-blue-500/20'
              : 'bg-[#dfd9ce] hover:bg-[#d5cfc2] dark:bg-slate-800 dark:hover:bg-slate-700 text-[#262422] dark:text-white border-[#cec8bc] dark:border-slate-700'
            }`}
        >
          <div className="w-9 h-9 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center shrink-0">
            <Share2 className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-extrabold">WhatsApp + Correo</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onCanalChange('WhatsApp')}
          className={`p-3 rounded-2xl border text-left flex items-center gap-3 transition-all cursor-pointer ${formCanal === 'WhatsApp'
              ? 'bg-emerald-700 text-white border-emerald-600 shadow-md ring-2 ring-emerald-500/20'
              : 'bg-[#dfd9ce] hover:bg-[#d5cfc2] dark:bg-slate-800 dark:hover:bg-slate-700 text-[#262422] dark:text-white border-[#cec8bc] dark:border-slate-700'
            }`}
        >
          <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
            <Phone className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-extrabold">Solo por WhatsApp</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onCanalChange('Correo')}
          className={`p-3 rounded-2xl border text-left flex items-center gap-3 transition-all cursor-pointer ${formCanal === 'Correo'
              ? 'bg-blue-700 text-white border-blue-600 shadow-md ring-2 ring-blue-500/20'
              : 'bg-[#dfd9ce] hover:bg-[#d5cfc2] dark:bg-slate-800 dark:hover:bg-slate-700 text-[#262422] dark:text-white border-[#cec8bc] dark:border-slate-700'
            }`}
        >
          <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
            <Mail className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-extrabold">Por Correo Electrónico</div>
          </div>
        </button>
      </div>

      {((formCanal === 'WhatsApp' || formCanal === 'Ambos') && whatsappEstado !== 'conectado') && (
        <div className="mt-2.5 p-3 bg-amber-100 dark:bg-amber-950/70 border border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200 rounded-xl flex items-center gap-2 text-xs font-bold">
          <AlertCircle className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <span>WhatsApp no está conectado (estado actual: {whatsappEstado || 'desconectado'}). No es posible enviar avisos por este canal.</span>
        </div>
      )}
    </div>
  )
}
