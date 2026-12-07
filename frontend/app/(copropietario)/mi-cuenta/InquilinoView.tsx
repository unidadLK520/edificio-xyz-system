// frontend/app/(copropietario)/mi-cuenta/InquilinoView.tsx
import { ExpensaResidenteItem, UnidadPropietarioItem } from './types'
import { InquilinoHeader } from './InquilinoHeader'
import { InquilinoKPIs } from './InquilinoKPIs'
import { ExpensasTable } from './ExpensasTable'

interface InquilinoViewProps {
  expensas: ExpensaResidenteItem[]
  unidadActiva?: UnidadPropietarioItem | null
  usandoDatosReales?: boolean
  totalDeuda: number
  onVerExtracto: (periodo: string) => void
  onAbrirQrSimulador: (expensa: any) => void
  onAbrirPagoModal: () => void
  onAbrirMoraModal: (expensa: any) => void
  onVerRecibo: (expensa: ExpensaResidenteItem) => void
  onPagarExpensa: (expensa: ExpensaResidenteItem) => void
}

export function InquilinoView({
  expensas,
  unidadActiva,
  usandoDatosReales,
  totalDeuda,
  onVerExtracto,
  onAbrirQrSimulador,
  onAbrirPagoModal,
  onAbrirMoraModal,
  onVerRecibo,
  onPagarExpensa,
}: InquilinoViewProps) {
  return (
    <>
      <InquilinoHeader
        onVerExtracto={onVerExtracto}
        onAbrirQrSimulador={onAbrirQrSimulador}
        onAbrirPagoModal={onAbrirPagoModal}
        expensas={expensas}
        unidadActiva={unidadActiva}
        usandoDatosReales={usandoDatosReales}
      />

      <InquilinoKPIs totalDeuda={totalDeuda} expensas={expensas} />

      <ExpensasTable
        expensas={expensas}
        deptoNumero={unidadActiva?.numero || expensas[0]?.deptoNumero}
        onVerExtracto={onVerExtracto}
        onAbrirMoraModal={onAbrirMoraModal}
        onVerRecibo={onVerRecibo}
        onPagarExpensa={onPagarExpensa}
      />
    </>
  )
}
