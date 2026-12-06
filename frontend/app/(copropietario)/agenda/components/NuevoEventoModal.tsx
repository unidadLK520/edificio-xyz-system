// frontend/app/(copropietario)/agenda/components/NuevoEventoModal.tsx
import React from 'react'
import { X } from 'lucide-react'
import { CATEGORIAS_AGENDA, CategoriaEventoAgenda, NuevoEventoForm } from '../types'

interface NuevoEventoModalProps {
  isOpen: boolean
  onClose: () => void
  form: NuevoEventoForm
  setForm: React.Dispatch<React.SetStateAction<NuevoEventoForm>>
  onSubmit: (e: React.FormEvent) => void
}

export const NuevoEventoModal: React.FC<NuevoEventoModalProps> = ({
  isOpen,
  onClose,
  form,
  setForm,
  onSubmit,
}) => {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-3 sm:p-4 backdrop-blur-xs">
      <div className="w-full max-w-md bg-[#ede9e1] dark:bg-slate-900 rounded-2xl border border-[#cec8bc] dark:border-slate-800 p-5 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#cec8bc] dark:border-slate-800 pb-3">
          <div>
            <h3 className="font-extrabold text-base text-[#262422] dark:text-white">
              Agendar Actividad en Calendario
            </h3>
            <p className="text-xs text-[#7d776f] dark:text-slate-400">
              Mantenimientos, asambleas, fumigaciones o recordatorios de cobro.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-[#7d776f] hover:text-[#262422] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="space-y-3 text-xs">
          <div>
            <label className="block font-bold mb-1 text-[#262422] dark:text-white">
              Título del Evento *
            </label>
            <input
              type="text"
              required
              placeholder="Ej. Limpieza de tanque de agua"
              value={form.titulo}
              onChange={(e) => setForm((p) => ({ ...p, titulo: e.target.value }))}
              className="w-full px-3 py-2 rounded-xl bg-[#dfd9ce] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 text-[#262422] dark:text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold mb-1 text-[#262422] dark:text-white">
                Fecha *
              </label>
              <input
                type="date"
                required
                value={form.fecha}
                onChange={(e) => setForm((p) => ({ ...p, fecha: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl bg-[#dfd9ce] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 font-mono text-[#262422] dark:text-white"
              />
            </div>
            <div>
              <label className="block font-bold mb-1 text-[#262422] dark:text-white">
                Horario
              </label>
              <input
                type="text"
                placeholder="09:00 - 11:00"
                value={form.hora}
                onChange={(e) => setForm((p) => ({ ...p, hora: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl bg-[#dfd9ce] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 font-mono text-[#262422] dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold mb-1 text-[#262422] dark:text-white">
                Categoría *
              </label>
              <select
                value={form.categoria}
                onChange={(e) =>
                  setForm((p) => ({ ...p, categoria: e.target.value as CategoriaEventoAgenda }))
                }
                className="w-full px-3 py-2 rounded-xl bg-[#dfd9ce] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 font-semibold text-[#262422] dark:text-white"
              >
                {CATEGORIAS_AGENDA.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold mb-1 text-[#262422] dark:text-white">
                Responsable
              </label>
              <input
                type="text"
                placeholder="Administración / Conserje"
                value={form.responsable}
                onChange={(e) => setForm((p) => ({ ...p, responsable: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl bg-[#dfd9ce] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 text-[#262422] dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold mb-1 text-[#262422] dark:text-white">
              Detalle / Instrucciones
            </label>
            <textarea
              rows={2}
              placeholder="Notas o recomendaciones para los copropietarios..."
              value={form.descripcion}
              onChange={(e) => setForm((p) => ({ ...p, descripcion: e.target.value }))}
              className="w-full px-3 py-2 rounded-xl bg-[#dfd9ce] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 text-[#262422] dark:text-white"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-[#cec8bc] dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold text-[#7d776f] cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-bold shadow-md cursor-pointer"
            >
              Guardar en Agenda
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
