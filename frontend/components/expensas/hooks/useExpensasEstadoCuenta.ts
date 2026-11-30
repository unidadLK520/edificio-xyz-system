// frontend/components/expensas/hooks/useExpensasEstadoCuenta.ts
// Estado de cuenta por departamento con filtros financieros
'use client'

import { useState } from 'react'
import { apiFetch } from '@/lib/api'

interface Args {
  showErrorToast: (msg: string) => void
  fetchExpensas: (overrideEstado?: string) => Promise<void>
  fetchMorosos: () => Promise<void>
}

export function useExpensasEstadoCuenta({ showErrorToast, fetchExpensas, fetchMorosos }: Args) {
  const [isEstadoCuentaModalOpen, setIsEstadoCuentaModalOpen] = useState(false)
  const [estadoCuentaData, setEstadoCuentaData] = useState<any | null>(null)
  const [selectedDeptoIdParaEstadoCuenta, setSelectedDeptoIdParaEstadoCuenta] = useState<
    number | null
  >(null)
  const [filtroECPeriodo, setFiltroECPeriodo] = useState<string>('')
  const [filtroECEstado, setFiltroECEstado] = useState<string>('Todos')
  const [filtroECDesde, setFiltroECDesde] = useState<string>('')
  const [filtroECHasta, setFiltroECHasta] = useState<string>('')
  const [isLoadingEC, setIsLoadingEC] = useState<boolean>(false)

  // Ver Estado de Cuenta con filtros opcionales
  const handleVerEstadoCuenta = async (
    idDepartamento: number,
    filtrosOverrides?: { periodo?: string; estado?: string; desde?: string; hasta?: string }
  ) => {
    setSelectedDeptoIdParaEstadoCuenta(idDepartamento)
    setIsLoadingEC(true)

    const pPeriodo =
      filtrosOverrides?.periodo !== undefined ? filtrosOverrides.periodo : filtroECPeriodo
    const pEstado =
      filtrosOverrides?.estado !== undefined ? filtrosOverrides.estado : filtroECEstado
    const pDesde = filtrosOverrides?.desde !== undefined ? filtrosOverrides.desde : filtroECDesde
    const pHasta = filtrosOverrides?.hasta !== undefined ? filtrosOverrides.hasta : filtroECHasta

    const qParams = new URLSearchParams()
    if (pPeriodo && pPeriodo.trim() !== '') qParams.append('periodo', pPeriodo.trim())
    if (pEstado && pEstado !== 'Todos') qParams.append('estado', pEstado)
    if (pDesde && pDesde.trim() !== '') qParams.append('desde', pDesde.trim())
    if (pHasta && pHasta.trim() !== '') qParams.append('hasta', pHasta.trim())

    const qStr = qParams.toString() ? `?${qParams.toString()}` : ''

    try {
      const res = await apiFetch(`/api/v1/expensas/estado-cuenta/${idDepartamento}${qStr}`)
      if (res.ok) {
        const json = await res.json()
        setEstadoCuentaData(json)
        setIsEstadoCuentaModalOpen(true)
        setIsLoadingEC(false)
        return
      }
      const err = await res.json().catch(() => ({}))
      showErrorToast(err.message || 'Error al obtener el estado de cuenta del servidor')
    } catch {
      showErrorToast('Error de conexión al cargar el estado de cuenta')
    } finally {
      setIsLoadingEC(false)
    }
  }

  const limpiarFiltrosEC = () => {
    setFiltroECPeriodo('')
    setFiltroECEstado('Todos')
    setFiltroECDesde('')
    setFiltroECHasta('')
    if (selectedDeptoIdParaEstadoCuenta) {
      handleVerEstadoCuenta(selectedDeptoIdParaEstadoCuenta, {
        periodo: '',
        estado: 'Todos',
        desde: '',
        hasta: ''
      })
    }
  }

  const aplicarFiltrosEC = () => {
    if (selectedDeptoIdParaEstadoCuenta) {
      handleVerEstadoCuenta(selectedDeptoIdParaEstadoCuenta)
    }
  }

  return {
    isEstadoCuentaModalOpen,
    setIsEstadoCuentaModalOpen,
    estadoCuentaData,
    selectedDeptoIdParaEstadoCuenta,
    filtroECPeriodo,
    setFiltroECPeriodo,
    filtroECEstado,
    setFiltroECEstado,
    filtroECDesde,
    setFiltroECDesde,
    filtroECHasta,
    setFiltroECHasta,
    isLoadingEC,
    handleVerEstadoCuenta,
    limpiarFiltrosEC,
    aplicarFiltrosEC,
    fetchExpensas,
    fetchMorosos
  }
}

export type ExpensasEstadoCuenta = ReturnType<typeof useExpensasEstadoCuenta>
