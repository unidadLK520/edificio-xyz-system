// frontend\app\(copropietario)\mi-cuenta\useMiCuenta.ts
import { useState } from 'react'
import { ExpensaResidenteItem } from './types'
import { EXPENSAS_305_SEED } from './constants'

export function useMiCuenta() {
  const [expensas, setExpensas] = useState<ExpensaResidenteItem[]>(EXPENSAS_305_SEED)
  const [selectedReceipt, setSelectedReceipt] = useState<ExpensaResidenteItem | null>(null)
  const [paymentSuccessMsg, setPaymentSuccessMsg] = useState(false)

  const pendingExpensas = expensas.filter((e) => e.estado === 'PENDIENTE' || e.estado === 'EN_MORA')
  const totalDeuda = pendingExpensas.reduce((acc, curr) => acc + curr.total, 0)

  const handleRegisterPayment = (paymentForm: any) => {
    setExpensas((prev) =>
      prev.map((item) =>
        item.id === paymentForm.expensaId
          ? {
              ...item,
              estado: 'EN_REVISION',
              metodoPago:
                paymentForm.metodo === 'QR_SIMPLE'
                  ? 'QR Simple Interbancario'
                  : 'Transferencia Bancaria (BMSC)',
              nroComprobante: `PEND-${paymentForm.nroReferencia || '77891'}`,
              fechaPago: paymentForm.fecha,
              pagadoPor: `${paymentForm.pagadoPorNombre} (${paymentForm.pagadoPorRol})`
            }
          : item
      )
    )
    setPaymentSuccessMsg(true)
    setTimeout(() => setPaymentSuccessMsg(false), 4500)
  }

  return {
    expensas,
    setExpensas,
    selectedReceipt,
    setSelectedReceipt,
    paymentSuccessMsg,
    setPaymentSuccessMsg,
    pendingExpensas,
    totalDeuda,
    handleRegisterPayment
  }
}
