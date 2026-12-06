// frontend/app/(copropietario)/incidentes/components/NuevoIncidenteModal.tsx
import React from 'react'
import { X, Upload, CheckCircle2 } from 'lucide-react'
import {
  CATEGORIAS_INCIDENTE,
  CategoriaIncidente,
  NuevoIncidenteForm,
  PrioridadIncidente,
} from '../types'

interface NuevoIncidenteModalProps {
  isOpen: boolean
  onClose: () => void
  unidadesNums: string[]
  form: NuevoIncidenteForm
  setForm: React.Dispatch<React.SetStateAction<NuevoIncidenteForm>>
  onSubmit: (e: React.FormEvent) => void
}

export const NuevoIncidenteModal: React.FC<NuevoIncidenteModalProps> = ({
  isOpen,
  onClose,
  unidadesNums,
  form,
  setForm,
  onSubmit,
}) => {
  if (!isOpen) return null

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 2 * 1024 * 1024) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((p) => ({ ...p, fotoDataUrl: reader.result as string }))
      }
    }
    reader.readAsDataURL(file)
  }

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-3 sm:p-4 backdrop-blur-xs overflow-y-auto">
      <div className="w-full max-w-md bg-[#ede9e1] dark:bg-slate-900 rounded-2xl border border-[#cec8bc] dark:border-slate-800 p-5 sm:p-6 space-y-4 my-auto shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#cec8bc] dark:border-slate-800 pb-3">
          <div>
            <h3 className="font-extrabold text-base text-[#262422] dark:text-white">
              Reportar Nuevo Incidente
            </h3>
            <p className="text-xs text-[#7d776f] dark:text-slate-400">
              Notifica a la administración sobre cualquier falla o novedad.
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
              Título / Problema *
            </label>
            <input
              type="text"
              required
              placeholder="Ej. Fuga de agua en pasillo Piso 3"
              value={form.titulo}
              onChange={(e) => setForm((p) => ({ ...p, titulo: e.target.value }))}
              className="w-full px-3 py-2 rounded-xl bg-[#dfd9ce] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 text-[#262422] dark:text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold mb-1 text-[#262422] dark:text-white">
                Categoría *
              </label>
              <select
                value={form.categoria}
                onChange={(e) =>
                  setForm((p) => ({ ...p, categoria: e.target.value as CategoriaIncidente }))
                }
                className="w-full px-3 py-2 rounded-xl bg-[#dfd9ce] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 font-semibold text-[#262422] dark:text-white"
              >
                {CATEGORIAS_INCIDENTE.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold mb-1 text-[#262422] dark:text-white">
                Prioridad *
              </label>
              <select
                value={form.prioridad}
                onChange={(e) =>
                  setForm((p) => ({ ...p, prioridad: e.target.value as PrioridadIncidente }))
                }
                className="w-full px-3 py-2 rounded-xl bg-[#dfd9ce] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 font-semibold text-[#262422] dark:text-white"
              >
                <option value="Alta">Alta (Urgente)</option>
                <option value="Media">Media</option>
                <option value="Baja">Baja</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-bold mb-1 text-[#262422] dark:text-white">
              Ubicación / Departamento
            </label>
            <input
              type="text"
              list="ubicaciones-edificio"
              placeholder="Ej. Ascensor Principal, Parqueo 12 o Dpto 201"
              value={form.ubicacion}
              onChange={(e) => setForm((p) => ({ ...p, ubicacion: e.target.value }))}
              className="w-full px-3 py-2 rounded-xl bg-[#dfd9ce] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 text-[#262422] dark:text-white"
            />
            <datalist id="ubicaciones-edificio">
              <option value="Áreas Comunes" />
              <option value="Ascensor Principal" />
              <option value="Lobby / Recepción" />
              <option value="Parqueo Subsuelo" />
              {unidadesNums.map((n) => (
                <option key={n} value={`Departamento ${n}`} />
              ))}
            </datalist>
          </div>

          <div>
            <label className="block font-bold mb-1 text-[#262422] dark:text-white">
              Descripción detallada *
            </label>
            <textarea
              rows={3}
              required
              placeholder="Describe qué ocurrió, desde cuándo y cualquier detalle útil..."
              value={form.descripcion}
              onChange={(e) => setForm((p) => ({ ...p, descripcion: e.target.value }))}
              className="w-full px-3 py-2 rounded-xl bg-[#dfd9ce] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 text-[#262422] dark:text-white"
            />
          </div>

          <div>
            <label className="flex items-center justify-center gap-2 p-3 rounded-xl border border-dashed border-[#bfb7a8] dark:border-slate-700 bg-[#dfd9ce]/50 dark:bg-slate-950/50 cursor-pointer text-xs font-bold text-[#262422] dark:text-slate-200">
              {form.fotoDataUrl ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span className="text-emerald-700 dark:text-emerald-400">
                    Fotografía adjuntada
                  </span>
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4 text-amber-600" />
                  <span>Adjuntar foto opcional (Máx. 2 MB)</span>
                </>
              )}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleImageChange}
                className="hidden"
              />
            </label>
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
              className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-md cursor-pointer"
            >
              Enviar Reporte
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
