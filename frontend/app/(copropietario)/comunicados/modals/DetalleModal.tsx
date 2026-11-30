// frontend\app\(copropietario)\comunicados\modals\DetalleModal.tsx
import { X, CheckCheck, AlertCircle, Clock, RotateCcw } from 'lucide-react'
import { ComunicadoItem, EnvioDetalleItem, DestinatarioPersona, CanalEnvio } from '../types'
import { AVATAR_COLORS } from '../constants'

interface DetalleModalProps {
  comunicado: ComunicadoItem
  detalleEnvios: EnvioDetalleItem[]
  personas: DestinatarioPersona[]
  cargandoDetalle: boolean
  reenviandoCanal: string | null
  onCerrar: () => void
  onReenviar: (canal: 'Correo' | 'WhatsApp', idEnvios?: number[]) => void
}

export function DetalleModal({
  comunicado,
  detalleEnvios,
  personas,
  cargandoDetalle,
  reenviandoCanal,
  onCerrar,
  onReenviar
}: DetalleModalProps) {
  const incluyeCorreo = comunicado.canalEnvio === 'Correo' || comunicado.canalEnvio === 'Ambos'
  const incluyeWhatsapp = comunicado.canalEnvio === 'WhatsApp' || comunicado.canalEnvio === 'Ambos'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 w-full max-w-2xl rounded-3xl shadow-2xl p-6 space-y-4 max-h-[92vh] flex flex-col">
        <div className="flex items-center justify-between border-b border-[#cec8bc] dark:border-slate-800 pb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-700 text-white flex items-center justify-center shadow-md">
              <CheckCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-black text-base text-[#262422] dark:text-white">
                Confirmación de Entrega a Vecinos
              </h3>
              <p className="text-xs text-[#7d776f]">
                Lista oficial de destinatarios y estados de entrega (Solo Administrador)
              </p>
            </div>
          </div>
          <button onClick={onCerrar} className="p-1.5 rounded-xl text-[#7d776f] hover:text-[#262422] dark:hover:text-white cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-3.5 rounded-2xl bg-[#dfd9ce]/70 dark:bg-slate-800/70 border border-[#cec8bc] dark:border-slate-700 space-y-2">
          <div className="text-xs font-black text-[#262422] dark:text-white">
            {comunicado.titulo}
          </div>
          <div className="text-[11px] text-[#5c5750] dark:text-slate-300 font-bold flex items-center gap-2">
            <span>Canal: {comunicado.canalEnvio}</span>
            <span>•</span>
            <span>Total destinatarios: {detalleEnvios.length}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#cec8bc] dark:border-slate-700">
            {incluyeCorreo && (
              <button
                type="button"
                disabled={reenviandoCanal !== null || !detalleEnvios.some((e) => (e.estadoEnvio || '').trim().toLowerCase() === 'fallido')}
                onClick={() => onReenviar('Correo')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-700 hover:bg-blue-600 active:bg-blue-800 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer disabled:opacity-50"
              >
                <RotateCcw className={`w-3.5 h-3.5 ${reenviandoCanal === 'Correo_all' ? 'animate-spin' : ''}`} />
                <span>Reenviar fallidos Correo</span>
              </button>
            )}
            {incluyeWhatsapp && (
              <button
                type="button"
                disabled={reenviandoCanal !== null || !detalleEnvios.some((e) => (e.estadoWhatsapp || '').trim().toLowerCase() === 'fallido')}
                onClick={() => onReenviar('WhatsApp')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 active:bg-emerald-800 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer disabled:opacity-50"
              >
                <RotateCcw className={`w-3.5 h-3.5 ${reenviandoCanal === 'WhatsApp_all' ? 'animate-spin' : ''}`} />
                <span>Reenviar fallidos WhatsApp</span>
              </button>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto space-y-2 pr-1">
          {cargandoDetalle ? (
            <div className="p-8 text-center text-xs font-bold text-[#7d776f] flex items-center justify-center gap-2">
              <RotateCcw className="w-4 h-4 animate-spin text-blue-600" />
              <span>Consultando estados de entrega en tiempo real...</span>
            </div>
          ) : detalleEnvios.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#7d776f] font-semibold">
              No hay destinatarios registrados para este comunicado.
            </div>
          ) : (
            detalleEnvios.map((envio, idx) => {
              const colorAvatar = AVATAR_COLORS[idx % AVATAR_COLORS.length]
              const personaDpto = personas.find((p) => p.idPersona === envio.idPersona)?.dptoNumero
              const stCorreo = (envio.estadoEnvio || '').trim().toLowerCase()
              const stWhatsapp = (envio.estadoWhatsapp || '').trim().toLowerCase()

              return (
                <div
                  key={envio.idEnvio}
                  className="flex items-center justify-between p-3 rounded-2xl bg-[#dfd9ce]/50 dark:bg-slate-800/50 border border-[#cec8bc]/50 dark:border-slate-700/50 hover:bg-[#dfd9ce] transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`w-9 h-9 rounded-2xl flex items-center justify-center font-black text-xs shrink-0 shadow-xs ${colorAvatar}`}>
                      {envio.persona?.nombres?.[0] || 'V'}{envio.persona?.apellidos?.[0] || 'X'}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-black text-[#262422] dark:text-white truncate">
                        {personaDpto ? `Dpto. ${personaDpto} — ` : ''}{envio.persona?.nombres} {envio.persona?.apellidos}
                      </div>
                      <div className="text-[11px] text-[#7d776f] font-mono flex items-center gap-2">
                        <span>📱 {envio.persona?.telefono || 'Sin celular'}</span>
                        <span>•</span>
                        <span>✉️ {envio.persona?.correo || 'Sin correo'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {incluyeCorreo && (
                      <div className="flex items-center gap-1.5">
                        {stCorreo === 'enviado' || stCorreo === 'entregado' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">
                            <CheckCheck className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Correo: Enviado</span>
                          </span>
                        ) : stCorreo === 'fallido' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-rose-100 text-rose-900 dark:bg-rose-950 dark:text-rose-300">
                            <AlertCircle className="w-3.5 h-3.5 text-rose-600" />
                            <span>Correo: Fallido</span>
                          </span>
                        ) : stCorreo === 'omitido' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                            <span>Correo: Omitido</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300">
                            <Clock className="w-3.5 h-3.5 text-amber-600" />
                            <span>Correo: {envio.estadoEnvio || 'Pendiente'}</span>
                          </span>
                        )}
                        {(stCorreo === 'fallido' || stCorreo === 'omitido') && (
                          <button
                            type="button"
                            disabled={reenviandoCanal !== null}
                            onClick={() => onReenviar('Correo', [envio.idEnvio])}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-xl bg-blue-700 hover:bg-blue-600 active:bg-blue-800 text-white text-[10px] font-bold shadow-xs transition-colors cursor-pointer disabled:opacity-50"
                          >
                            <RotateCcw className={`w-3 h-3 ${reenviandoCanal === `Correo_${envio.idEnvio}` ? 'animate-spin' : ''}`} />
                            <span>Reenviar</span>
                          </button>
                        )}
                      </div>
                    )}

                    {incluyeWhatsapp && (
                      <div className="flex items-center gap-1.5">
                        {stWhatsapp === 'enviado' || stWhatsapp === 'entregado' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">
                            <CheckCheck className="w-3.5 h-3.5 text-emerald-600" />
                            <span>WhatsApp: Enviado</span>
                          </span>
                        ) : stWhatsapp === 'fallido' ? (
                          <div className="flex flex-col items-end">
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-rose-100 text-rose-900 dark:bg-rose-950 dark:text-rose-300">
                              <AlertCircle className="w-3.5 h-3.5 text-rose-600" />
                              <span>WhatsApp: Fallido</span>
                            </span>
                            {envio.errorWhatsapp && (
                              <span className="text-[10px] text-rose-600 dark:text-rose-400 font-mono truncate max-w-[180px]" title={envio.errorWhatsapp}>
                                {envio.errorWhatsapp}
                              </span>
                            )}
                          </div>
                        ) : stWhatsapp === 'omitido' ? (
                          <div className="flex flex-col items-end">
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                              <span>WhatsApp: Omitido</span>
                            </span>
                            {envio.errorWhatsapp && (
                              <span className="text-[10px] text-[#7d776f] font-mono truncate max-w-[180px]" title={envio.errorWhatsapp}>
                                {envio.errorWhatsapp}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300">
                            <Clock className="w-3.5 h-3.5 text-amber-600" />
                            <span>WhatsApp: {envio.estadoWhatsapp || 'Pendiente'}</span>
                          </span>
                        )}
                        {(stWhatsapp === 'fallido' || stWhatsapp === 'omitido') && (
                          <button
                            type="button"
                            disabled={reenviandoCanal !== null}
                            onClick={() => onReenviar('WhatsApp', [envio.idEnvio])}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 active:bg-emerald-800 text-white text-[10px] font-bold shadow-xs transition-colors cursor-pointer disabled:opacity-50"
                          >
                            <RotateCcw className={`w-3 h-3 ${reenviandoCanal === `WhatsApp_${envio.idEnvio}` ? 'animate-spin' : ''}`} />
                            <span>Reenviar</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )
            })
          )}
        </div>

        <div className="pt-3 border-t border-[#cec8bc] dark:border-slate-800 flex justify-end">
          <button
            type="button"
            onClick={onCerrar}
            className="px-5 py-2.5 bg-blue-700 hover:bg-blue-600 text-white text-xs font-bold rounded-xl cursor-pointer"
          >
            Entendido / Cerrar
          </button>
        </div>
      </div>
    </div>
  )
}
