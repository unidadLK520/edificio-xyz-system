// frontend\app\(copropietario)\comunicados\useModals.ts
import { useState, useEffect } from 'react'
import { apiFetch } from '@/lib/api'
import { ComunicadoItem, EnvioDetalleItem } from './types'
import { usePollingDetalle } from './useComunicados'

export function useModals(
  userRole: string,
  setComunicados: React.Dispatch<React.SetStateAction<ComunicadoItem[]>>,
  fetchComunicados: () => void,
  onShowToast: (msg: string) => void
) {
  const { iniciarPollingDetalle, detenerPolling } = usePollingDetalle()

  const [comunicadoSeleccionadoDetalle, setComunicadoSeleccionadoDetalle] = useState<ComunicadoItem | null>(null)
  const [cargandoDetalle, setCargandoDetalle] = useState<boolean>(false)
  const [detalleEnvios, setDetalleEnvios] = useState<EnvioDetalleItem[]>([])
  const [reenviandoCanal, setReenviandoCanal] = useState<string | null>(null)

  const [comunicadoALeer, setComunicadoALeer] = useState<ComunicadoItem | null>(null)
  const [comunicadoAEliminar, setComunicadoAEliminar] = useState<ComunicadoItem | null>(null)
  const [comunicadoAEditar, setComunicadoAEditar] = useState<ComunicadoItem | null>(null)
  const [editTitulo, setEditTitulo] = useState('')
  const [editContenido, setEditContenido] = useState('')
  const [isSubmittingEdit, setIsSubmittingEdit] = useState(false)

  useEffect(() => {
    if (!comunicadoSeleccionadoDetalle) {
      detenerPolling()
    }
  }, [comunicadoSeleccionadoDetalle, detenerPolling])

  const handleAbrirDetalleEntregas = async (item: ComunicadoItem) => {
    if (userRole !== 'ADMINISTRADOR') {
      onShowToast('Solo los administradores pueden consultar el detalle de entregas.')
      return
    }
    detenerPolling()
    setComunicadoSeleccionadoDetalle(item)
    setCargandoDetalle(true)
    setDetalleEnvios([])
    try {
      const res = await apiFetch(`/api/v1/comunicados/${item.idComunicado}`)
      if (res.ok) {
        const json = await res.json()
        if (json.envios && Array.isArray(json.envios)) {
          setDetalleEnvios(json.envios)
        }
      } else {
        onShowToast('No se pudo cargar el detalle de entregas.')
      }
    } catch {
      onShowToast('Error de conexión al obtener entregas.')
    } finally {
      setCargandoDetalle(false)
    }
  }

  const handleCerrarDetalle = () => {
    detenerPolling()
    setComunicadoSeleccionadoDetalle(null)
  }

  const handleReenviar = async (canal: 'Correo' | 'WhatsApp', idEnvios?: number[]) => {
    if (!comunicadoSeleccionadoDetalle) return
    const idComunicado = comunicadoSeleccionadoDetalle.idComunicado
    const tag = idEnvios && idEnvios.length > 0 ? `${canal}_${idEnvios[0]}` : `${canal}_all`
    setReenviandoCanal(tag)

    try {
      const res = await apiFetch(`/api/v1/comunicados/${idComunicado}/reenviar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          canal,
          ...(idEnvios && idEnvios.length > 0 ? { idEnvios } : {})
        })
      })

      if (!res.ok) {
        const errJson = await res.json().catch(() => null)
        onShowToast(errJson?.message || 'Error al reenviar el comunicado.')
        return
      }

      const json = await res.json().catch(() => null)
      onShowToast(`Reenviando ${json?.reenviados ?? ''} aviso(s) vía ${canal}.`)

      const resDetalle = await apiFetch(`/api/v1/comunicados/${idComunicado}`)
      if (resDetalle.ok) {
        const jsonDetalle = await resDetalle.json()
        if (jsonDetalle.envios && Array.isArray(jsonDetalle.envios)) {
          setDetalleEnvios(jsonDetalle.envios)
        }
      }

      fetchComunicados()
      iniciarPollingDetalle(idComunicado, comunicadoSeleccionadoDetalle.canalEnvio, setDetalleEnvios)
    } catch {
      onShowToast('Error de conexión al reenviar.')
    } finally {
      setReenviandoCanal(null)
    }
  }

  const handleGuardarEdicionComunicado = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!comunicadoAEditar) return
    try {
      setIsSubmittingEdit(true)
      const res = await apiFetch(`/api/v1/comunicados/${comunicadoAEditar.idComunicado}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          titulo: editTitulo.trim(),
          contenido: editContenido.trim(),
        }),
      })
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}))
        throw new Error(errData.message || 'Error al actualizar comunicado')
      }
      setComunicados((prev) =>
        prev.map((c) => (c.idComunicado === comunicadoAEditar.idComunicado ? { ...c, titulo: editTitulo.trim(), contenido: editContenido.trim() } : c))
      )
      onShowToast('✅ Comunicado actualizado correctamente')
      setComunicadoAEditar(null)
    } catch (err: any) {
      onShowToast('❌ ' + (err.message || 'Error al guardar cambios'))
    } finally {
      setIsSubmittingEdit(false)
    }
  }

  const handleAbrirEdicion = (item: ComunicadoItem) => {
    setComunicadoAEditar(item)
    setEditTitulo(item.titulo)
    setEditContenido(item.contenido)
  }

  const handleConfirmarEliminar = async () => {
    if (!comunicadoAEliminar) return
    if (userRole !== 'ADMINISTRADOR') {
      onShowToast('Solo los administradores tienen permiso para retirar avisos.')
      setComunicadoAEliminar(null)
      return
    }
    try {
      const res = await apiFetch(`/api/v1/comunicados/${comunicadoAEliminar.idComunicado}`, {
        method: 'DELETE'
      })
      if (!res.ok) {
        onShowToast('Error al retirar el aviso de la cartelera.')
        return
      }
    } catch {
      onShowToast('Error de conexión al retirar el aviso.')
      return
    }
    setComunicados((prev) =>
      prev.filter((c) => c.idComunicado !== comunicadoAEliminar.idComunicado)
    )
    onShowToast('Aviso retirado de la cartelera.')
    setComunicadoAEliminar(null)
  }

  return {
    comunicadoSeleccionadoDetalle,
    cargandoDetalle,
    detalleEnvios,
    reenviandoCanal,
    comunicadoALeer,
    comunicadoAEliminar,
    comunicadoAEditar,
    editTitulo,
    setEditTitulo,
    editContenido,
    setEditContenido,
    isSubmittingEdit,
    setComunicadoALeer,
    setComunicadoAEliminar,
    setComunicadoAEditar,
    handleAbrirDetalleEntregas,
    handleCerrarDetalle,
    handleReenviar,
    handleGuardarEdicionComunicado,
    handleAbrirEdicion,
    handleConfirmarEliminar
  }
}
