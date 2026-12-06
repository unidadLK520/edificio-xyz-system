// frontend/app/(copropietario)/documentos/components/DocumentosKpis.tsx
import React from 'react'
import { Files, ScrollText, FileBarChart, FileSignature } from 'lucide-react'

interface DocumentosKpisProps {
  kpis: {
    total: number
    actasYReglamentos: number
    financieros: number
    contratos: number
  }
}

export const DocumentosKpis: React.FC<DocumentosKpisProps> = ({ kpis }) => {
  const cards = [
    {
      label: 'Total Archivos',
      value: kpis.total,
      icon: Files,
      color: 'text-blue-700 dark:text-blue-400',
      bg: 'bg-blue-500/10',
    },
    {
      label: 'Actas y Regl.',
      value: kpis.actasYReglamentos,
      icon: ScrollText,
      color: 'text-emerald-700 dark:text-emerald-400',
      bg: 'bg-emerald-500/10',
    },
    {
      label: 'Financieros',
      value: kpis.financieros,
      icon: FileBarChart,
      color: 'text-purple-700 dark:text-purple-400',
      bg: 'bg-purple-500/10',
    },
    {
      label: 'Contratos',
      value: kpis.contratos,
      icon: FileSignature,
      color: 'text-amber-700 dark:text-amber-400',
      bg: 'bg-amber-500/10',
    },
  ]

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-4">
      {cards.map((c) => {
        const Icon = c.icon
        return (
          <div
            key={c.label}
            className="p-3 sm:p-4 rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 shadow-xs flex items-center justify-between gap-2"
          >
            <div className="min-w-0">
              <div className="text-[10px] sm:text-xs font-bold text-[#7d776f] dark:text-slate-400 uppercase truncate">
                {c.label}
              </div>
              <div className="text-lg sm:text-2xl font-black text-[#262422] dark:text-white mt-0.5">
                {c.value}
              </div>
            </div>
            <div className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl ${c.bg} flex items-center justify-center shrink-0`}>
              <Icon className={`w-4 h-4 ${c.color}`} />
            </div>
          </div>
        )
      })}
    </div>
  )
}
