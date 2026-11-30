// frontend\app\(copropietario)\reservas\MisReservasView.tsx
import { CalendarCheck, Calendar, Clock, Users, Trash2 } from 'lucide-react'
import { Reservation } from './types'

interface MisReservasViewProps {
  reservations: Reservation[]
  onCancelReservation: (id: string) => void
}

export function MisReservasView({ reservations, onCancelReservation }: MisReservasViewProps) {
  return (
    <div className="rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 overflow-hidden shadow-xs">
      {reservations.length === 0 ? (
        <div className="p-8 text-center text-[#7d776f] dark:text-slate-400">
          <CalendarCheck className="w-10 h-10 mx-auto text-[#cec8bc] dark:text-slate-700 mb-2" />
          <p className="font-bold text-sm">No tienes solicitudes de reserva registradas.</p>
          <p className="text-xs mt-1">Selecciona una habitación o área común para consultar y agendar un turno.</p>
        </div>
      ) : (
        <div className="divide-y divide-[#cec8bc] dark:divide-slate-800">
          {reservations.map((res) => {
            const isCancelled = res.estado === 'CANCELADA'
            const isConfirmed = res.estado === 'CONFIRMADA'
            const isPending = res.estado === 'PENDIENTE'

            return (
              <div
                key={res.id}
                className="p-3.5 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4 hover:bg-[#dfd9ce]/30 dark:hover:bg-slate-800/30 transition-colors"
              >
                <div className="space-y-1 sm:space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#7d776f] dark:text-slate-400">
                      {res.id}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                        isConfirmed
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700'
                          : isPending
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300 border border-amber-300 dark:border-amber-700'
                            : 'bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300 border border-rose-300 dark:border-rose-700'
                      }`}
                    >
                      {res.estado}
                    </span>
                    <span className="text-[11px] sm:text-xs text-[#7d776f] dark:text-slate-400">
                      • Solicitada el {res.fechaSolicitud}
                    </span>
                  </div>

                  <h4 className="text-sm sm:text-base font-extrabold text-[#262422] dark:text-white">
                    {res.targetName}
                  </h4>

                  <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs text-[#5c5750] dark:text-slate-300">
                    <span className="flex items-center gap-1 font-bold">
                      <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                      Fecha: {res.fecha}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-emerald-600" />
                      {res.turno}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-emerald-600" />
                      {res.invitados} personas
                    </span>
                  </div>

                  {res.motivo && (
                    <p className="text-xs text-[#7d776f] dark:text-slate-400 italic">
                      Motivo: &quot;{res.motivo}&quot;
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between md:justify-end gap-3 pt-2 md:pt-0 border-t md:border-t-0 border-[#cec8bc] dark:border-slate-800">
                  <div className="text-left md:text-right text-xs">
                    <div className="text-[11px] text-[#7d776f] dark:text-slate-400">
                      Garantía: Bs. {res.montoGarantia}
                    </div>
                    {res.montoLimpieza > 0 && (
                      <div className="text-[11px] text-[#7d776f] dark:text-slate-400">
                        Limpieza: Bs. {res.montoLimpieza}
                      </div>
                    )}
                  </div>

                  {!isCancelled && (
                    <button
                      onClick={() => onCancelReservation(res.id)}
                      className="px-3 py-1.5 rounded-xl border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer min-h-[36px]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Cancelar
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
