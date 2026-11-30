// frontend/components/expensas/ExpensasHeader.tsx
// Encabezado del módulo de Expensas con acciones principales
'use client'

import React from 'react'
import { Receipt, Plus, PlusCircle, Wallet, FileText, Calculator } from 'lucide-react'

interface PoliticaMora {
  tipoPenalidad: 'fijo' | 'porcentaje'
  montoFijo: number
  porcentaje: number
}

interface ExpensasHeaderProps {
  politicaMora: PoliticaMora
  onAbrirExtractoGeneral: () => void
  onAbrirMoraConfig: () => void
  onAbrirAnticipo: () => void
  onAbrirEmitirIndividual: () => void
  onAbrirEmitirMasivo: () => void
}

export default function ExpensasHeader({
  politicaMora,
  onAbrirExtractoGeneral,
  onAbrirMoraConfig,
  onAbrirAnticipo,
  onAbrirEmitirIndividual,
  onAbrirEmitirMasivo
}: ExpensasHeaderProps) {
  return (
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
          Gestión exclusiva de expensas comunes (mantenimiento, seguridad, limpieza). El alquiler es
          un trato privado que no administra el edificio.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={onAbrirExtractoGeneral}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 bg-[#dfd9ce] hover:bg-[#d5cfc2] dark:bg-slate-800 dark:hover:bg-slate-700 text-[#262422] dark:text-white border border-[#cec8bc] dark:border-slate-700 text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer"
          title="Ver extracto general de gastos comunes"
        >
          <FileText className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
          Extracto de Gastos Comunes
        </button>

        <button
          onClick={onAbrirMoraConfig}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-bold rounded-xl shadow-md transition-all cursor-pointer"
          title="Simulador y Configuración de Mora (en Bs. y %)"
        >
          <Calculator className="w-4 h-4" />
          <span>
            Configuración &amp; Mora:{' '}
            {politicaMora.tipoPenalidad === 'fijo'
              ? `Bs. ${politicaMora.montoFijo} (Fijo)`
              : `${politicaMora.porcentaje}%`}
          </span>
        </button>

        <button
          onClick={onAbrirAnticipo}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 bg-amber-600 hover:bg-amber-700 active:bg-amber-800 text-white text-xs sm:text-sm font-bold rounded-xl shadow-md transition-all cursor-pointer"
          title="Registrar pago anticipado por departamento (Requerimiento C 5.1)"
        >
          <Wallet className="w-4 h-4" />
          Registrar Anticipo
        </button>

        <button
          onClick={onAbrirEmitirIndividual}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-700 hover:bg-blue-600 active:bg-blue-800 text-white text-xs sm:text-sm font-bold rounded-xl shadow-lg shadow-blue-800/20 transition-all cursor-pointer"
          title="Emitir expensa individual para un solo departamento con agua y rubros extras (Requerimiento C 2.1 y Pizarra)"
        >
          <PlusCircle className="w-4 h-4" />+ Generar Expensa Individual
        </button>

        <button
          onClick={onAbrirEmitirMasivo}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-700 hover:bg-emerald-600 active:bg-emerald-800 text-white text-xs sm:text-sm font-bold rounded-xl shadow-lg shadow-emerald-800/20 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Generar Expensas Mensuales
        </button>
      </div>
    </div>
  )
}
