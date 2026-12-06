// frontend/app/(copropietario)/documentos/components/DocumentoModal.tsx
import React, { useState } from 'react'
import { X, Upload, Link as LinkIcon, AlertCircle, FileCheck } from 'lucide-react'
import { DocumentoFormState, DocumentoItem, TIPOS_DOCUMENTO } from '../types'

interface DocumentoModalProps {
  isOpen: boolean
  onClose: () => void
  docEnEdicion: DocumentoItem | null
  form: DocumentoFormState
  setForm: React.Dispatch<React.SetStateAction<DocumentoFormState>>
  formError: string | null
  isSubmitting: boolean
  onSubmit: (e: React.FormEvent) => void
}

export const DocumentoModal: React.FC<DocumentoModalProps> = ({
  isOpen,
  onClose,
  docEnEdicion,
  form,
  setForm,
  formError,
  isSubmitting,
  onSubmit,
}) => {
  const [modoOrigen, setModoOrigen] = useState<'archivo' | 'url'>(
    form.urlArchivo && !form.urlArchivo.startsWith('data:') ? 'url' : 'archivo'
  )
  const [localError, setLocalError] = useState<string | null>(null)

  if (!isOpen) return null

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLocalError(null)
    const file = e.target.files?.[0]
    if (!file) return

    if (file.size > 4 * 1024 * 1024) {
      setLocalError('El archivo supera el límite de 4 MB. Use un PDF/imagen más ligero o pegue un enlace externo.')
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : ''
      setForm((prev) => ({
        ...prev,
        nombre: prev.nombre || file.name.replace(/\.[^/.]+$/, ''),
        urlArchivo: result,
        nombreArchivoLocal: file.name,
      }))
    }
    reader.readAsDataURL(file)
  }

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-3 sm:p-4 backdrop-blur-xs overflow-y-auto">
      <div className="w-full max-w-lg bg-[#ede9e1] dark:bg-slate-900 rounded-2xl border border-[#cec8bc] dark:border-slate-800 p-5 sm:p-6 space-y-4 my-auto shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#cec8bc] dark:border-slate-800 pb-3">
          <div>
            <h3 className="font-extrabold text-base text-[#262422] dark:text-white">
              {docEnEdicion ? 'Editar Documento Digital' : 'Subir Nuevo Documento'}
            </h3>
            <p className="text-xs text-[#7d776f] dark:text-slate-400">
              Reglamentos, actas, balances y respaldos del edificio.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-[#7d776f] hover:text-[#262422] dark:hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="space-y-3.5 text-xs">
          {(formError || localError) && (
            <div className="p-3 bg-rose-100 dark:bg-rose-950/70 border border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200 rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{localError || formError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold mb-1 text-[#262422] dark:text-white">
                Categoría / Tipo *
              </label>
              <select
                value={form.tipoDocumento}
                onChange={(e) => setForm((p) => ({ ...p, tipoDocumento: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl bg-[#dfd9ce] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 text-xs font-semibold text-[#262422] dark:text-white"
              >
                {TIPOS_DOCUMENTO.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold mb-1 text-[#262422] dark:text-white">
                Nombre / Título *
              </label>
              <input
                type="text"
                required
                placeholder="Ej. Reglamento Interno 2026"
                value={form.nombre}
                onChange={(e) => setForm((p) => ({ ...p, nombre: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl bg-[#dfd9ce] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 text-xs text-[#262422] dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold mb-1.5 text-[#262422] dark:text-white">
              Origen del Archivo *
            </label>
            <div className="grid grid-cols-2 gap-2 mb-2.5">
              <button
                type="button"
                onClick={() => setModoOrigen('archivo')}
                className={`py-2 px-3 rounded-xl font-bold flex items-center justify-center gap-1.5 border cursor-pointer transition-all ${
                  modoOrigen === 'archivo'
                    ? 'bg-blue-700 text-white border-blue-800'
                    : 'bg-[#dfd9ce] dark:bg-slate-800 text-[#5c5750] dark:text-slate-300 border-[#cec8bc] dark:border-slate-700'
                }`}
              >
                <Upload className="w-3.5 h-3.5" />
                Subir Archivo (PDF/Img)
              </button>
              <button
                type="button"
                onClick={() => setModoOrigen('url')}
                className={`py-2 px-3 rounded-xl font-bold flex items-center justify-center gap-1.5 border cursor-pointer transition-all ${
                  modoOrigen === 'url'
                    ? 'bg-blue-700 text-white border-blue-800'
                    : 'bg-[#dfd9ce] dark:bg-slate-800 text-[#5c5750] dark:text-slate-300 border-[#cec8bc] dark:border-slate-700'
                }`}
              >
                <LinkIcon className="w-3.5 h-3.5" />
                Enlace / URL Externa
              </button>
            </div>

            {modoOrigen === 'archivo' ? (
              <label className="flex flex-col items-center justify-center gap-1.5 p-4 rounded-xl border-2 border-dashed border-[#bfb7a8] dark:border-slate-700 bg-[#dfd9ce]/50 dark:bg-slate-950/50 hover:border-blue-500 transition-colors cursor-pointer text-center">
                {form.nombreArchivoLocal || form.urlArchivo.startsWith('data:') ? (
                  <>
                    <FileCheck className="w-6 h-6 text-emerald-600" />
                    <span className="font-bold text-emerald-800 dark:text-emerald-400">
                      {form.nombreArchivoLocal || 'Archivo cargado listo para guardar'}
                    </span>
                    <span className="text-[10px] text-[#7d776f]">
                      Haz clic para reemplazar (Máx. 4 MB)
                    </span>
                  </>
                ) : (
                  <>
                    <Upload className="w-6 h-6 text-blue-600" />
                    <span className="font-bold text-[#262422] dark:text-white">
                      Seleccionar PDF, imagen o documento
                    </span>
                    <span className="text-[10px] text-[#7d776f]">
                      Formatos soportados: PDF, PNG, JPG, DOCX (Máx. 4 MB)
                    </span>
                  </>
                )}
                <input
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg,.webp,.txt,.csv,.doc,.docx"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            ) : (
              <input
                type="url"
                placeholder="https://drive.google.com/... o enlace del archivo"
                value={form.urlArchivo.startsWith('data:') ? '' : form.urlArchivo}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    urlArchivo: e.target.value,
                    nombreArchivoLocal: '',
                  }))
                }
                className="w-full px-3 py-2 rounded-xl bg-[#dfd9ce] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 font-mono text-xs text-[#262422] dark:text-white"
              />
            )}
          </div>

          <div>
            <label className="block font-bold mb-1 text-[#262422] dark:text-white">
              Descripción / Resumen
            </label>
            <textarea
              rows={3}
              placeholder="Detalle breve del contenido, vigencia o número de resolución..."
              value={form.descripcion}
              onChange={(e) => setForm((p) => ({ ...p, descripcion: e.target.value }))}
              className="w-full px-3 py-2 rounded-xl bg-[#dfd9ce] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 text-xs text-[#262422] dark:text-white"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-[#cec8bc] dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold text-[#7d776f] hover:text-[#262422] cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold shadow-md cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? 'Guardando...' : docEnEdicion ? 'Actualizar Documento' : 'Registrar Documento'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
