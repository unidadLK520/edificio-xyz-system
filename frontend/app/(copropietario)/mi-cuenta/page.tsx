// frontend\app\(copropietario)\mi-cuenta\page.tsx
'use client'

import React, { useState } from 'react'
import { CheckCircle2 } from 'lucide-react'
import CobroQrSimuladorModal from '@/components/CobroQrSimuladorModal'
import DetalleMoraModal from '@/components/DetalleMoraModal'
import { useMiCuenta } from './useMiCuenta'
import { PerspectiveSwitcher } from './PerspectiveSwitcher'
import { BusinessRuleWarning } from './BusinessRuleWarning'
import { InquilinoView } from './InquilinoView'
import { PropietarioView } from './PropietarioView'
import { PaymentModal } from './modals/PaymentModal'
import { QRModal } from './modals/QRModal'
import { ReceiptModal } from './modals/ReceiptModal'
import { ExtractoModal } from './modals/ExtractoModal'
import { RolPerspectiva, ExpensaResidenteItem } from './types'

export default function MiCuentaPage() {
  const [rolPerspectiva, setRolPerspectiva] = useState<RolPerspectiva>('INQUILINO')
  const [isExtractoModalOpen, setIsExtractoModalOpen] = useState(false)
  const [selectedExtractoPeriodo, setSelectedExtractoPeriodo] = useState('Octubre 2026')
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false)
  const [isQRModalOpen, setIsQRModalOpen] = useState(false)
  const [isQrSimuladorModalOpen, setIsQrSimuladorModalOpen] = useState(false)
  const [selectedExpensaSimulador, setSelectedExpensaSimulador] = useState<any | null>(null)
  const [selectedExpensaParaMora, setSelectedExpensaParaMora] = useState<any | null>(null)

  const [paymentForm, setPaymentForm] = useState({
    expensaId: 'EXP-2026-10-305',
    metodo: 'QR_SIMPLE',
    nroReferencia: '',
    monto: '775.00',
    fecha: new Date().toISOString().split('T')[0],
    pagadoPorNombre: 'María López',
    pagadoPorRol: 'Inquilina'
  })

  const {
    expensas,
    setExpensas,
    unidades,
    unidadActiva,
    qrInfo,
    usandoDatosReales,
    selectedReceipt,
    setSelectedReceipt,
    paymentSuccessMsg,
    setPaymentSuccessMsg,
    pendingExpensas,
    totalDeuda,
    handleRegisterPayment
  } = useMiCuenta()

  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    handleRegisterPayment(paymentForm)
    setIsPaymentModalOpen(false)
  }

  const handleVerExtracto = (periodo: string) => {
    setSelectedExtractoPeriodo(periodo)
    setIsExtractoModalOpen(true)
  }

  const handleAbrirQrSimulador = (expensa: any) => {
    setSelectedExpensaSimulador(expensa)
    setIsQrSimuladorModalOpen(true)
  }

  const handleAbrirMoraModal = (expensa: any) => {
    setSelectedExpensaParaMora(expensa)
  }

  const handlePagarExpensa = (item: ExpensaResidenteItem) => {
    setPaymentForm((prev: any) => ({
      ...prev,
      expensaId: item.id,
      monto: item.total.toFixed(2)
    }))
    setIsPaymentModalOpen(true)
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6">
      {paymentSuccessMsg && (
        <div className="p-4 bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 rounded-2xl flex items-center gap-3 shadow-md animate-in fade-in slide-in-from-top-3 duration-300">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <div className="text-xs sm:text-sm">
            <span className="font-bold">¡Pago de expensa reportado exitosamente!</span> La
            administración del edificio validará el comprobante y emitirá el recibo oficial de caja.
          </div>
        </div>
      )}

      <PerspectiveSwitcher rolPerspectiva={rolPerspectiva} onCambiarPerspectiva={setRolPerspectiva} />

      <BusinessRuleWarning />

      {rolPerspectiva === 'INQUILINO' && (
        <InquilinoView
          expensas={expensas}
          unidadActiva={unidadActiva}
          usandoDatosReales={usandoDatosReales}
          totalDeuda={totalDeuda}
          onVerExtracto={handleVerExtracto}
          onAbrirQrSimulador={handleAbrirQrSimulador}
          onAbrirPagoModal={() => setIsPaymentModalOpen(true)}
          onAbrirMoraModal={handleAbrirMoraModal}
          onVerRecibo={setSelectedReceipt}
          onPagarExpensa={handlePagarExpensa}
        />
      )}

      {rolPerspectiva === 'PROPIETARIO' && (
        <PropietarioView
          unidades={unidades}
          onVerExtracto={handleVerExtracto}
          onAbrirQrModal={() => setIsQRModalOpen(true)}
        />
      )}

      <PaymentModal
        isOpen={isPaymentModalOpen}
        expensas={expensas}
        paymentForm={paymentForm}
        onCerrar={() => setIsPaymentModalOpen(false)}
        onSubmit={handlePaymentSubmit}
        onFormChange={setPaymentForm}
      />

      <QRModal
        isOpen={isQRModalOpen}
        onCerrar={() => setIsQRModalOpen(false)}
        qrInfo={qrInfo}
        deptoNumero={unidadActiva?.numero || 'Dpto'}
      />

      <ReceiptModal
        isOpen={Boolean(selectedReceipt)}
        receipt={selectedReceipt}
        onCerrar={() => setSelectedReceipt(null)}
      />

      <ExtractoModal
        isOpen={isExtractoModalOpen}
        periodo={selectedExtractoPeriodo}
        onCerrar={() => setIsExtractoModalOpen(false)}
      />

      <CobroQrSimuladorModal
        isOpen={isQrSimuladorModalOpen}
        onClose={() => setIsQrSimuladorModalOpen(false)}
        expensa={selectedExpensaSimulador}
        onPaymentSuccess={(reciboInfo) => {
          setPaymentSuccessMsg(true)
          if (selectedExpensaSimulador) {
            setExpensas((prev) =>
              prev.map((e) =>
                e.periodo === selectedExpensaSimulador.periodo ? { ...e, estado: 'PAGADA' } : e
              )
            )
          }
          if (reciboInfo) setSelectedReceipt(reciboInfo)
        }}
      />

      <DetalleMoraModal
        isOpen={Boolean(selectedExpensaParaMora)}
        onClose={() => setSelectedExpensaParaMora(null)}
        expensa={selectedExpensaParaMora}
        onOpenQr={(exp) => {
          setSelectedExpensaParaMora(null)
          setSelectedExpensaSimulador({
            periodo: exp.periodo || 'Noviembre 2026',
            monto: exp.montoBase || exp.saldoPendiente || 775,
            montoTotal: exp.montoBase || exp.saldoPendiente || 775,
            fechaVencimiento: exp.fechaVencimiento || '2026-11-10',
            departamento: exp.departamento || { numero: '305', tipologia: 'Tipo B (80 m²)' },
            propietarioNombre: exp.propietarioNombre || 'Juan Pérez',
            inquilinoNombre: exp.inquilinoNombre || 'María López'
          })
          setIsQrSimuladorModalOpen(true)
        }}
      />
    </div>
  )
}
