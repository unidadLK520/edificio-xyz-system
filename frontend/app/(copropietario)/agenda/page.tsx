// frontend/app/(copropietario)/agenda/page.tsx
'use client'

import React from 'react'
import { CheckCircle2 } from 'lucide-react'
import { useAgenda } from './hooks/useAgenda'
import { AgendaHeader } from './components/AgendaHeader'
import { AgendaCalendarGrid } from './components/AgendaCalendarGrid'
import { AgendaEventsList } from './components/AgendaEventsList'
import { NuevoEventoModal } from './components/NuevoEventoModal'

export default function AgendaPage() {
  const {
    currentYear,
    currentMonth,
    selectedDate,
    setSelectedDate,
    filtroCategoria,
    setFiltroCategoria,
    loading,
    puedeEditarAgenda,
    eventosDelMes,
    eventosDiaSeleccionado,
    isModalOpen,
    setIsModalOpen,
    toastMsg,
    form,
    setForm,
    handlePrevMonth,
    handleNextMonth,
    handleGoToday,
    handleCrearEvento,
    handleEliminarEventoManual,
    cargarEventosSistema,
  } = useAgenda()

  return (
    <div className="p-3 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-5 animate-in fade-in duration-300">
      {toastMsg && (
        <div className="p-3.5 rounded-2xl bg-emerald-100 border border-emerald-300 text-emerald-900 dark:bg-emerald-950/80 dark:border-emerald-800 dark:text-emerald-200 flex items-center gap-2 text-xs font-bold shadow-md">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
          <span>{toastMsg}</span>
        </div>
      )}

      <AgendaHeader
        totalMes={eventosDelMes.length}
        puedeEditarAgenda={puedeEditarAgenda}
        loading={loading}
        filtroCategoria={filtroCategoria}
        setFiltroCategoria={setFiltroCategoria}
        onRefresh={cargarEventosSistema}
        onOpenModal={() => {
          setForm((p) => ({ ...p, fecha: selectedDate }))
          setIsModalOpen(true)
        }}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7">
          <AgendaCalendarGrid
            currentYear={currentYear}
            currentMonth={currentMonth}
            selectedDate={selectedDate}
            setSelectedDate={setSelectedDate}
            eventosDelMes={eventosDelMes}
            onPrevMonth={handlePrevMonth}
            onNextMonth={handleNextMonth}
            onGoToday={handleGoToday}
          />
        </div>

        <div className="lg:col-span-5">
          <AgendaEventsList
            selectedDate={selectedDate}
            eventosDiaSeleccionado={eventosDiaSeleccionado}
            eventosDelMes={eventosDelMes}
            puedeEditarAgenda={puedeEditarAgenda}
            onSelectDate={setSelectedDate}
            onDeleteManual={handleEliminarEventoManual}
          />
        </div>
      </div>

      <NuevoEventoModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        form={form}
        setForm={setForm}
        onSubmit={handleCrearEvento}
      />
    </div>
  )
}
