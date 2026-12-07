// frontend/app/(copropietario)/incidentes/components/IncidentesList.tsx
import React from 'react'
import { MapPin, Calendar, User, CheckCircle2, Clock, AlertCircle, Trash2 } from 'lucide-react'
import { EstadoIncidente, IncidenteItem } from '../types'

interface IncidentesListProps {
  incidentes: IncidenteItem[]
  esAdmin: boolean
  onCambiarEstado: (id: string, estado: EstadoIncidente) => void
  onEliminar: (id: string) => void
}

export const IncidentesList: React.FC<IncidentesListProps> = ({
  incidentes,
  esAdmin,
  onCambiarEstado,
  onEliminar,
}) => {
  if (incidentes.length === 0) {
    return (
      <div className="p-10 rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 text-center space-y-2">
        <CheckCircle2 className="w-10 h-10 mx-auto text-emerald-600 opacity-60" />
        <p className="text-sm font-bold text-[#262422] dark:text-white">
          No hay incidentes registrados con este filtro
        </p>
        <p className="text-xs text-[#7d776f] dark:text-slate-400">
          Todo el edificio se encuentra operando con normalidad.
        </p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
      {incidentes.map((inc) => (
        <div
          key={inc.id}
          className="p-4 rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 shadow-xs space-y-3 flex flex-col justify-between"
        >
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <span className="font-mono font-bold text-[10px] px-2 py-0.5 rounded bg-[#dfd9ce] dark:bg-slate-800 text-[#262422] dark:text-slate-200">
                  {inc.id}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                    inc.prioridad === 'Alta'
                      ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                      : inc.prioridad === 'Media'
                      ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                      : 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300'
                  }`}
                >
                  Prioridad {inc.prioridad}
                </span>
              </div>

              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                  inc.estado === 'Resuelto'
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                    : inc.estado === 'En Revisión'
                    ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                    : 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                }`}
              >
                {inc.estado === 'Resuelto' && <CheckCircle2 className="w-3 h-3" />}
                {inc.estado === 'En Revisión' && <Clock className="w-3 h-3" />}
                {inc.estado === 'Reportado' && <AlertCircle className="w-3 h-3" />}
                {inc.estado}
              </span>
            </div>

            <div>
              <h3 className="font-extrabold text-sm text-[#262422] dark:text-white leading-snug">
                {inc.titulo}
              </h3>
              <p className="text-xs text-[#5c5750] dark:text-slate-400 mt-1">{inc.descripcion}</p>
            </div>

            {inc.fotoDataUrl && (
              <img
                src={inc.fotoDataUrl}
                alt={inc.titulo}
                className="w-full h-36 object-cover rounded-xl border border-[#cec8bc] dark:border-slate-800"
              />
            )}

            <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#7d776f] dark:text-slate-400">
              <span className="inline-flex items-center gap-1 font-semibold">
                <MapPin className="w-3 h-3 text-amber-600" />
                {inc.ubicacion}
              </span>
              <span className="inline-flex items-center gap-1 font-mono">
                <Calendar className="w-3 h-3" />
                {inc.fechaReporte}
              </span>
              <span className="inline-flex items-center gap-1">
                <User className="w-3 h-3" />
                {inc.reportadoPor}
              </span>
            </div>

            {inc.respuestaAdmin && (
              <div className="p-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-[11px] text-blue-900 dark:text-blue-200">
                <strong>Seguimiento:</strong> {inc.respuestaAdmin}
              </div>
            )}
          </div>

          {esAdmin && (
            <div className="pt-2.5 border-t border-[#cec8bc]/70 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {(['Reportado', 'En Revisión', 'Resuelto'] as EstadoIncidente[]).map((est) => (
                  <button
                    key={est}
                    type="button"
                    onClick={() => onCambiarEstado(inc.id, est)}
                    className={`px-2 py-1 rounded-lg text-[10px] font-bold cursor-pointer transition-all ${
                      inc.estado === est
                        ? 'bg-blue-700 text-white'
                        : 'bg-[#dfd9ce] dark:bg-slate-800 text-[#5c5750] dark:text-slate-300 hover:bg-[#d5cfc2]'
                    }`}
                  >
                    {est}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => onEliminar(inc.id)}
                className="p-1.5 rounded-lg text-rose-700 hover:bg-rose-100 dark:hover:bg-slate-800 cursor-pointer"
                title="Eliminar registro"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
