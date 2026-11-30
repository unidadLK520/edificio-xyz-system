// frontend/components/expensas/hooks/useExpensasPagos.ts
// Registro de cobro/pago de expensas
'use client'

import { useState } from 'react'
import { apiFetch } from '@/lib/api'
import { ExpensaItem, PersonaOpcion } from '../types'

interface Args {
  showToast: (msg: string) => void
  showErrorToast: (msg: string) => void
  setModalError: (msg: string | null) => void
  fetchExpensas: (overrideEstado?: string) => Promise<void>
  personasList: PersonaOpcion[]
  setSelectedReceipt: (item: ExpensaItem | null) => void
}

export function useExpensasPagos({
  showToast,
  showErrorToast,
  setModalError,
  fetchExpensas,
  personasList,
  setSelectedReceipt
}: Args) {
  const [isPagarModalOpen, setIsPagarModalOpen] = useState(false)
  const [expensaAPagar, setExpensaAPagar] = useState<ExpensaItem | null>(null)

  // Formulario Pago
  const [montoPagoInput, setMontoPagoInput] = useState<number>(0)
  const [metodoPagoInput, setMetodoPagoInput] = useState<string>('Transferencia')
  const [idPersonaPagadorInput, setIdPersonaPagadorInput] = useState<number | ''>('')
  const [esAnticipadoInput, setEsAnticipadoInput] = useState<boolean>(false)
  const [comprobanteUrlInput, setComprobanteUrlInput] = useState<string>('')
  const [isSubmittingPago, setIsSubmittingPago] = useState<boolean>(false)

  const abrirModalPago = (item: ExpensaItem) => {
    setExpensaAPagar(item)
    setMontoPagoInput(item.saldoPendiente)
    const propId = item.departamento?.propietario?.idPersona
    if (propId) {
      setIdPersonaPagadorInput(propId)
    } else if (personasList.length > 0) {
      setIdPersonaPagadorInput(personasList[0].idPersona)
    } else {
      setIdPersonaPagadorInput('')
    }
    setMetodoPagoInput('Transferencia')
    setComprobanteUrlInput('')
    setEsAnticipadoInput(false)
    setModalError(null)
    setIsPagarModalOpen(true)
  }

  // Registrar Pago
  const handleRegistrarPagoSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!expensaAPagar) return

    if (!idPersonaPagadorInput) {
      showErrorToast('Debe seleccionar la persona pagadora.')
      return
    }

    if (montoPagoInput <= 0) {
      showErrorToast('El monto pagado debe ser mayor a cero.')
      return
    }

    setIsSubmittingPago(true)
    setModalError(null)

    try {
      const res = await apiFetch(`/api/v1/expensas/${expensaAPagar.idExpensa}/pagos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          idPersonaPagador: Number(idPersonaPagadorInput),
          montoPagado: Number(montoPagoInput),
          metodoPago: metodoPagoInput,
          esAnticipado: false, // anticipos ya no se usan
          comprobanteUrl: comprobanteUrlInput.trim() || undefined
        })
      })

      const data = await res.json().catch(() => ({}))

      if (!res.ok) {
        const errorMsg = data.message || data.error || 'Error al registrar el pago'
        setModalError(errorMsg)
        showErrorToast(errorMsg)
        return
      }

      await fetchExpensas()
      setIsPagarModalOpen(false)
      const baseExpensa = expensaAPagar
      const pago = data.pago
      const exp = data.expensa
      const pagadorPersona = personasList.find((p) => p.idPersona === Number(idPersonaPagadorInput))
      const pagadorNombre = pagadorPersona
        ? `${pagadorPersona.nombres} ${pagadorPersona.apellidos}`.trim()
        : undefined
      setExpensaAPagar(null)
      showToast(data.message || 'Pago registrado exitosamente')

      if (baseExpensa && (pago || exp)) {
        const montoVal = Number(exp?.monto ?? baseExpensa.monto ?? pago?.montoPagado ?? 0)
        const recibo: ExpensaItem = {
          ...baseExpensa,
          idExpensa: exp?.idExpensa ?? baseExpensa.idExpensa,
          idDepartamento: exp?.idDepartamento ?? baseExpensa.idDepartamento,
          periodo: baseExpensa.periodo || exp?.periodo,
          monto: montoVal,
          montoBase: exp?.montoBase ?? baseExpensa.montoBase,
          montoAgua: exp?.montoAgua ?? baseExpensa.montoAgua,
          montoExtra: baseExpensa.montoExtra,
          extraConcepto: baseExpensa.extraConcepto,
          saldoPendiente: exp?.saldoPendiente !== undefined ? Number(exp.saldoPendiente) : 0,
          tasaInteresMora: Number(baseExpensa.tasaInteresMora ?? 0),
          fechaVencimiento: baseExpensa.fechaVencimiento || exp?.fechaVencimiento,
          estado: exp?.estado || 'Pagado',
          departamento: baseExpensa.departamento,
          propietarioNombre: baseExpensa.propietarioNombre,
          inquilinoNombre: baseExpensa.inquilinoNombre,
          pagadoPor:
            pagadorNombre ||
            baseExpensa.pagadoPor ||
            baseExpensa.inquilinoNombre ||
            baseExpensa.propietarioNombre,
          montoPagado: pago ? Number(pago.montoPagado) : Number(montoPagoInput),
          interesPagado: pago ? Number(pago.interesPagado || 0) : 0,
          metodoPago: pago?.metodoPago || metodoPagoInput,
          referenciaQr: pago?.referenciaQr || null,
          fechaPago: pago?.fechaPago || new Date().toISOString(),
          pago: pago || undefined,
          pagos: pago ? [pago, ...(baseExpensa.pagos || [])] : baseExpensa.pagos || []
        }
        setSelectedReceipt(recibo)
      }
    } catch (err: any) {
      const errMsg = err?.message || 'Error de conexión al registrar el pago'
      setModalError(errMsg)
      showErrorToast(errMsg)
    } finally {
      setIsSubmittingPago(false)
    }
  }

  return {
    isPagarModalOpen,
    setIsPagarModalOpen,
    expensaAPagar,
    setExpensaAPagar,
    montoPagoInput,
    setMontoPagoInput,
    metodoPagoInput,
    setMetodoPagoInput,
    idPersonaPagadorInput,
    setIdPersonaPagadorInput,
    esAnticipadoInput,
    setEsAnticipadoInput,
    comprobanteUrlInput,
    setComprobanteUrlInput,
    isSubmittingPago,
    abrirModalPago,
    handleRegistrarPagoSubmit
  }
}

export type ExpensasPagos = ReturnType<typeof useExpensasPagos>
