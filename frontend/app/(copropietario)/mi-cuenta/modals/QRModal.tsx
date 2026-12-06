// frontend/app/(copropietario)/mi-cuenta/modals/QRModal.tsx
import { X, QrCode, AlertCircle } from 'lucide-react'
import { QrInfoServer } from '../types'

interface QRModalProps {
  isOpen: boolean
  onCerrar: () => void
  qrInfo?: QrInfoServer | null
  deptoNumero?: string
}

export function QRModal({ isOpen, onCerrar, qrInfo, deptoNumero = 'Dpto' }: QRModalProps) {
  if (!isOpen) return null

  const tieneQrReal = Boolean(qrInfo?.configurado && qrInfo?.imagen)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 w-full max-w-md rounded-2xl shadow-2xl p-6 space-y-4 animate-in fade-in zoom-in-95 duration-200 text-center">
        <div className="flex items-center justify-between border-b border-[#cec8bc] dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2 text-left">
            <QrCode className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
            <h3 className="font-bold text-base text-[#262422] dark:text-white">
              QR Oficial — Cuenta Edificio XYZ
            </h3>
          </div>
          <button
            onClick={onCerrar}
            className="text-[#7d776f] hover:text-[#262422] dark:hover:text-white p-1 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 bg-white rounded-2xl inline-block shadow-inner mx-auto border-4 border-emerald-600/30">
          {tieneQrReal ? (
            <img
              src={qrInfo!.imagen!}
              alt="QR oficial de cobro Edificio XYZ"
              className="w-48 h-48 object-contain rounded-xl"
            />
          ) : (
            <div className="w-48 h-48 bg-slate-950 flex flex-col items-center justify-center rounded-xl p-3 text-white space-y-2">
              <QrCode className="w-24 h-24 text-white" />
              <span className="text-[10px] font-mono tracking-widest text-emerald-400 font-bold">
                EDIFICIO-XYZ-EXPENSAS
              </span>
            </div>
          )}
        </div>

        {qrInfo?.vencido && (
          <div className="p-2.5 rounded-xl bg-amber-100 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-300 text-xs flex items-center justify-center gap-1.5">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>QR vencido (vigente hasta {qrInfo.vigenteHasta}). Verifica con administración.</span>
          </div>
        )}

        <div className="bg-[#ded8cc]/70 dark:bg-slate-800/70 p-3.5 rounded-xl text-left text-xs space-y-1.5 border border-[#cec8bc] dark:border-slate-700">
          <div className="flex justify-between">
            <span className="text-[#7d776f]">Titular:</span>
            <span className="font-bold text-[#262422] dark:text-white">Copropiedad Edificio XYZ</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#7d776f]">Estado del QR:</span>
            <span className="font-bold text-emerald-700 dark:text-emerald-400">
              {tieneQrReal ? 'QR Institucional Configurado' : 'QR de Referencia'}
            </span>
          </div>
          {qrInfo?.vigenteHasta && (
            <div className="flex justify-between">
              <span className="text-[#7d776f]">Vigencia:</span>
              <span className="font-mono font-bold text-[#262422] dark:text-white">
                Hasta {qrInfo.vigenteHasta}
              </span>
            </div>
          )}
        </div>

        <p className="text-[11px] text-[#7d776f] dark:text-slate-400">
          Indica en la glosa de tu transferencia: <span className="font-bold">Dpto {deptoNumero} - Expensa</span>.
        </p>

        <button
          onClick={onCerrar}
          className="w-full py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs transition-colors shadow-md cursor-pointer"
        >
          Cerrar y Regresar
        </button>
      </div>
    </div>
  )
}
