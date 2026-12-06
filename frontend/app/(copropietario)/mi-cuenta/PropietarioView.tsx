// frontend/app/(copropietario)/mi-cuenta/PropietarioView.tsx
import { UnidadPropietarioItem } from './types'
import { PropietarioHeader } from './PropietarioHeader'
import { PropietarioSummary } from './PropietarioSummary'
import { UnidadesList } from './UnidadesList'

interface PropietarioViewProps {
  unidades: UnidadPropietarioItem[]
  onVerExtracto: (periodo: string) => void
  onAbrirQrModal: () => void
}

export function PropietarioView({ unidades, onVerExtracto, onAbrirQrModal }: PropietarioViewProps) {
  return (
    <>
      <PropietarioHeader
        unidades={unidades}
        onVerExtracto={onVerExtracto}
        onAbrirQrModal={onAbrirQrModal}
      />

      <PropietarioSummary unidades={unidades} />

      <UnidadesList unidades={unidades} />
    </>
  )
}
