// frontend/app/(copropietario)/documentos/components/DocumentosGrid.tsx
import React from 'react'
import {
  FileText,
  Download,
  Eye,
  Edit2,
  Trash2,
  Calendar,
  User,
  FolderOpen,
  Loader2,
  ExternalLink,
} from 'lucide-react'
import { fechaSolo } from '@/lib/fecha'
import { DocumentoItem } from '../types'

interface DocumentosGridProps {
  documentos: DocumentoItem[]
  loading: boolean
  puedeGestionar: boolean
  puedeEliminar: boolean
  onView: (doc: DocumentoItem) => void
  onEdit: (doc: DocumentoItem) => void
  onDelete: (doc: DocumentoItem) => void
}

function getBadgeStyle(tipo: string) {
  switch (tipo) {
    case 'Reglamento':
      return 'bg-blue-100 text-blue-900 dark:bg-blue-950/60 dark:text-blue-300 border-blue-200 dark:border-blue-800'
    case 'Acta':
      return 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
    case 'Informe Financiero':
      return 'bg-purple-100 text-purple-900 dark:bg-purple-950/60 dark:text-purple-300 border-purple-200 dark:border-purple-800'
    case 'Contrato':
      return 'bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-300 border-amber-200 dark:border-amber-800'
    case 'Comprobante':
      return 'bg-teal-100 text-teal-900 dark:bg-teal-950/60 dark:text-teal-300 border-teal-200 dark:border-teal-800'
    default:
      return 'bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-300 border-slate-300 dark:border-slate-700'
  }
}

export const DocumentosGrid: React.FC<DocumentosGridProps> = ({
  documentos,
  loading,
  puedeGestionar,
  puedeEliminar,
  onView,
  onEdit,
  onDelete,
}) => {
  if (loading) {
    return (
      <div className="p-10 rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 flex flex-col items-center justify-center gap-2 text-xs text-[#7d776f]">
        <Loader2 className="w-6 h-6 animate-spin text-blue-700" />
        <span>Cargando repositorio documental...</span>
      </div>
    )
  }

  if (documentos.length === 0) {
    return (
      <div className="p-10 rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 text-center space-y-2">
        <FolderOpen className="w-10 h-10 mx-auto text-[#7d776f] opacity-50" />
        <p className="text-sm font-bold text-[#262422] dark:text-white">
          No hay documentos en esta categoría
        </p>
        <p className="text-xs text-[#7d776f] dark:text-slate-400">
          Los archivos oficiales publicados por la administración aparecerán aquí para consulta y descarga.
        </p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
      {documentos.map((doc) => {
        const esBase64 = doc.urlArchivo.startsWith('data:')
        return (
          <div
            key={doc.idDocumento}
            className="p-4 rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 shadow-xs hover:shadow-md transition-all flex flex-col justify-between gap-3"
          >
            <div className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <span
                  className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${getBadgeStyle(doc.tipoDocumento)}`}
                >
                  {doc.tipoDocumento}
                </span>
                <span className="text-[10px] font-mono text-[#7d776f] dark:text-slate-400 flex items-center gap-1 shrink-0">
                  <Calendar className="w-3 h-3" />
                  {fechaSolo(doc.fechaSubida)}
                </span>
              </div>

              <div className="flex items-start gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-blue-500/10 text-blue-700 dark:text-blue-400 flex items-center justify-center shrink-0 mt-0.5">
                  <FileText className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-sm text-[#262422] dark:text-white leading-snug break-words">
                    {doc.nombre}
                  </h3>
                  {doc.descripcion && (
                    <p className="text-xs text-[#66615b] dark:text-slate-400 line-clamp-2 mt-1">
                      {doc.descripcion}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="pt-2.5 border-t border-[#cec8bc]/70 dark:border-slate-800 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1 text-[10px] text-[#7d776f] dark:text-slate-400 truncate">
                <User className="w-3 h-3 shrink-0" />
                <span className="truncate">{doc.usuarioSubida?.nombreUsuario || 'Administración'}</span>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => onView(doc)}
                  className="px-2.5 py-1 rounded-lg bg-blue-100 hover:bg-blue-200 text-blue-900 dark:bg-blue-950/60 dark:text-blue-300 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors"
                  title="Previsualizar documento"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Ver</span>
                </button>

                <a
                  href={doc.urlArchivo}
                  download={esBase64 ? `${doc.nombre.replace(/\s+/g, '_')}` : undefined}
                  target={esBase64 ? undefined : '_blank'}
                  rel={esBase64 ? undefined : 'noopener noreferrer'}
                  className="p-1.5 rounded-lg bg-emerald-100 hover:bg-emerald-200 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300 transition-colors"
                  title={esBase64 ? 'Descargar archivo' : 'Abrir enlace'}
                >
                  {esBase64 ? <Download className="w-3.5 h-3.5" /> : <ExternalLink className="w-3.5 h-3.5" />}
                </a>

                {puedeGestionar && (
                  <button
                    type="button"
                    onClick={() => onEdit(doc)}
                    className="p-1.5 rounded-lg text-amber-700 hover:bg-amber-100 dark:text-amber-400 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    title="Editar metadatos"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                )}

                {puedeEliminar && (
                  <button
                    type="button"
                    onClick={() => onDelete(doc)}
                    className="p-1.5 rounded-lg text-rose-700 hover:bg-rose-100 dark:text-rose-400 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    title="Eliminar documento"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
