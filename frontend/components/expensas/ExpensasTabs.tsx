// frontend/components/expensas/ExpensasTabs.tsx
// Barra de pestañas del módulo de Expensas
'use client'

import React from 'react'
import { Receipt, Calculator, UserX, Sparkles } from 'lucide-react'
import { ExpensasTab } from './types'

interface ExpensasTabsProps {
  activeTab: ExpensasTab
  setActiveTab: (tab: ExpensasTab) => void
  totalExpensas: number
  totalMorosos: number
}

export default function ExpensasTabs({
  activeTab,
  setActiveTab,
  totalExpensas,
  totalMorosos
}: ExpensasTabsProps) {
  return (
    <div className="flex border-b border-[#cec8bc] dark:border-slate-800 gap-2 overflow-x-auto pb-1 scrollbar-thin">
      <button
        onClick={() => setActiveTab('todas')}
        className={`flex items-center gap-2 px-4 py-2.5 font-bold text-xs border-b-2 transition-all cursor-pointer shrink-0 whitespace-nowrap ${
          activeTab === 'todas'
            ? 'border-emerald-600 text-emerald-800 dark:border-emerald-400 dark:text-emerald-400'
            : 'border-transparent text-[#7d776f] dark:text-slate-400'
        }`}
      >
        <Receipt className="w-4 h-4" />
        Expensas Emitidas ({totalExpensas})
      </button>
      <button
        onClick={() => setActiveTab('cuotas')}
        className={`flex items-center gap-2 px-4 py-2.5 font-bold text-xs border-b-2 transition-all cursor-pointer shrink-0 whitespace-nowrap ${
          activeTab === 'cuotas'
            ? 'border-blue-600 text-blue-800 dark:border-blue-400 dark:text-blue-400'
            : 'border-transparent text-[#7d776f] dark:text-slate-400'
        }`}
      >
        <Calculator className="w-4 h-4" />
        Tarifario: ¿Cuánto se cobra a cada uno?
      </button>
      <button
        onClick={() => setActiveTab('morosos')}
        className={`flex items-center gap-2 px-4 py-2.5 font-bold text-xs border-b-2 transition-all cursor-pointer shrink-0 whitespace-nowrap ${
          activeTab === 'morosos'
            ? 'border-red-600 text-red-800 dark:border-red-400 dark:text-red-400'
            : 'border-transparent text-[#7d776f] dark:text-slate-400'
        }`}
      >
        <UserX className="w-4 h-4" />
        Listado de Morosos ({totalMorosos})
      </button>
      <button
        onClick={() => setActiveTab('simulador')}
        className={`flex items-center gap-2 px-4 py-2.5 font-bold text-xs border-b-2 transition-all cursor-pointer shrink-0 whitespace-nowrap ${
          activeTab === 'simulador'
            ? 'border-indigo-600 text-indigo-800 dark:border-indigo-400 dark:text-indigo-400'
            : 'border-transparent text-[#7d776f] dark:text-slate-400'
        }`}
      >
        <Sparkles className="w-4 h-4 text-amber-500" />
        Simulador de Cobro &amp; Mora
      </button>
    </div>
  )
}
