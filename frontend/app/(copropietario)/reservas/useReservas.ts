// frontend\app\(copropietario)\reservas\useReservas.ts
import { useState, useEffect, useMemo, useCallback } from 'react'
import { apiFetch } from '@/lib/api'
import { DepartamentoUnidad, Reservation, FiltroEspacio } from './types'
import { DEFAULT_DEPARTAMENTOS, INITIAL_RESERVATIONS } from './constants'

export function useReservas() {
  const [departamentos, setDepartamentos] = useState<DepartamentoUnidad[]>(DEFAULT_DEPARTAMENTOS)
  const [isLoadingDeptos, setIsLoadingDeptos] = useState<boolean>(true)
  const [reservations, setReservations] = useState<Reservation[]>(INITIAL_RESERVATIONS)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  const [filtroEspacio, setFiltroEspacio] = useState<FiltroEspacio>('TODAS')
  const [filtroPiso, setFiltroPiso] = useState<string>('TODOS')
  const [searchTermDepto, setSearchTermDepto] = useState('')

  const fetchDepartamentos = useCallback(async () => {
    setIsLoadingDeptos(true)
    try {
      const res = await apiFetch('/api/v1/departamentos?limit=100')
      if (res.ok) {
        const json = await res.json()
        if (json.data && Array.isArray(json.data) && json.data.length > 0) {
          const mapped: DepartamentoUnidad[] = json.data.map((d: any) => ({
            idDepartamento: d.idDepartamento,
            numero: d.numero,
            piso: d.piso ? Number(d.piso) : 1,
            areaM2: d.areaM2 ? Number(d.areaM2) : 80,
            estado: d.estado || 'Disponible',
            tipologia: d.tipo?.nombre || d.tipologia || 'General',
            tipo: d.tipo,
            propietario: d.propietario,
            ocupanteActual: d.ocupanteActual
          }))
          setDepartamentos(mapped)
        }
      }
    } catch (err) {
      console.warn('Usando departamentos locales por defecto:', err)
    } finally {
      setIsLoadingDeptos(false)
    }
  }, [])

  useEffect(() => {
    fetchDepartamentos()
  }, [fetchDepartamentos])

  const habitacionesDisponibles = useMemo(() => {
    return departamentos.filter(
      (d) => d.estado?.toLowerCase() === 'disponible' || d.estado?.toLowerCase() === 'desocupado'
    )
  }, [departamentos])

  const habitacionesOcupadas = useMemo(() => {
    return departamentos.filter(
      (d) => d.estado?.toLowerCase() !== 'disponible' && d.estado?.toLowerCase() !== 'desocupado'
    )
  }, [departamentos])

  const pisosDisponibles = useMemo(() => {
    const setPisos = new Set<number>()
    departamentos.forEach((d) => {
      if (d.piso) setPisos.add(d.piso)
    })
    return Array.from(setPisos).sort((a, b) => a - b)
  }, [departamentos])

  const departamentosFiltrados = useMemo(() => {
    return departamentos.filter((d) => {
      const esLibre =
        d.estado?.toLowerCase() === 'disponible' || d.estado?.toLowerCase() === 'desocupado'
      const matchEspacio =
        filtroEspacio === 'TODAS' ||
        (filtroEspacio === 'DISPONIBLES' && esLibre) ||
        (filtroEspacio === 'OCUPADAS' && !esLibre)

      const matchPiso = filtroPiso === 'TODOS' || String(d.piso) === filtroPiso

      const term = searchTermDepto.trim().toLowerCase()
      const matchSearch =
        !term ||
        d.numero.toLowerCase().includes(term) ||
        (d.tipologia && d.tipologia.toLowerCase().includes(term))

      return matchEspacio && matchPiso && matchSearch
    })
  }, [departamentos, filtroEspacio, filtroPiso, searchTermDepto])

  const addReservation = (newRes: Reservation) => {
    setReservations([newRes, ...reservations])
    setSuccessMessage(
      `¡Solicitud ${newRes.id} registrada exitosamente para ${newRes.targetName}! La administración verificará el cupo y te confirmará.`
    )
    setTimeout(() => setSuccessMessage(null), 5000)
  }

  const cancelReservation = (id: string) => {
    if (confirm('¿Está seguro de cancelar esta solicitud de reserva?')) {
      setReservations(
        reservations.map((r) => (r.id === id ? { ...r, estado: 'CANCELADA' } : r))
      )
      setSuccessMessage('Reserva cancelada correctamente.')
      setTimeout(() => setSuccessMessage(null), 4000)
    }
  }

  return {
    departamentos,
    setDepartamentos,
    isLoadingDeptos,
    reservations,
    setReservations,
    successMessage,
    setSuccessMessage,
    filtroEspacio,
    setFiltroEspacio,
    filtroPiso,
    setFiltroPiso,
    searchTermDepto,
    setSearchTermDepto,
    habitacionesDisponibles,
    habitacionesOcupadas,
    pisosDisponibles,
    departamentosFiltrados,
    addReservation,
    cancelReservation
  }
}
