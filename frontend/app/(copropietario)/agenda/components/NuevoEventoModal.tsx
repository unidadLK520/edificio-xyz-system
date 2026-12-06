// frontend/app/(copropietario)/agenda/components/NuevoEventoModal.tsx
import React, { useEffect, useState } from 'react'
import { X, AlertCircle, Loader2 } from 'lucide-react'
import { CATEGORIAS_AGENDA, CategoriaEventoAgenda, NuevoEventoForm } from '../types'

interface NuevoEventoModalProps {
  isOpen: boolean
  onClose: () => void
  form: NuevoEventoForm
  setForm: React.Dispatch<React.SetStateAction<NuevoEventoForm>>
  onSubmit: (e: React.FormEvent) => void | Promise<void>
}

export const NuevoEventoModal: React.FC<NuevoEventoModalProps> = ({
  isOpen,
  onClose,
  form,
  setForm,
  onSubmit,
}) => {
  const [saving, setSaving] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  useEffect(() => {
    if (!isOpen) {
      setErrorMsg(null)
      setSaving(false)
    }
  }, [isOpen])

  if (!isOpen) return null

  const categoriasCreables = CATEGORIAS_AGENDA.filter(
    (c) => c.id === 'MANTENIMIENTO' || c.id === 'ASAMBLEA'
  )

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault()
    if (saving) return
    setErrorMsg(null)
    setSaving(true)
    try {
      await onSubmit(e)
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'No se pudo guardar el evento')
    } finally {
      setSaving(false)
    }
  }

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

        <form onSubmit={handleSubmitForm} className="space-y-3 text-xs">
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
                placeholder="09:00"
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
                  setForm((p) => ({
                    ...p,
                    categoria: e.target.value as CategoriaEventoAgenda,
                    tipoMantenimiento: '',
                  }))
                }
                className="w-full px-3 py-2 rounded-xl bg-[#dfd9ce] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 font-semibold text-[#262422] dark:text-white"
              >
                {categoriasCreables.map((c) => (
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

          {form.categoria === 'MANTENIMIENTO' && (
            <div>
              <label className="block font-bold mb-1 text-[#262422] dark:text-white">
                Tipo de Mantenimiento *
              </label>
              <select
                required
                value={form.tipoMantenimiento || ''}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    tipoMantenimiento: e.target.value as 'PREVENTIVO' | 'CORRECTIVO' | '',
                  }))
                }
                className="w-full px-3 py-2 rounded-xl bg-[#dfd9ce] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 font-semibold text-[#262422] dark:text-white"
              >
                <option value="">Selecciona el tipo</option>
                <option value="PREVENTIVO">Preventivo</option>
                <option value="CORRECTIVO">Correctivo</option>
              </select>
            </div>
          )}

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

          {errorMsg && (
            <div className="p-2.5 rounded-xl bg-rose-100 dark:bg-rose-950/70 border border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200 flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 shrink-0 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-3 border-t border-[#cec8bc] dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="px-4 py-2 rounded-xl text-xs font-bold text-[#7d776f] cursor-pointer disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-bold shadow-md cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Guardando…</span>
                </>
              ) : (
                <span>Guardar en Agenda</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
