// frontend/components/expensas/hooks/useExpensasSeleccion.ts
// Estados de selección de modales y valores derivados del extracto
'use client'

import { useMemo, useState } from 'react'
import { ExpensaItem } from '../types'

interface Args {
  expensas: ExpensaItem[]
  periodosDisponibles: string[]
  filtroPeriodo: string
}

export function useExpensasSeleccion({ expensas, periodosDisponibles, filtroPeriodo }: Args) {
  const [selectedReceipt, setSelectedReceipt] = useState<ExpensaItem | null>(null)
  const [selectedExtracto, setSelectedExtracto] = useState<ExpensaItem | null>(null)
  const [isExtractoGeneralOpen, setIsExtractoGeneralOpen] = useState(false)
  const [isAnticipoModalOpen, setIsAnticipoModalOpen] = useState(false)
  const [isQrSimuladorOpen, setIsQrSimuladorOpen] = useState(false)
  const [expensaParaQr, setExpensaParaQr] = useState<any | null>(null)
  const [selectedExpensaParaMora, setSelectedExpensaParaMora] = useState<ExpensaItem | null>(null)
  const [isEditarExpensaModalOpen, setIsEditarExpensaModalOpen] = useState(false)
  const [expensaParaEditar, setExpensaParaEditar] = useState<any>(null)

  const periodoExtracto = useMemo(() => {
    if (selectedExtracto?.periodo) {
      return selectedExtracto.periodo.slice(0, 7)
    }
    if (filtroPeriodo && filtroPeriodo !== 'Todos') {
      return filtroPeriodo
    }
    return periodosDisponibles[0] || ''
  }, [selectedExtracto, filtroPeriodo, periodosDisponibles])

  const gastosTotalesEdificioPeriodo = useMemo(() => {
    if (!periodoExtracto) return 0
    return expensas
      .filter((e) => e.periodo && e.periodo.startsWith(periodoExtracto))
      .reduce((acc, curr) => acc + (Number(curr.monto) || 0), 0)
  }, [expensas, periodoExtracto])

  const abrirMoraDetalle = (item: ExpensaItem) => setSelectedExpensaParaMora(item)
  const abrirQr = (item: ExpensaItem) => {
    setExpensaParaQr(item)
    setIsQrSimuladorOpen(true)
  }
  const abrirEditar = (item: ExpensaItem) => {
    setExpensaParaEditar(item)
    setIsEditarExpensaModalOpen(true)
  }
  const abrirExtracto = (item: ExpensaItem) => setSelectedExtracto(item)
  const abrirExtractoGeneral = () => setIsExtractoGeneralOpen(true)
  const cerrarExtracto = () => {
    setSelectedExtracto(null)
    setIsExtractoGeneralOpen(false)
  }

  return {
    selectedReceipt,
    setSelectedReceipt,
    selectedExtracto,
    isExtractoGeneralOpen,
    isAnticipoModalOpen,
    setIsAnticipoModalOpen,
    isQrSimuladorOpen,
    setIsQrSimuladorOpen,
    expensaParaQr,
    setExpensaParaQr,
    selectedExpensaParaMora,
    setSelectedExpensaParaMora,
    isEditarExpensaModalOpen,
    setIsEditarExpensaModalOpen,
    expensaParaEditar,
    periodoExtracto,
    gastosTotalesEdificioPeriodo,
    abrirMoraDetalle,
    abrirQr,
    abrirEditar,
    abrirExtracto,
    abrirExtractoGeneral,
    cerrarExtracto
  }
}

export type ExpensasSeleccion = ReturnType<typeof useExpensasSeleccion>
