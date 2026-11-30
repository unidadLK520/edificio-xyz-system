// frontend\app\(copropietario)\mi-cuenta\BusinessRuleWarning.tsx
import { Info } from 'lucide-react'

export function BusinessRuleWarning() {
  return (
    <div className="p-4 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 rounded-2xl flex items-start gap-3">
      <Info className="w-5 h-5 text-blue-700 dark:text-blue-400 shrink-0 mt-0.5" />
      <div className="text-xs text-blue-900 dark:text-blue-200 leading-relaxed">
        <span className="font-bold">Reglamento Administrativo Edificio XYZ:</span> La
        Administración gestiona y recauda <span className="underline font-bold">únicamente las expensas mensuales</span> destinadas
        al funcionamiento de áreas comunes (seguridad, limpieza, mantenimiento, luz y agua común). El <span className="font-bold">alquiler (Bs 3,000)</span> es un acuerdo privado entre Propietario e Inquilino que la administración NO cobra. Servicios de medidor individual (ELFEC / gas / agua de consumo propio) se pagan directamente a las empresas prestadoras.
      </div>
    </div>
  )
}
