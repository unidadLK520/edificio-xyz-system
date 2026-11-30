// frontend/components/expensas/hooks/useExpensasData.ts
// Carga de datos, filtros y selectores derivados del módulo de Expensas
'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { apiFetch } from '@/lib/api'
import {
  DepartamentoOpcion,
  ExpensaItem,
  ExpensasTab,
  PersonaOpcion,
  TipoDepartamento
} from '../types'
import { filtrarYOrdenarExpensas, mapExpensaFromApi } from '../utils'

export function useExpensasData() {
  const [expensas, setExpensas] = useState<ExpensaItem[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [filtroEstado, setFiltroEstado] = useState('Todos')
  const [filtroPeriodo, setFiltroPeriodo] = useState('Todos')
  const [filtroTipoDpto, setFiltroTipoDpto] = useState<string>('Todos')
  const [activeTab, setActiveTab] = useState<ExpensasTab>('todas')
  const [listadoMorosos, setListadoMorosos] = useState<any[]>([])
  const [simDptoSeleccionado, setSimDptoSeleccionado] = useState<number>(0)
  const [personasList, setPersonasList] = useState<PersonaOpcion[]>([])
  const [departamentosList, setDepartamentosList] = useState<DepartamentoOpcion[]>([])
  const [tiposDepartamento, setTiposDepartamento] = useState<TipoDepartamento[]>([])
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [apiError, setApiError] = useState<string | null>(null)

  const tiposDepartamentoRef = useRef(tiposDepartamento)
  tiposDepartamentoRef.current = tiposDepartamento

  const periodosDisponibles = useMemo(() => {
    const set = new Set<string>()
    expensas.forEach((e) => {
      if (e.periodo) {
        const p = e.periodo.slice(0, 7)
        if (p) set.add(p)
      }
    })
    return Array.from(set).sort().reverse()
  }, [expensas])

  const fetchPersonas = useCallback(async () => {
    try {
      const res = await apiFetch('/api/v1/personas?limit=100')
      if (res.ok) {
        const json = await res.json()
        if (json.data && Array.isArray(json.data)) {
          setPersonasList(json.data)
        }
      }
    } catch (err) {
      console.error('Error al cargar personas:', err)
    }
  }, [])

  const fetchDepartamentos = useCallback(async () => {
    try {
      const res = await apiFetch('/api/v1/departamentos?limit=100')
      if (res.ok) {
        const json = await res.json()
        if (json.data && Array.isArray(json.data)) {
          const mapped = json.data.map((d: any) => ({
            idDepartamento: d.idDepartamento,
            numero: d.numero,
            areaM2: d.areaM2 ? Number(d.areaM2) : undefined,
            tipologia: d.tipo?.nombre || d.tipologia || 'General'
          }))
          setDepartamentosList(mapped)
        }
      }
    } catch (err) {
      console.error('Error al cargar departamentos:', err)
    }
  }, [])

  const fetchTiposDepartamento = useCallback(async () => {
    try {
      const res = await apiFetch('/api/v1/tipos-departamento')
      if (res.ok) {
        const json = await res.json()
        if (json.data && Array.isArray(json.data)) {
          setTiposDepartamento(json.data)
        }
      }
    } catch (err) {
      console.error('Error al cargar tipos de departamento:', err)
    }
  }, [])

  // Fetch expensas desde la API con limit=500 para evitar truncamiento por paginacion
  const fetchExpensas = useCallback(
    async (overrideEstado?: string) => {
      setIsLoading(true)
      setApiError(null)
      try {
        const estadoActual = overrideEstado !== undefined ? overrideEstado : filtroEstado
        const estadoParam =
          estadoActual && estadoActual !== 'Todos' ? `&estado=${estadoActual}` : ''
        const res = await apiFetch(`/api/v1/expensas?limit=500${estadoParam}`)
        if (!res.ok) {
          const errJson = await res.json().catch(() => ({}))
          setApiError(errJson.message || 'Error al conectar con el servidor de expensas.')
          setExpensas([])
          return
        }
        const json = await res.json()
        if (json.data && Array.isArray(json.data)) {
          const mapped: ExpensaItem[] = json.data.map((item: any) =>
            mapExpensaFromApi(item, tiposDepartamentoRef.current)
          )
          setExpensas(mapped)
        } else {
          setExpensas([])
        }
      } catch (err: any) {
        setApiError(err?.message || 'Error de red al conectar con el servidor de expensas.')
        setExpensas([])
      } finally {
        setIsLoading(false)
      }
    },
    [filtroEstado]
  )

  const fetchMorosos = useCallback(async () => {
    try {
      const res = await apiFetch('/api/v1/expensas/morosos')
      if (res.ok) {
        const json = await res.json()
        if (json.data && Array.isArray(json.data)) {
          setListadoMorosos(json.data)
        }
      }
    } catch { }
  }, [])

  useEffect(() => {
    fetchExpensas()
    fetchMorosos()
    fetchPersonas()
    fetchDepartamentos()
    fetchTiposDepartamento()
  }, [fetchExpensas, fetchMorosos, fetchPersonas, fetchDepartamentos, fetchTiposDepartamento])

  // KPIs
  const totalFacturado = useMemo(
    () => expensas.reduce((acc, curr) => acc + curr.monto, 0),
    [expensas]
  )
  const totalPendiente = useMemo(
    () => expensas.reduce((acc, curr) => acc + curr.saldoPendiente, 0),
    [expensas]
  )
  const totalCobrado = Math.max(0, totalFacturado - totalPendiente)
  const tasaCumplimiento =
    totalFacturado > 0 ? Math.round((totalCobrado / totalFacturado) * 100) : 0

  const departamentosUnicosParaAnticipo = useMemo(() => {
    if (departamentosList.length > 0) {
      return [...departamentosList].sort((a, b) =>
        a.numero.localeCompare(b.numero, undefined, { numeric: true })
      )
    }
    const map = new Map<number, { idDepartamento: number; numero: string; tipologia?: string }>()
    expensas.forEach((e) => {
      if (e.departamento && !map.has(e.idDepartamento)) {
        map.set(e.idDepartamento, {
          idDepartamento: e.idDepartamento,
          numero: e.departamento.numero,
          tipologia: e.departamento.tipologia
        })
      }
    })
    return Array.from(map.values()).sort((a, b) =>
      a.numero.localeCompare(b.numero, undefined, { numeric: true })
    )
  }, [departamentosList, expensas])

  const expensasFiltradas = useMemo(
    () =>
      filtrarYOrdenarExpensas(expensas, {
        searchTerm,
        filtroEstado,
        filtroPeriodo,
        filtroTipoDpto
      }),
    [expensas, searchTerm, filtroEstado, filtroPeriodo, filtroTipoDpto]
  )

  return {
    expensas,
    expensasFiltradas,
    isLoading,
    apiError,
    searchTerm,
    setSearchTerm,
    filtroEstado,
    setFiltroEstado,
    filtroPeriodo,
    setFiltroPeriodo,
    filtroTipoDpto,
    setFiltroTipoDpto,
    activeTab,
    setActiveTab,
    listadoMorosos,
    simDptoSeleccionado,
    setSimDptoSeleccionado,
    personasList,
    departamentosList,
    tiposDepartamento,
    periodosDisponibles,
    departamentosUnicosParaAnticipo,
    totalFacturado,
    totalPendiente,
    totalCobrado,
    tasaCumplimiento,
    fetchExpensas,
    fetchMorosos,
    fetchPersonas,
    fetchDepartamentos,
    fetchTiposDepartamento
  }
}

export type ExpensasData = ReturnType<typeof useExpensasData>
