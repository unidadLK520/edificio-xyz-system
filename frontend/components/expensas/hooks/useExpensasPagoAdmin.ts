// frontend/components/expensas/hooks/useExpensasPagoAdmin.ts
// Anulación y corrección de pagos (desde el Estado de Cuenta)
'use client'

import { useState } from 'react'
import { apiFetch } from '@/lib/api'

interface Args {
  showToast: (msg: string) => void
  fetchExpensas: (overrideEstado?: string) => Promise<void>
  fetchMorosos: () => Promise<void>
  handleVerEstadoCuenta: (idDepartamento: number) => Promise<void>
  selectedDeptoIdParaEstadoCuenta: number | null
  estadoCuentaData: any
}

export function useExpensasPagoAdmin({
  showToast,
  fetchExpensas,
  fetchMorosos,
  handleVerEstadoCuenta,
  selectedDeptoIdParaEstadoCuenta,
  estadoCuentaData
}: Args) {
  const [pagoAAnular, setPagoAAnular] = useState<any | null>(null)
  const [motivoAnulacionInput, setMotivoAnulacionInput] = useState<string>('')
  const [isSubmittingAnulacion, setIsSubmittingAnulacion] = useState<boolean>(false)
  const [anulacionError, setAnulacionError] = useState<string | null>(null)

  const [pagoACorregir, setPagoACorregir] = useState<any | null>(null)
  const [corregirMontoInput, setCorregirMontoInput] = useState<number>(0)
  const [corregirMetodoInput, setCorregirMetodoInput] = useState<string>('Transferencia')
  const [corregirIdPersonaInput, setCorregirIdPersonaInput] = useState<number | ''>('')
  const [corregirMotivoInput, setCorregirMotivoInput] = useState<string>('')
  const [isSubmittingCorregir, setIsSubmittingCorregir] = useState<boolean>(false)
  const [corregirError, setCorregirError] = useState<string | null>(null)

  const abrirAnularPago = (mov: any) => {
    const idPago = mov.idReferencia || Number(String(mov.id).replace('PAG-', ''))
    setPagoAAnular({ ...mov, idPago })
    setMotivoAnulacionInput('')
    setAnulacionError(null)
  }

  const abrirCorregirPago = (mov: any) => {
    const idPago = mov.idReferencia || Number(String(mov.id).replace('PAG-', ''))
    const pagoOriginal = estadoCuentaData?.pagos?.find((p: any) => p.idPago === idPago)
    setPagoACorregir({
      ...mov,
      idPago,
      montoPagado: pagoOriginal?.montoPagado || mov.monto,
      metodoPago: pagoOriginal?.metodoPago || mov.metodo || 'Transferencia',
      idPersonaPagador:
        pagoOriginal?.idPersonaPagador ||
        estadoCuentaData?.departamento?.propietario?.idPersona ||
        ''
    })
    setCorregirMontoInput(Number(pagoOriginal?.montoPagado || mov.monto))
    setCorregirMetodoInput(pagoOriginal?.metodoPago || mov.metodo || 'Transferencia')
    setCorregirIdPersonaInput(
      pagoOriginal?.idPersonaPagador ||
        estadoCuentaData?.departamento?.propietario?.idPersona ||
        ''
    )
    setCorregirMotivoInput('')
    setCorregirError(null)
  }

  // Anular Pago de Expensa (DELETE /api/v1/expensas/pagos/:idPago)
  const handleAnularPagoSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!pagoAAnular) return

    const motivo = motivoAnulacionInput.trim()
    if (motivo.length < 5) {
      setAnulacionError('El motivo de anulación debe tener al menos 5 caracteres.')
      return
    }

    const idPago =
      pagoAAnular.idPago ||
      pagoAAnular.idReferencia ||
      Number(String(pagoAAnular.id).replace('PAG-', ''))

    if (!idPago || isNaN(idPago) || idPago <= 0) {
      setAnulacionError('No se pudo identificar el ID del pago a anular.')
      return
    }

    setIsSubmittingAnulacion(true)
    setAnulacionError(null)

    try {
      const res = await apiFetch(`/api/v1/expensas/pagos/${idPago}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ motivo })
      })

      const data = await res.json().catch(() => ({}))

      if (!res.ok) {
        const errorMsg = data.message || data.error || 'Error al anular el pago'
        setAnulacionError(errorMsg)
        return
      }

      showToast(data.message || 'Pago anulado exitosamente')
      setPagoAAnular(null)
      setMotivoAnulacionInput('')
      setAnulacionError(null)

      // Recargar estado de cuenta, listado general de expensas y totales
      if (selectedDeptoIdParaEstadoCuenta) {
        await handleVerEstadoCuenta(selectedDeptoIdParaEstadoCuenta)
      }
      await Promise.all([fetchExpensas(), fetchMorosos()])
    } catch (err: any) {
      setAnulacionError(err?.message || 'Error de conexión al anular el pago')
    } finally {
      setIsSubmittingAnulacion(false)
    }
  }

  // Corregir Pago de Expensa (PATCH /api/v1/expensas/pagos/:idPago/corregir)
  const handleCorregirPagoSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!pagoACorregir) return

    if (!corregirMotivoInput.trim()) {
      setCorregirError('El motivo de corrección es obligatorio.')
      return
    }

    if (!corregirIdPersonaInput) {
      setCorregirError('Debe seleccionar la persona pagadora.')
      return
    }

    if (Number(corregirMontoInput) <= 0) {
      setCorregirError('El monto pagado debe ser mayor a cero.')
      return
    }

    setIsSubmittingCorregir(true)
    setCorregirError(null)

    try {
      const idPago =
        pagoACorregir.idReferencia ||
        pagoACorregir.idPago ||
        Number(String(pagoACorregir.id).replace('PAG-', ''))
      const res = await apiFetch(`/api/v1/expensas/pagos/${idPago}/corregir`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          idPersonaPagador: Number(corregirIdPersonaInput),
          montoPagado: Number(corregirMontoInput),
          metodoPago: corregirMetodoInput,
          motivo: corregirMotivoInput.trim(),
          esAnticipado: false
        })
      })

      const data = await res.json().catch(() => ({}))

      if (!res.ok) {
        let errorMsg = data.message || data.error || 'Error al corregir el pago'
        if (data.details) {
          const detailStr = Object.entries(data.details)
            .map(([k, v]: [string, any]) => `${k}: ${Array.isArray(v) ? v.join(', ') : v}`)
            .join(' | ')
          errorMsg = `${errorMsg} (${detailStr})`
        }
        setCorregirError(errorMsg)
        return
      }

      showToast(data.message || 'Pago corregido exitosamente')
      setPagoACorregir(null)
      setCorregirMotivoInput('')

      // Recargar estado de cuenta y listado general
      if (selectedDeptoIdParaEstadoCuenta) {
        await handleVerEstadoCuenta(selectedDeptoIdParaEstadoCuenta)
      }
      await fetchExpensas()
    } catch (err: any) {
      setCorregirError(err?.message || 'Error de conexión al corregir el pago')
    } finally {
      setIsSubmittingCorregir(false)
    }
  }

  return {
    pagoAAnular,
    setPagoAAnular,
    motivoAnulacionInput,
    setMotivoAnulacionInput,
    isSubmittingAnulacion,
    anulacionError,
    setAnulacionError,
    pagoACorregir,
    setPagoACorregir,
    corregirMontoInput,
    setCorregirMontoInput,
    corregirMetodoInput,
    setCorregirMetodoInput,
    corregirIdPersonaInput,
    setCorregirIdPersonaInput,
    corregirMotivoInput,
    setCorregirMotivoInput,
    isSubmittingCorregir,
    corregirError,
    setCorregirError,
    abrirAnularPago,
    abrirCorregirPago,
    handleAnularPagoSubmit,
    handleCorregirPagoSubmit
  }
}

export type ExpensasPagoAdmin = ReturnType<typeof useExpensasPagoAdmin>
