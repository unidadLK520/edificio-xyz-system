// frontend/app/(admin)/expensas/components/ExpensasHeader.tsx
'use client'

import React from 'react'
import {
  Receipt,
  FileText,
  Calculator,
  Wallet,
  PlusCircle,
  Plus,
  CheckCircle2,
  AlertCircle,
  UserX,
  Sparkles
} from 'lucide-react'

interface ExpensasHeaderProps {
  successToast: string | null
  errorToast: string | null
  apiError: string | null
  onRetry: () => void
  totalExpensasCount: number
  morososCount: number
  politicaMora: {
    tipoPenalidad: 'fijo' | 'porcentaje'
    montoFijo: number
    porcentaje: number
  }
  onOpenExtractoGeneral: () => void
  onOpenConfigMora: () => void
  onOpenAnticipo: () => void
  onOpenEmitirIndividual: () => void
  onOpenEmitirMasivo: () => void
  activeTab: 'todas' | 'cuotas' | 'morosos' | 'simulador'
  setActiveTab: (tab: 'todas' | 'cuotas' | 'morosos' | 'simulador') => void
}

export const ExpensasHeader: React.FC<ExpensasHeaderProps> = React.memo(({
  successToast,
  errorToast,
  apiError,
  onRetry,
  totalExpensasCount,
  morososCount,
  politicaMora,
  onOpenExtractoGeneral,
  onOpenConfigMora,
  onOpenAnticipo,
  onOpenEmitirIndividual,
  onOpenEmitirMasivo,
  activeTab,
  setActiveTab,
}) => {
  return (
    <>
      {successToast && (
        <div className="p-4 bg-emerald-100 dark:bg-emerald-950/70 border border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 rounded-2xl flex items-center gap-3 shadow-md animate-in fade-in slide-in-from-top-3 duration-300">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span className="text-xs sm:text-sm font-bold">{successToast}</span>
        </div>
      )}

      {errorToast && (
        <div className="p-4 bg-rose-100 dark:bg-rose-950/70 border border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200 rounded-2xl flex items-center gap-3 shadow-md animate-in fade-in slide-in-from-top-3 duration-300">
          <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
          <span className="text-xs sm:text-sm font-bold">{errorToast}</span>
        </div>
      )}

      {apiError && (
        <div className="p-4 bg-red-100 dark:bg-red-950/70 border border-red-300 dark:border-red-800 text-red-900 dark:text-red-200 rounded-2xl flex items-center justify-between gap-3 shadow-md">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0" />
            <span className="text-xs sm:text-sm font-bold">{apiError}</span>
          </div>
          <button
            onClick={onRetry}
            className="px-3 py-1.5 bg-red-700 hover:bg-red-800 text-white text-xs font-bold rounded-xl transition-all cursor-pointer"
          >
            Reintentar
          </button>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#cec8bc] dark:border-slate-800">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-800 dark:text-emerald-400 text-xs font-semibold mb-2">
            <Receipt className="w-3.5 h-3.5" />
            Control de Expensas Comunes del Edificio
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#262422] dark:text-white">
            Expensas, Recaudación y Mora
          </h1>
          <p className="text-xs sm:text-sm text-[#66615b] dark:text-slate-400 mt-1">
            Gestión exclusiva de expensas comunes (mantenimiento, seguridad, limpieza). El alquiler
            es un trato privado que no administra el edificio.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={onOpenExtractoGeneral}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 bg-[#dfd9ce] hover:bg-[#d5cfc2] dark:bg-slate-800 dark:hover:bg-slate-700 text-[#262422] dark:text-white border border-[#cec8bc] dark:border-slate-700 text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer"
            title="Ver extracto general de gastos comunes"
          >
            <FileText className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
            Extracto de Gastos Comunes
          </button>

          <button
            onClick={onOpenConfigMora}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-bold rounded-xl shadow-md transition-all cursor-pointer"
            title="Simulador y Configuración de Mora (en Bs. y %)"
          >
            <Calculator className="w-4 h-4" />
            <span>
              Configuración & Mora:{' '}
              {politicaMora.tipoPenalidad === 'fijo'
                ? `Bs. ${politicaMora.montoFijo} (Fijo)`
                : `${politicaMora.porcentaje}%`}
            </span>
          </button>

          <button
            onClick={onOpenAnticipo}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 bg-amber-600 hover:bg-amber-700 active:bg-amber-800 text-white text-xs sm:text-sm font-bold rounded-xl shadow-md transition-all cursor-pointer"
            title="Registrar pago anticipado por departamento"
          >
            <Wallet className="w-4 h-4" />
            Registrar Anticipo
          </button>

          <button
            onClick={onOpenEmitirIndividual}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-700 hover:bg-blue-600 active:bg-blue-800 text-white text-xs sm:text-sm font-bold rounded-xl shadow-lg shadow-blue-800/20 transition-all cursor-pointer"
            title="Emitir expensa individual para un solo departamento con agua y rubros extras"
          >
            <PlusCircle className="w-4 h-4" />+ Generar Expensa Individual
          </button>

          <button
            onClick={onOpenEmitirMasivo}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-700 hover:bg-emerald-600 active:bg-emerald-800 text-white text-xs sm:text-sm font-bold rounded-xl shadow-lg shadow-emerald-800/20 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Generar Expensas Mensuales
          </button>
        </div>
      </div>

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
          Expensas Emitidas ({totalExpensasCount})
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
          Listado de Morosos ({morososCount})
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
          Simulador de Cobro & Mora
        </button>
      </div>
    </>
  )
})

ExpensasHeader.displayName = 'ExpensasHeader'
