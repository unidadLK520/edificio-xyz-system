// frontend/app/(copropietario)/documentos/components/DocumentoViewerModal.tsx
import React from 'react'
import { X, Download, ExternalLink, FileText, Calendar, User } from 'lucide-react'
import { fechaHoraBolivia } from '@/lib/fecha'
import { DocumentoItem } from '../types'

interface DocumentoViewerModalProps {
  documento: DocumentoItem | null
  onClose: () => void
}

export const DocumentoViewerModal: React.FC<DocumentoViewerModalProps> = ({ documento, onClose }) => {
  if (!documento) return null

  const esBase64 = documento.urlArchivo.startsWith('data:')
  const esImagen =
    documento.urlArchivo.startsWith('data:image/') ||
    /\.(png|jpe?g|webp|gif)(\?.*)?$/i.test(documento.urlArchivo)
  const esPdf =
    documento.urlArchivo.startsWith('data:application/pdf') ||
    /\.pdf(\?.*)?$/i.test(documento.urlArchivo)

  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-3 sm:p-4 backdrop-blur-xs">
      <div className="w-full max-w-3xl bg-[#ede9e1] dark:bg-slate-900 rounded-2xl border border-[#cec8bc] dark:border-slate-800 overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        <div className="p-4 sm:p-5 border-b border-[#cec8bc] dark:border-slate-800 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <span className="inline-flex px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-blue-100 text-blue-900 dark:bg-blue-950/60 dark:text-blue-300 mb-1">
              {documento.tipoDocumento}
            </span>
            <h3 className="font-extrabold text-sm sm:text-base text-[#262422] dark:text-white truncate">
              {documento.nombre}
            </h3>
            <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#7d776f] dark:text-slate-400 mt-1">
              <span className="flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {fechaHoraBolivia(documento.fechaSubida)}
              </span>
              <span className="flex items-center gap-1">
                <User className="w-3 h-3" />
                {documento.usuarioSubida?.nombreUsuario || 'Administración'}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#7d776f] hover:text-[#262422] dark:hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-5 flex-1 overflow-y-auto space-y-4">
          {documento.descripcion && (
            <p className="text-xs sm:text-sm text-[#4a4641] dark:text-slate-300 bg-[#dfd9ce]/60 dark:bg-slate-950/60 p-3 rounded-xl border border-[#cec8bc] dark:border-slate-800">
              {documento.descripcion}
            </p>
          )}

          {esImagen ? (
            <div className="rounded-xl overflow-hidden border border-[#cec8bc] dark:border-slate-800 bg-white dark:bg-slate-950 flex justify-center p-2">
              <img
                src={documento.urlArchivo}
                alt={documento.nombre}
                className="max-h-[55vh] object-contain rounded-lg"
              />
            </div>
          ) : esPdf ? (
            <iframe
              src={documento.urlArchivo}
              title={documento.nombre}
              className="w-full h-[55vh] rounded-xl border border-[#cec8bc] dark:border-slate-800 bg-white"
            />
          ) : (
            <div className="p-8 rounded-xl border border-[#cec8bc] dark:border-slate-800 bg-[#dfd9ce]/50 dark:bg-slate-950/60 text-center space-y-2">
              <FileText className="w-10 h-10 mx-auto text-blue-600 opacity-70" />
              <p className="text-xs sm:text-sm font-bold text-[#262422] dark:text-white">
                Documento listo para descarga o apertura externa
              </p>
              <p className="text-[11px] text-[#7d776f] break-all max-w-md mx-auto">
                {esBase64 ? 'Archivo binario codificado en repositorio oficial.' : documento.urlArchivo}
              </p>
            </div>
          )}
        </div>

        <div className="p-4 border-t border-[#cec8bc] dark:border-slate-800 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-bold text-[#7d776f] hover:text-[#262422] cursor-pointer"
          >
            Cerrar
          </button>
          <a
            href={documento.urlArchivo}
            download={esBase64 ? documento.nombre.replace(/\s+/g, '_') : undefined}
            target={esBase64 ? undefined : '_blank'}
            rel={esBase64 ? undefined : 'noopener noreferrer'}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shadow-md"
          >
            {esBase64 ? <Download className="w-3.5 h-3.5" /> : <ExternalLink className="w-3.5 h-3.5" />}
            <span>{esBase64 ? 'Descargar Archivo' : 'Abrir Enlace'}</span>
          </a>
        </div>
      </div>
    </div>
  )
}
