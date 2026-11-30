// frontend\app\(copropietario)\comunicados\WhatsAppSimulator.tsx
import { Smartphone, Smile, CheckCheck } from 'lucide-react'

interface WhatsAppSimulatorProps {
  titulo: string
  contenido: string
}

export function WhatsAppSimulator({ titulo, contenido }: WhatsAppSimulatorProps) {
  return (
    <div className="lg:col-span-5 space-y-4">
      <div className="p-4 rounded-3xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 shadow-sm space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-[#cec8bc] dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-emerald-600" />
            <span className="text-xs font-black text-[#262422] dark:text-white uppercase tracking-wider">
              Así les llegará al WhatsApp
            </span>
          </div>
          <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 dark:bg-emerald-950 px-2 py-0.5 rounded-full">
            Simulación en Vivo
          </span>
        </div>

        <div className="w-full max-w-sm mx-auto bg-slate-900 rounded-[32px] p-2.5 shadow-2xl border-4 border-slate-700">
          <div className="bg-[#efeae2] dark:bg-[#0b141a] rounded-[24px] overflow-hidden flex flex-col h-[480px]">
            <div className="bg-[#008069] text-white p-3 flex items-center gap-2.5 shadow-sm shrink-0">
              <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center font-bold text-xs">
                🏢
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold truncate leading-tight">
                  Edificio XYZ Administración
                </div>
                <div className="text-[10px] text-emerald-100 truncate">
                  en línea • Cuenta oficial
                </div>
              </div>
            </div>

            <div className="flex-1 p-3 overflow-y-auto space-y-3 flex flex-col justify-end">
              <div className="self-start max-w-[92%] bg-white dark:bg-[#1f2c34] p-3 rounded-2xl rounded-tl-none shadow-sm space-y-1.5 text-xs text-[#111b21] dark:text-[#e9edef] border border-black/5">
                <div className="font-extrabold text-emerald-700 dark:text-emerald-400 text-[11px] flex items-center gap-1">
                  <span>📌 {titulo || 'Título del Aviso'}</span>
                </div>

                <div className="text-[11px] whitespace-pre-line leading-relaxed text-[#3b4a54] dark:text-[#d1d7db] font-sans">
                  {contenido ||
                    'Estimados vecinos: Por favor tomen en cuenta el comunicado emitido por la administración...'}
                </div>

                <div className="flex items-center justify-between pt-1 border-t border-black/5 dark:border-white/5 text-[9px] text-[#667781] dark:text-[#8696a0]">
                  <span>Condominio Edificio XYZ</span>
                  <span className="flex items-center gap-1 font-mono">
                    {new Date().toLocaleTimeString('es-BO', {
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                    <CheckCheck className="w-3.5 h-3.5 text-blue-500 inline" />
                  </span>
                </div>
              </div>
            </div>

            <div className="p-2 bg-[#f0f2f5] dark:bg-[#202c33] flex items-center gap-2 text-slate-400 text-xs shrink-0">
              <Smile className="w-4 h-4" />
              <div className="flex-1 bg-white dark:bg-[#2a3942] rounded-full px-3 py-1 text-[11px] text-slate-400">
                Responder al administrador...
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
