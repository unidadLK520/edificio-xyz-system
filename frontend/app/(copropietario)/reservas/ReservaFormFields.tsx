// frontend\app\(copropietario)\reservas\ReservaFormFields.tsx
import { COMMON_AREAS } from './constants'
import { DepartamentoUnidad, TargetType } from './types'

interface ReservaFormFieldsProps {
  formTargetType: TargetType
  formTargetId: string
  formFecha: string
  formTurno: string
  formInvitados: number
  formMotivo: string
  formAceptaReglamento: boolean
  departamentos: DepartamentoUnidad[]
  onTargetIdChange: (id: string) => void
  onFechaChange: (fecha: string) => void
  onTurnoChange: (turno: string) => void
  onInvitadosChange: (invitados: number) => void
  onMotivoChange: (motivo: string) => void
  onAceptaReglamentoChange: (acepta: boolean) => void
}

export function ReservaFormFields({
  formTargetType,
  formTargetId,
  formFecha,
  formTurno,
  formInvitados,
  formMotivo,
  formAceptaReglamento,
  departamentos,
  onTargetIdChange,
  onFechaChange,
  onTurnoChange,
  onInvitadosChange,
  onMotivoChange,
  onAceptaReglamentoChange
}: ReservaFormFieldsProps) {
  return (
    <>
      <div>
        <label className="block text-xs font-bold text-[#5c5750] dark:text-slate-300 mb-1">
          {formTargetType === 'HABITACION' ? 'Habitación / Dpto a Reservar *' : 'Área Común a Reservar *'}
        </label>
        {formTargetType === 'HABITACION' ? (
          <select
            value={formTargetId}
            onChange={(e) => onTargetIdChange(e.target.value)}
            className="w-full bg-[#ded8cc] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 text-[#262422] dark:text-slate-100 rounded-xl px-3 py-2 text-xs sm:text-sm font-bold focus:outline-none focus:ring-2 focus:ring-emerald-600 min-h-[44px]"
          >
            {departamentos.map((d) => {
              const libre =
                d.estado?.toLowerCase() === 'disponible' ||
                d.estado?.toLowerCase() === 'desocupado'
              return (
                <option key={d.idDepartamento} value={String(d.idDepartamento)}>
                  Dpto #{d.numero} (Piso {d.piso || 1} • {d.tipologia || 'General'} • {libre ? '✓ Con Espacio' : '✗ Sin Espacio'})
                </option>
              )
            })}
          </select>
        ) : (
          <select
            value={formTargetId}
            onChange={(e) => onTargetIdChange(e.target.value)}
            className="w-full bg-[#ded8cc] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 text-[#262422] dark:text-slate-100 rounded-xl px-3 py-2 text-xs sm:text-sm font-bold focus:outline-none focus:ring-2 focus:ring-emerald-600 min-h-[44px]"
          >
            {COMMON_AREAS.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name} ({a.category} • Capacidad: {a.capacity} pers.)
              </option>
            ))}
          </select>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-bold text-[#5c5750] dark:text-slate-300 mb-1">
            Fecha de Inicio *
          </label>
          <input
            type="date"
            required
            value={formFecha}
            onChange={(e) => onFechaChange(e.target.value)}
            className="w-full bg-[#ded8cc] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 text-[#262422] dark:text-slate-100 rounded-xl px-3 py-2 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-600 min-h-[44px]"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-[#5c5750] dark:text-slate-300 mb-1">
            Horario / Turno *
          </label>
          <select
            value={formTurno}
            onChange={(e) => onTurnoChange(e.target.value)}
            className="w-full bg-[#ded8cc] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 text-[#262422] dark:text-slate-100 rounded-xl px-3 py-2 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-600 min-h-[44px]"
          >
            {formTargetType === 'HABITACION' ? (
              <>
                <option value="Estadía Temporal (Check-in 14:00 - Check-out 11:00)">
                  Estadía Temporal (Check-in 14:00 - Check-out 11:00)
                </option>
                <option value="Estadía Fin de Semana (Viernes a Domingo)">
                  Estadía Fin de Semana (Viernes a Domingo)
                </option>
                <option value="Reserva Mensual">Reserva Mensual</option>
              </>
            ) : (
              <>
                <option value="Turno Mañana (09:00 - 13:00)">Turno Mañana (09:00 - 13:00)</option>
                <option value="Turno Almuerzo (11:00 - 16:00)">Turno Almuerzo (11:00 - 16:00)</option>
                <option value="Turno Tarde (14:00 - 18:00)">Turno Tarde (14:00 - 18:00)</option>
                <option value="Turno Noche (18:00 - 23:00)">Turno Noche (18:00 - 23:00)</option>
                <option value="Jornada Completa (12:00 - 23:30)">Jornada Completa (12:00 - 23:30)</option>
              </>
            )}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold text-[#5c5750] dark:text-slate-300 mb-1">
          Cantidad de Personas / Huéspedes *
        </label>
        <input
          type="number"
          min="1"
          max="60"
          required
          value={formInvitados}
          onChange={(e) => onInvitadosChange(Number(e.target.value))}
          className="w-full bg-[#ded8cc] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 text-[#262422] dark:text-slate-100 rounded-xl px-3 py-2 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-600 min-h-[44px]"
        />
      </div>

      <div>
        <label className="block text-xs font-bold text-[#5c5750] dark:text-slate-300 mb-1">
          Motivo de la Reserva (Opcional)
        </label>
        <input
          type="text"
          placeholder="Ej. Visita familiar, estadía temporal, evento..."
          value={formMotivo}
          onChange={(e) => onMotivoChange(e.target.value)}
          className="w-full bg-[#ded8cc] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 text-[#262422] dark:text-slate-100 rounded-xl px-3 py-2 text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-600 min-h-[44px]"
        />
      </div>

      <label className="flex items-start gap-2.5 text-xs cursor-pointer select-none">
        <input
          type="checkbox"
          required
          checked={formAceptaReglamento}
          onChange={(e) => onAceptaReglamentoChange(e.target.checked)}
          className="mt-0.5 rounded border-[#cec8bc] text-emerald-700 focus:ring-emerald-600 cursor-pointer w-4 h-4"
        />
        <span className="text-[#262422] dark:text-slate-200 font-medium leading-tight">
          Acepto el reglamento del edificio y las políticas de depósito de garantía.
        </span>
      </label>
    </>
  )
}
