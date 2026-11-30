// frontend\app\(copropietario)\comunicados\views\ComunicadoCard.tsx
import { Users, Printer, Trash2, CheckCircle2, AlertCircle, Clock, Pin, Mail, Phone, Share2 } from 'lucide-react'
import { ComunicadoItem } from '../types'
import { fechaHoraBolivia } from '@/lib/fecha'

interface ComunicadoCardProps {
  item: ComunicadoItem
  userRole: string
  onAbrirDetalle: (item: ComunicadoItem) => void
  onLeer: (item: ComunicadoItem) => void
  onEliminar: (item: ComunicadoItem) => void
}

export function ComunicadoCard({ item, userRole, onAbrirDetalle, onLeer, onEliminar }: ComunicadoCardProps) {
  const rawTotal = item.resumenEnvios?.total ?? item._count?.envios ?? 0
  const omitidos = item.resumenEnvios?.omitidos ?? 0
  const totalDest = Math.max(0, rawTotal - omitidos)
  const enviados = item.resumenEnvios?.enviados ?? 0
  const pendientes = item.resumenEnvios?.pendientes ?? 0
  const fallidos = item.resumenEnvios?.fallidos ?? 0
  const esCorreoOAmbos = item.canalEnvio === 'Correo' || item.canalEnvio === 'Ambos'
  const esWhatsAppOSoloSistema = item.canalEnvio === 'WhatsApp' || item.canalEnvio === 'Solo sistema'

  return (
    <div className="p-5 sm:p-6 rounded-3xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 shadow-sm hover:shadow-md transition-all space-y-3 relative overflow-hidden">
      {item.isPinned && (
        <div className="absolute top-0 right-0 bg-blue-700 text-white text-[10px] font-black uppercase tracking-wider px-3.5 py-1 rounded-bl-2xl flex items-center gap-1 shadow-xs">
          <Pin className="w-3.5 h-3.5" />
          Aviso Fijado
        </div>
      )}

      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
        <div className="space-y-2 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-blue-100 text-blue-900 dark:bg-blue-950/80 dark:text-blue-300">
              {item.categoria}
            </span>

            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-blue-100 text-blue-900 dark:bg-blue-950 dark:text-blue-300">
              {item.canalEnvio === 'Correo' ? (
                <Mail className="w-3 h-3 text-blue-600" />
              ) : item.canalEnvio === 'WhatsApp' ? (
                <Phone className="w-3 h-3 text-emerald-600" />
              ) : (
                <Share2 className="w-3 h-3 text-purple-600" />
              )}
              Canal: {item.canalEnvio}
            </span>

            <span className="text-[11px] text-[#7d776f] font-mono flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {fechaHoraBolivia(item.fechaPublicacion)}
            </span>
          </div>

          <h3 className="text-base sm:text-lg font-black text-[#262422] dark:text-white leading-snug">
            {item.titulo}
          </h3>

          <p className="text-xs sm:text-sm text-[#5c5750] dark:text-slate-300 leading-relaxed">
            {item.resumen || item.contenido.slice(0, 180) + '...'}
          </p>

          <div className="flex flex-wrap items-center gap-2 pt-2 text-xs">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              Enviado: {enviados}
            </span>
            {esCorreoOAmbos && pendientes > 0 && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300">
                <Clock className="w-3.5 h-3.5 text-amber-600" />
                Pendiente: {pendientes}
              </span>
            )}
            {esWhatsAppOSoloSistema && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                <Clock className="w-3.5 h-3.5 text-slate-500" />
                Sin envío automático
              </span>
            )}
            {fallidos > 0 && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-800 dark:bg-rose-950/80 dark:text-rose-300">
                <AlertCircle className="w-3.5 h-3.5 text-rose-600" />
                Fallido: {fallidos}
              </span>
            )}
            <span className="text-[11px] text-[#7d776f] font-semibold ml-1">
              (Total: {totalDest})
            </span>
          </div>
        </div>

        <div className="flex flex-wrap md:flex-col items-stretch md:items-end gap-2 shrink-0 pt-2 md:pt-0">
          {userRole === 'ADMINISTRADOR' && (
            <button
              type="button"
              onClick={() => onAbrirDetalle(item)}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-2xl bg-blue-700 hover:bg-blue-600 active:bg-blue-800 text-white text-xs font-black transition-all shadow-md shadow-blue-800/20 cursor-pointer"
            >
              <Users className="w-4 h-4" />
              <span>¿Quién lo recibió? ({totalDest})</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onLeer(item)}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[#dfd9ce] hover:bg-[#d5cfc2] dark:bg-slate-800 dark:hover:bg-slate-700 text-[#262422] dark:text-white text-xs font-bold border border-[#cec8bc] dark:border-slate-700 transition-all cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Imprimir Circular</span>
          </button>

          {userRole === 'ADMINISTRADOR' && (
            <button
              type="button"
              onClick={() => onEliminar(item)}
              className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-xl text-rose-700 hover:bg-rose-100 dark:text-rose-400 text-xs font-bold transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Retirar aviso</span>
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
