// frontend/app/(copropietario)/incidentes/hooks/useIncidentes.ts
import { useState, useEffect, useCallback, useMemo } from 'react'
import { apiFetch } from '@/lib/api'
import {
  EstadoIncidente,
  IncidenteItem,
  NuevoIncidenteForm,
} from '../types'

const STORAGE_KEY_INCIDENTES = 'edificio_xyz_incidentes_v1'

const SEED_INCIDENTES: IncidenteItem[] = [
  {
    id: 'INC-2026-01',
    titulo: 'Luminaria intermitente en pasillo Piso 2',
    categoria: 'Electricidad',
    prioridad: 'Media',
    estado: 'En Revisión',
    ubicacion: 'Pasillo Piso 2',
    descripcion: 'El foco LED frente a las gradas parpadea durante la noche.',
    fechaReporte: new Date().toISOString().slice(0, 10),
    reportadoPor: 'Residente Piso 2',
    respuestaAdmin: 'Técnico programado para cambio de balasto.',
  },
  {
    id: 'INC-2026-02',
    titulo: 'Fuga menor en llave de paso jardín',
    categoria: 'Plomería / Agua',
    prioridad: 'Alta',
    estado: 'Reportado',
    ubicacion: 'Patio / Planta Baja',
    descripcion: 'Goteo continuo en la válvula cercana al parqueo.',
    fechaReporte: new Date().toISOString().slice(0, 10),
    reportadoPor: 'Copropietario PB',
  },
]

export function useIncidentes() {
  const [incidentes, setIncidentes] = useState<IncidenteItem[]>(SEED_INCIDENTES)
  const [unidadesNums, setUnidadesNums] = useState<string[]>([])
  const [userRole, setUserRole] = useState<string>('COPROPIETARIO')
  const [userNombre, setUserNombre] = useState<string>('Residente')

  const [filtroEstado, setFiltroEstado] = useState<'Todos' | EstadoIncidente>('Todos')
  const [searchTerm, setSearchTerm] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [toastMsg, setToastMsg] = useState<string | null>(null)

  const [form, setForm] = useState<NuevoIncidenteForm>({
    titulo: '',
    categoria: 'Plomería / Agua',
    prioridad: 'Media',
    ubicacion: 'Áreas Comunes',
    descripcion: '',
    fotoDataUrl: '',
  })

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedRole = localStorage.getItem('user_role')
      if (savedRole) setUserRole(savedRole.toUpperCase())
      try {
        const rawProfile = localStorage.getItem('user_profile')
        if (rawProfile) {
          const parsed = JSON.parse(rawProfile)
          if (parsed?.nombre) setUserNombre(parsed.nombre)
        }
        const rawInc = localStorage.getItem(STORAGE_KEY_INCIDENTES)
        if (rawInc) {
          const parsedInc = JSON.parse(rawInc)
          if (Array.isArray(parsedInc)) setIncidentes(parsedInc)
        } else {
          localStorage.setItem(STORAGE_KEY_INCIDENTES, JSON.stringify(SEED_INCIDENTES))
        }
      } catch {}
    }

    apiFetch('/api/v1/unidades?tipo=Departamento&limit=100')
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (json && Array.isArray(json.data)) {
          setUnidadesNums(json.data.map((d: any) => String(d.numero)))
        }
      })
      .catch(() => {})
  }, [])

  const esAdmin = userRole === 'ADMINISTRADOR' || userRole === 'DIRECTORIO'

  const persistir = useCallback((lista: IncidenteItem[]) => {
    setIncidentes(lista)
    try {
      localStorage.setItem(STORAGE_KEY_INCIDENTES, JSON.stringify(lista))
    } catch {}
  }, [])

  const showToast = (msg: string) => {
    setToastMsg(msg)
    setTimeout(() => setToastMsg(null), 4000)
  }

  const incidentesFiltrados = useMemo(() => {
    const q = searchTerm.trim().toLowerCase()
    return incidentes.filter((inc) => {
      const matchEst = filtroEstado === 'Todos' || inc.estado === filtroEstado
      const matchQ =
        !q ||
        inc.titulo.toLowerCase().includes(q) ||
        inc.categoria.toLowerCase().includes(q) ||
        inc.ubicacion.toLowerCase().includes(q) ||
        inc.descripcion.toLowerCase().includes(q)
      return matchEst && matchQ
    })
  }, [incidentes, filtroEstado, searchTerm])

  const kpis = useMemo(() => {
    const total = incidentes.length
    const reportados = incidentes.filter((i) => i.estado === 'Reportado').length
    const enRevision = incidentes.filter((i) => i.estado === 'En Revisión').length
    const resueltos = incidentes.filter((i) => i.estado === 'Resuelto').length
    return { total, reportados, enRevision, resueltos }
  }, [incidentes])

  const handleCrearIncidente = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.titulo.trim() || !form.descripcion.trim()) return

    const nuevo: IncidenteItem = {
      id: `INC-${Date.now().toString().slice(-5)}`,
      titulo: form.titulo.trim(),
      categoria: form.categoria,
      prioridad: form.prioridad,
      estado: 'Reportado',
      ubicacion: form.ubicacion.trim() || 'Áreas Comunes',
      descripcion: form.descripcion.trim(),
      fechaReporte: new Date().toISOString().slice(0, 10),
      reportadoPor: userNombre,
      fotoDataUrl: form.fotoDataUrl || undefined,
    }

    persistir([nuevo, ...incidentes])
    setIsModalOpen(false)
    setForm({
      titulo: '',
      categoria: 'Plomería / Agua',
      prioridad: 'Media',
      ubicacion: 'Áreas Comunes',
      descripcion: '',
      fotoDataUrl: '',
    })
    showToast(`Incidente ${nuevo.id} reportado correctamente a la administración.`)
  }

  const handleCambiarEstado = (id: string, estado: EstadoIncidente) => {
    const updated = incidentes.map((inc) =>
      inc.id === id
        ? {
            ...inc,
            estado,
            respuestaAdmin:
              estado === 'Resuelto'
                ? 'Atendido y verificado por administración.'
                : estado === 'En Revisión'
                ? 'Asignado para inspección técnica.'
                : inc.respuestaAdmin,
          }
        : inc
    )
    persistir(updated)
    showToast(`Estado del incidente ${id} actualizado a "${estado}".`)
  }

  const handleEliminar = (id: string) => {
    persistir(incidentes.filter((inc) => inc.id !== id))
    showToast('Registro de incidente eliminado.')
  }

  return {
    incidentesFiltrados,
    kpis,
    unidadesNums,
    esAdmin,
    filtroEstado,
    setFiltroEstado,
    searchTerm,
    setSearchTerm,
    isModalOpen,
    setIsModalOpen,
    toastMsg,
    form,
    setForm,
    handleCrearIncidente,
    handleCambiarEstado,
    handleEliminar,
  }
}
