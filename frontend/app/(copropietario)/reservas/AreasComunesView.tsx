// frontend\app\(copropietario)\reservas\AreasComunesView.tsx
import { COMMON_AREAS } from './constants'
import { AreaCard } from './AreaCard'
import { CommonArea } from './types'

interface AreasComunesViewProps {
  onReservarArea: (area: CommonArea) => void
}

export function AreasComunesView({ onReservarArea }: AreasComunesViewProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
      {COMMON_AREAS.map((area) => (
        <AreaCard key={area.id} area={area} onReservarArea={onReservarArea} />
      ))}
    </div>
  )
}
