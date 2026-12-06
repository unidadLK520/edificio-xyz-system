// frontend/app/(copropietario)/documentos/hooks/useDocumentos.ts
import { useState, useEffect, useCallback, useMemo } from 'react'
import { apiFetch } from '@/lib/api'
import { DocumentoItem, DocumentoFormState } from '../types'

export function useDocumentos() {
  const [documentos, setDocumentos] = useState<DocumentoItem[]>([])
  const [loading, setLoading] = useState(true)
  const [apiError, setApiError] = useState<string | null>(null)
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [userRole, setUserRole] = useState<string>('COPROPIETARIO')

  const [searchTerm, setSearchTerm] = useState('')
  const [filtroTipo, setFiltroTipo] = useState<string>('Todos')

  const [isFormOpen, setIsFormOpen] = useState(false)
  const [docEnEdicion, setDocEnEdicion] = useState<DocumentoItem | null>(null)
  const [docParaVer, setDocParaVer] = useState<DocumentoItem | null>(null)
  const [docParaEliminar, setDocParaEliminar] = useState<DocumentoItem | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const [form, setForm] = useState<DocumentoFormState>({
    tipoDocumento: 'Reglamento',
    nombre: '',
    urlArchivo: '',
    descripcion: '',
    nombreArchivoLocal: '',
  })

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('user_role')
      if (saved) setUserRole(saved.toUpperCase())
    }
  }, [])

  const puedeGestionar = userRole === 'ADMINISTRADOR' || userRole === 'DIRECTORIO'
  const puedeEliminar = userRole === 'ADMINISTRADOR'

  const showToast = useCallback((type: 'success' | 'error', text: string) => {
    setToast({ type, text })
    setTimeout(() => setToast(null), 4000)
  }, [])

  const fetchDocumentos = useCallback(async () => {
    setLoading(true)
    setApiError(null)
    try {
      const res = await apiFetch('/api/v1/documentos')
      const json = await res.json().catch(() => ({}))
      if (!res.ok) {
        setApiError(json.message || 'No se pudieron cargar los documentos del edificio.')
        setDocumentos([])
        return
      }
      setDocumentos(Array.isArray(json.data) ? json.data : [])
    } catch {
      setApiError('Error de conexión al consultar el gestor documental.')
      setDocumentos([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchDocumentos()
  }, [fetchDocumentos])

  const documentosFiltrados = useMemo(() => {
    const q = searchTerm.trim().toLowerCase()
    return documentos.filter((doc) => {
      const matchTipo = filtroTipo === 'Todos' || doc.tipoDocumento === filtroTipo
      const matchQuery =
        !q ||
        doc.nombre.toLowerCase().includes(q) ||
        doc.tipoDocumento.toLowerCase().includes(q) ||
        (doc.descripcion || '').toLowerCase().includes(q)
      return matchTipo && matchQuery
    })
  }, [documentos, searchTerm, filtroTipo])

  const kpis = useMemo(() => {
    const total = documentos.length
    const actasYReglamentos = documentos.filter(
      (d) => d.tipoDocumento === 'Acta' || d.tipoDocumento === 'Reglamento'
    ).length
    const financieros = documentos.filter(
      (d) => d.tipoDocumento === 'Informe Financiero' || d.tipoDocumento === 'Comprobante'
    ).length
    const contratos = documentos.filter((d) => d.tipoDocumento === 'Contrato').length
    return { total, actasYReglamentos, financieros, contratos }
  }, [documentos])

  const openCreateModal = () => {
    setDocEnEdicion(null)
    setForm({
      tipoDocumento: 'Reglamento',
      nombre: '',
      urlArchivo: '',
      descripcion: '',
      nombreArchivoLocal: '',
    })
    setFormError(null)
    setIsFormOpen(true)
  }

  const openEditModal = (doc: DocumentoItem) => {
    setDocEnEdicion(doc)
    setForm({
      tipoDocumento: doc.tipoDocumento,
      nombre: doc.nombre,
      urlArchivo: doc.urlArchivo,
      descripcion: doc.descripcion || '',
      nombreArchivoLocal: doc.urlArchivo.startsWith('data:') ? 'Archivo adjunto guardado' : '',
    })
    setFormError(null)
    setIsFormOpen(true)
  }

  const handleSaveDocumento = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.nombre.trim()) {
      setFormError('El nombre del documento es obligatorio.')
      return
    }
    if (!form.urlArchivo.trim()) {
      setFormError('Debe subir un archivo o ingresar una URL de enlace.')
      return
    }

    setIsSubmitting(true)
    setFormError(null)
    try {
      const endpoint = docEnEdicion
        ? `/api/v1/documentos/${docEnEdicion.idDocumento}`
        : '/api/v1/documentos'
      const method = docEnEdicion ? 'PUT' : 'POST'
      const res = await apiFetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tipoDocumento: form.tipoDocumento,
          nombre: form.nombre.trim(),
          urlArchivo: form.urlArchivo.trim(),
          descripcion: form.descripcion.trim() || null,
        }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) {
        setFormError(json.message || 'No se pudo guardar el documento.')
        return
      }
      setIsFormOpen(false)
      await fetchDocumentos()
      showToast('success', json.message || 'Documento guardado en el repositorio digital.')
    } catch {
      setFormError('Error de red al guardar el documento.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleConfirmDelete = async () => {
    if (!docParaEliminar) return
    setIsSubmitting(true)
    try {
      const res = await apiFetch(`/api/v1/documentos/${docParaEliminar.idDocumento}`, {
        method: 'DELETE',
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) {
        showToast('error', json.message || 'No se pudo eliminar el documento.')
        return
      }
      setDocParaEliminar(null)
      await fetchDocumentos()
      showToast('success', 'Documento eliminado del repositorio.')
    } catch {
      showToast('error', 'Error de conexión al eliminar el documento.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return {
    documentos,
    documentosFiltrados,
    kpis,
    loading,
    apiError,
    toast,
    setToast,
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
  }
}
