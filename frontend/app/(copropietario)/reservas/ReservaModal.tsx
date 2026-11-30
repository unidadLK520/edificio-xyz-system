// frontend\app\(copropietario)\reservas\ReservaModal.tsx
import { X, CalendarCheck, ShieldAlert } from 'lucide-react'
import { DepartamentoUnidad, CommonArea, TargetType } from './types'
import { ReservaFormFields } from './ReservaFormFields'

interface ReservaModalProps {
  isOpen: boolean
  formTargetType: TargetType
  formTargetId: string
  formFecha: string
  formTurno: string
  formInvitados: number
  formMotivo: string
  formAceptaReglamento: boolean
  departamentos: DepartamentoUnidad[]
  onCerrar: () => void
  onSubmit: (e: React.FormEvent) => void
  onTargetTypeChange: (type: TargetType) => void
  onTargetIdChange: (id: string) => void
  onFechaChange: (fecha: string) => void
  onTurnoChange: (turno: string) => void
  onInvitadosChange: (invitados: number) => void
  onMotivoChange: (motivo: string) => void
  onAceptaReglamentoChange: (acepta: boolean) => void
}

export function ReservaModal({
  isOpen,
  formTargetType,
  formTargetId,
  formFecha,
  formTurno,
  formInvitados,
  formMotivo,
  formAceptaReglamento,
  departamentos,
  onCerrar,
  onSubmit,
  onTargetTypeChange,
  onTargetIdChange,
  onFechaChange,
  onTurnoChange,
  onInvitadosChange,
  onMotivoChange,
  onAceptaReglamentoChange
}: ReservaModalProps) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="w-full max-w-lg bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 rounded-3xl p-4 sm:p-6 shadow-2xl max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-3 border-b border-[#cec8bc] dark:border-slate-800 mb-3 sm:mb-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400">
              <CalendarCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black text-[#262422] dark:text-white">
                Solicitud de Reserva
              </h3>
              <p className="text-[11px] text-[#7d776f] dark:text-slate-400">
                Edificio XYZ • Portal de Residentes
              </p>
            </div>
          </div>
          <button
            onClick={onCerrar}
            className="p-1.5 rounded-xl text-[#7d776f] hover:bg-[#ded8cc] dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="space-y-3.5 sm:space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#5c5750] dark:text-slate-300 mb-1">
              Tipo de Reserva *
            </label>
            <div className="grid grid-cols-2 gap-2 p-1 bg-[#ded8cc] dark:bg-slate-800 rounded-xl">
              <button
                type="button"
                onClick={() => onTargetTypeChange('HABITACION')}
                className={`py-2 px-3 rounded-lg text-xs font-bold transition-all ${
                  formTargetType === 'HABITACION'
                    ? 'bg-emerald-700 text-white shadow-xs'
                    : 'text-[#5c5750] dark:text-slate-300'
                }`}
              >
                Habitación / Dpto
              </button>
              <button
                type="button"
                onClick={() => onTargetTypeChange('AREA_COMUN')}
                className={`py-2 px-3 rounded-lg text-xs font-bold transition-all ${
                  formTargetType === 'AREA_COMUN'
                    ? 'bg-emerald-700 text-white shadow-xs'
                    : 'text-[#5c5750] dark:text-slate-300'
                }`}
              >
                Área Común
              </button>
            </div>
          </div>

          <ReservaFormFields
            formTargetType={formTargetType}
            formTargetId={formTargetId}
            formFecha={formFecha}
            formTurno={formTurno}
            formInvitados={formInvitados}
            formMotivo={formMotivo}
            formAceptaReglamento={formAceptaReglamento}
            departamentos={departamentos}
            onTargetIdChange={onTargetIdChange}
            onFechaChange={onFechaChange}
            onTurnoChange={onTurnoChange}
            onInvitadosChange={onInvitadosChange}
            onMotivoChange={onMotivoChange}
            onAceptaReglamentoChange={onAceptaReglamentoChange}
          />

          <div className="p-3 sm:p-3.5 rounded-xl bg-amber-100/60 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800/50 text-xs text-amber-900 dark:text-amber-300 space-y-1">
            <div className="font-bold flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
              Reglamento de Convivencia y Garantía
            </div>
            <p className="text-[11px] leading-relaxed">
              El uso de habitaciones y áreas comunes requiere verificación previa y cumplimiento de las normas de convivencia del Edificio XYZ.
            </p>
          </div>

          <div className="pt-2 sm:pt-3 flex flex-col-reverse sm:flex-row justify-end gap-2 border-t border-[#cec8bc] dark:border-slate-800">
            <button
              type="button"
              onClick={onCerrar}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl text-xs font-bold text-[#5c5750] dark:text-slate-400 hover:bg-[#ded8cc] dark:hover:bg-slate-800 transition-colors min-h-[44px]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emerald-700 hover:bg-emerald-800 text-white transition-all shadow-md active:scale-95 cursor-pointer min-h-[44px]"
            >
              Confirmar Solicitud
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
