// frontend/components/expensas/hooks/useExpensasEmision.ts
// Emisión masiva, emisión individual y cargos extra
'use client'

import { useState } from 'react'
import { apiFetch } from '@/lib/api'
import { useFechaSistema } from '@/context/FechaSistemaContext'
import { ExpensaItem, ExpensasTab, ResultadoEmision } from '../types'

interface Args {
  showToast: (msg: string) => void
  showErrorToast: (msg: string) => void
  fetchExpensas: (overrideEstado?: string) => Promise<void>
  fetchMorosos: () => Promise<void>
  setFiltroEstado: (v: string) => void
  setFiltroPeriodo: (v: string) => void
  setSearchTerm: (v: string) => void
  setActiveTab: (v: ExpensasTab) => void
}

export function useExpensasEmision({
  showToast,
  showErrorToast,
  fetchExpensas,
  fetchMorosos,
  setFiltroEstado,
  setFiltroPeriodo,
  setSearchTerm,
  setActiveTab
}: Args) {
  const { fechaSistema } = useFechaSistema()

  const [isEmitirModalOpen, setIsEmitirModalOpen] = useState(false)
  const [isEmitirIndividualModalOpen, setIsEmitirIndividualModalOpen] = useState(false)
  const [isExtraModalOpen, setIsExtraModalOpen] = useState(false)
  const [expensaParaExtra, setExpensaParaExtra] = useState<any | null>(null)

  const [nuevoPeriodo, setNuevoPeriodo] = useState(`${fechaSistema.slice(0, 7)}-01`)
  const [nuevaFechaVencimiento, setNuevaFechaVencimiento] = useState('')
  const [isSubmittingEmision, setIsSubmittingEmision] = useState(false)
  const [emisionError, setEmisionError] = useState<string | null>(null)
  const [resultadoEmision, setResultadoEmision] = useState<ResultadoEmision | null>(null)

  const abrirEmisionModal = () => {
    setResultadoEmision(null)
    setIsEmitirModalOpen(true)
  }

  const cerrarEmisionModal = () => {
    setIsEmitirModalOpen(false)
    setResultadoEmision(null)
    setEmisionError(null)
  }

  const abrirEmitirIndividual = () => {
    setIsEmitirModalOpen(false)
    setIsEmitirIndividualModalOpen(true)
  }

  const abrirExtra = (item: ExpensaItem) => {
    setExpensaParaExtra(item)
    setIsExtraModalOpen(true)
  }

  // Emisión Masiva de Expensas
  const handleEmisionMasiva = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!nuevoPeriodo) {
      showErrorToast('Debe seleccionar un período válido para la emisión.')
      return
    }

    setIsSubmittingEmision(true)
    setResultadoEmision(null)
    setEmisionError(null)

    try {
      const res = await apiFetch('/api/v1/expensas/generar-masivo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          periodo: nuevoPeriodo,
          fechaVencimiento: nuevaFechaVencimiento
        })
      })

      const json = await res.json().catch(() => ({}))

      if (res.ok) {
        setResultadoEmision({
          generadasCount: json.generadasCount ?? 0,
          excepcionesCount: json.excepcionesCount ?? (json.excepciones?.length || 0),
          advertenciasCount: json.advertenciasCount ?? (json.advertencias?.length || 0),
          excepciones: json.excepciones || [],
          advertencias: json.advertencias || [],
          message: json.message
        })
        setFiltroEstado('Todos')
        setSearchTerm('')
        setActiveTab('todas')
        if (nuevoPeriodo) {
          setFiltroPeriodo(nuevoPeriodo.slice(0, 7))
        }
        await fetchExpensas('Todos')
        await fetchMorosos()
        showToast(json.message || '¡Lote de expensas emitido exitosamente!')
      } else {
        const errorMsg = json.message || json.error || 'Error en la emisión masiva de expensas'
        setEmisionError(errorMsg)
        showErrorToast(errorMsg)
      }
    } catch (err: any) {
      const errorMsg = err?.message || 'Error de conexión al emitir expensas'
      setEmisionError(errorMsg)
      showErrorToast(errorMsg)
    } finally {
      setIsSubmittingEmision(false)
    }
  }

  const handleGuardarExtra = async (idExpensa?: number, concepto?: string, montoExtra?: number) => {
    await fetchExpensas()
    showToast('¡Cargo extra registrado exitosamente!')
  }

  return {
    isEmitirModalOpen,
    setIsEmitirModalOpen,
    isEmitirIndividualModalOpen,
    setIsEmitirIndividualModalOpen,
    isExtraModalOpen,
    setIsExtraModalOpen,
    expensaParaExtra,
    setExpensaParaExtra,
    nuevoPeriodo,
    setNuevoPeriodo,
    nuevaFechaVencimiento,
    setNuevaFechaVencimiento,
    isSubmittingEmision,
    emisionError,
    setEmisionError,
    resultadoEmision,
    setResultadoEmision,
    abrirEmisionModal,
    cerrarEmisionModal,
    abrirEmitirIndividual,
    abrirExtra,
    handleEmisionMasiva,
    handleGuardarExtra
  }
}

export type ExpensasEmision = ReturnType<typeof useExpensasEmision>
