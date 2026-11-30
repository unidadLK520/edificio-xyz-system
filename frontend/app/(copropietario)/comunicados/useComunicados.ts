// frontend\app\(copropietario)\comunicados\useComunicados.ts
import { useState, useEffect, useCallback, useRef } from 'react'
import { apiFetch } from '@/lib/api'
import { ComunicadoItem, DestinatarioPersona, EnvioDetalleItem, CanalEnvio } from './types'

export function useComunicados() {
  const [comunicados, setComunicados] = useState<ComunicadoItem[]>([])
  const [personas, setPersonas] = useState<DestinatarioPersona[]>([])
  const [isLoadingComunicados, setIsLoadingComunicados] = useState<boolean>(true)
  const [whatsappEstado, setWhatsappEstado] = useState<string | null>(null)
  const refreshTimersRef = useRef<NodeJS.Timeout[]>([])

  const fetchComunicados = useCallback(async () => {
    setIsLoadingComunicados(true)
    try {
      const res = await apiFetch('/api/v1/comunicados?limit=50')
      if (res.ok) {
        const json = await res.json()
        if (json.data && Array.isArray(json.data)) {
          const mapped: ComunicadoItem[] = json.data.map((c: any) => ({
            idComunicado: c.idComunicado,
            titulo: c.titulo,
            contenido: c.contenido,
            resumen: c.contenido.length > 140 ? c.contenido.slice(0, 140) + '...' : c.contenido,
            categoria: (c.categoria as any) || 'ASAMBLEA',
            prioridad: (c.prioridad as any) || 'ALTA',
            canalEnvio: (c.canalEnvio as CanalEnvio) || 'Ambos',
            fechaPublicacion: c.fechaPublicacion,
            isPinned: c.isPinned ?? false,
            autorNombre: c.usuarioCreador?.nombreUsuario || 'Administración Edificio XYZ',
            usuarioCreador: c.usuarioCreador,
            _count: c._count || { envios: 0 },
            resumenEnvios: c.resumenEnvios || {
              total: c._count?.envios || 0,
              pendientes: c._count?.envios || 0,
              enviados: 0,
              fallidos: 0,
              omitidos: 0
            }
          }))
          setComunicados(mapped)
        }
      }
    } catch {
    } finally {
      setIsLoadingComunicados(false)
    }
  }, [])

  const fetchPersonas = useCallback(async () => {
    try {
      const res = await apiFetch('/api/v1/personas?limit=100')
      if (res.ok) {
        const json = await res.json()
        if (json.data && Array.isArray(json.data)) {
          const mapped: DestinatarioPersona[] = json.data.map((p: any) => ({
            idPersona: p.idPersona,
            nombres: p.nombres,
            apellidos: p.apellidos,
            correo: p.correo,
            telefono: p.telefono,
            dptoNumero: p.departamento?.numero || p.unidad?.numero,
            rol: p.tipoPersona || 'Residente'
          }))
          setPersonas(mapped)
        }
      }
    } catch { }
  }, [])

  const fetchWhatsappEstado = useCallback(async () => {
    try {
      const res = await apiFetch('/api/v1/whatsapp/estado')
      if (res.ok) {
        const data = await res.json()
        setWhatsappEstado(data.estado || 'desconectado')
      } else {
        setWhatsappEstado('desconectado')
      }
    } catch {
      setWhatsappEstado('desconectado')
    }
  }, [])

  const programarRefresco = useCallback(() => {
    refreshTimersRef.current.forEach(clearTimeout)
    refreshTimersRef.current = []

    const delays = [2000, 5000, 9000]
    delays.forEach((delay) => {
      const timer = setTimeout(() => {
        fetchComunicados()
      }, delay)
      refreshTimersRef.current.push(timer)
    })
  }, [fetchComunicados])

  useEffect(() => {
    fetchComunicados()
    fetchPersonas()
  }, [fetchComunicados, fetchPersonas])

  useEffect(() => {
    return () => {
      refreshTimersRef.current.forEach(clearTimeout)
    }
  }, [])

  return {
    comunicados,
    setComunicados,
    personas,
    isLoadingComunicados,
    whatsappEstado,
    fetchComunicados,
    fetchWhatsappEstado,
    programarRefresco
  }
}

export function usePollingDetalle() {
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null)
  const pollingStartTimeRef = useRef<number>(0)

  const detenerPolling = useCallback(() => {
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current)
      pollingIntervalRef.current = null
    }
  }, [])

  const iniciarPollingDetalle = useCallback((idComunicado: number, canalAviso: CanalEnvio, onUpdate: (envios: EnvioDetalleItem[]) => void) => {
    detenerPolling()
    pollingStartTimeRef.current = Date.now()
    const MAX_POLLING_MS = 5 * 60 * 1000
    const incluyeCorreo = canalAviso === 'Correo' || canalAviso === 'Ambos'
    const incluyeWhatsapp = canalAviso === 'WhatsApp' || canalAviso === 'Ambos'

    pollingIntervalRef.current = setInterval(async () => {
      if (Date.now() - pollingStartTimeRef.current >= MAX_POLLING_MS) {
        detenerPolling()
        return
      }

      try {
        const res = await apiFetch(`/api/v1/comunicados/${idComunicado}`)
        if (res.ok) {
          const json = await res.json()
          if (json.envios && Array.isArray(json.envios)) {
            onUpdate(json.envios)

            const hayPendiente = json.envios.some((e: EnvioDetalleItem) => {
              const pendCorreo = incluyeCorreo && (e.estadoEnvio || '').trim().toLowerCase() === 'pendiente'
              const pendWhatsapp = incluyeWhatsapp && (e.estadoWhatsapp || '').trim().toLowerCase() === 'pendiente'
              return pendCorreo || pendWhatsapp
            })

            if (!hayPendiente) {
              detenerPolling()
            }
          }
        }
      } catch { }
    }, 4000)
  }, [detenerPolling])

  useEffect(() => {
    return () => {
      detenerPolling()
    }
  }, [detenerPolling])

  return { iniciarPollingDetalle, detenerPolling }
}
