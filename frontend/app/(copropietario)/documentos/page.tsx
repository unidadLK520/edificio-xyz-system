// frontend/app/(copropietario)/documentos/page.tsx
'use client'

import React from 'react'
import { CheckCircle2, AlertCircle, RotateCcw, Trash2 } from 'lucide-react'
import { useDocumentos } from './hooks/useDocumentos'
import { DocumentosHeader } from './components/DocumentosHeader'
import { DocumentosKpis } from './components/DocumentosKpis'
import { DocumentosGrid } from './components/DocumentosGrid'
import { DocumentoModal } from './components/DocumentoModal'
import { DocumentoViewerModal } from './components/DocumentoViewerModal'

export default function DocumentosPage() {
  const {
    documentos,
    documentosFiltrados,
    kpis,
    loading,
    apiError,
    toast,
    puedeGestionar,
    puedeEliminar,
    searchTerm,
    setSearchTerm,
    filtroTipo,
    setFiltroTipo,
    isFormOpen,
    setIsFormOpen,
    docEnEdicion,
    docParaVer,
    setDocParaVer,
    docParaEliminar,
    setDocParaEliminar,
    isSubmitting,
    formError,
    form,
    setForm,
    fetchDocumentos,
    openCreateModal,
    openEditModal,
    handleSaveDocumento,
    handleConfirmDelete,
  } = useDocumentos()

  return (
    <div className="p-3 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-5 animate-in fade-in duration-300">
      {toast && (
        <div
          className={`p-3.5 rounded-2xl flex items-center gap-2.5 text-xs font-bold shadow-md border ${
            toast.type === 'success'
              ? 'bg-emerald-100 border-emerald-300 text-emerald-900 dark:bg-emerald-950/80 dark:border-emerald-800 dark:text-emerald-200'
              : 'bg-rose-100 border-rose-300 text-rose-900 dark:bg-rose-950/80 dark:border-rose-800 dark:text-rose-200'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
          )}
          <span>{toast.text}</span>
        </div>
      )}

      <DocumentosHeader
        totalDocs={documentos.length}
        puedeGestionar={puedeGestionar}
        loading={loading}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        filtroTipo={filtroTipo}
        setFiltroTipo={setFiltroTipo}
        onRefresh={fetchDocumentos}
        onOpenCreate={openCreateModal}
      />

      <DocumentosKpis kpis={kpis} />

      {apiError && (
        <div className="p-4 rounded-2xl bg-rose-100 dark:bg-rose-950/70 border border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200 flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            <span className="font-semibold">{apiError}</span>
          </div>
          <button
            type="button"
            onClick={fetchDocumentos}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-700 hover:bg-rose-800 text-white font-bold cursor-pointer shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reintentar
          </button>
        </div>
      )}

      <DocumentosGrid
        documentos={documentosFiltrados}
        loading={loading}
        puedeGestionar={puedeGestionar}
        puedeEliminar={puedeEliminar}
        onView={setDocParaVer}
        onEdit={openEditModal}
        onDelete={setDocParaEliminar}
      />

      <DocumentoModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        docEnEdicion={docEnEdicion}
        form={form}
        setForm={setForm}
        formError={formError}
        isSubmitting={isSubmitting}
        onSubmit={handleSaveDocumento}
      />

      <DocumentoViewerModal documento={docParaVer} onClose={() => setDocParaVer(null)} />

      {docParaEliminar && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm bg-[#ede9e1] dark:bg-slate-900 rounded-2xl border border-[#cec8bc] dark:border-slate-800 p-5 space-y-4 shadow-2xl">
            <div className="flex items-center gap-2.5 text-rose-700 dark:text-rose-400">
              <Trash2 className="w-5 h-5 shrink-0" />
              <h3 className="font-extrabold text-sm">¿Eliminar Documento?</h3>
            </div>
            <p className="text-xs text-[#5c5750] dark:text-slate-300">
              Se eliminará permanentemente <strong>{docParaEliminar.nombre}</strong> ({docParaEliminar.tipoDocumento}) del repositorio digital.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDocParaEliminar(null)}
                className="px-3.5 py-2 rounded-xl text-xs font-bold text-[#7d776f] cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleConfirmDelete}
                className="px-3.5 py-2 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? 'Eliminando...' : 'Confirmar Eliminación'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
