// frontend/app/(directorio)/indicadores/page.tsx
'use client'

import React from 'react'
import { AlertCircle } from 'lucide-react'
import { useIndicadores } from './hooks/useIndicadores'
import { IndicadoresHeader } from './components/IndicadoresHeader'
import { IndicadoresKpis } from './components/IndicadoresKpis'
import { GraficosComparativos } from './components/GraficosComparativos'
import { SaludEdificioGrid } from './components/SaludEdificioGrid'

export default function IndicadoresPage() {
  const {
    data,
    modoPeriodo,
    setModoPeriodo,
    selectedYear,
    setSelectedYear,
    selectedMonth,
    setSelectedMonth,
    fechaDesde,
    setFechaDesde,
    fechaHasta,
    setFechaHasta,
    aplicarPresetRango,
    loading,
    error,
    lastSync,
    cargarIndicadores,
  } = useIndicadores()

  return (
    <div className="p-3 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-5 animate-in fade-in duration-300">
      <IndicadoresHeader
        modoPeriodo={modoPeriodo}
        setModoPeriodo={setModoPeriodo}
        selectedYear={selectedYear}
        setSelectedYear={setSelectedYear}
        selectedMonth={selectedMonth}
        setSelectedMonth={setSelectedMonth}
        fechaDesde={fechaDesde}
        setFechaDesde={setFechaDesde}
        fechaHasta={fechaHasta}
        setFechaHasta={setFechaHasta}
        aplicarPresetRango={aplicarPresetRango}
        aniosDisponibles={data.aniosDisponibles}
        periodoEtiqueta={data.periodoEtiqueta}
        loading={loading}
        lastSync={lastSync}
        onRefresh={cargarIndicadores}
      />

      {error && (
        <div className="p-3.5 rounded-2xl bg-rose-100 border border-rose-300 text-rose-900 dark:bg-rose-950/80 dark:border-rose-800 dark:text-rose-200 flex items-center gap-2 text-xs font-bold">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
          <span>{error}</span>
        </div>
      )}

      <IndicadoresKpis data={data} />
      <GraficosComparativos
        data={data}
        selectedMonth={modoPeriodo === 'ANUAL_MENSUAL' ? selectedMonth : null}
        onSelectMonth={(mes) => {
          setModoPeriodo('ANUAL_MENSUAL')
          setSelectedMonth(mes)
        }}
      />
      <SaludEdificioGrid data={data} />
    </div>
  )
}
