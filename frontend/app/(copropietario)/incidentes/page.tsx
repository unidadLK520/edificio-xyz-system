// frontend/app/(copropietario)/incidentes/page.tsx
'use client'

import React from 'react'
import { CheckCircle2 } from 'lucide-react'
import { useIncidentes } from './hooks/useIncidentes'
import { IncidentesHeader } from './components/IncidentesHeader'
import { IncidentesList } from './components/IncidentesList'
import { NuevoIncidenteModal } from './components/NuevoIncidenteModal'

export default function IncidentesPage() {
  const {
    incidentesFiltrados,
    kpis,
    unidadesNums,
    esAdmin,
    filtroEstado,
    setFiltroEstado,
    searchTerm,
    setSearchTerm,
    isModalOpen,
    setIsModalOpen,
    toastMsg,
    form,
    setForm,
    handleCrearIncidente,
    handleCambiarEstado,
    handleEliminar,
  } = useIncidentes()

  return (
    <div className="p-3 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-5 animate-in fade-in duration-300">
      {toastMsg && (
        <div className="p-3.5 rounded-2xl bg-emerald-100 border border-emerald-300 text-emerald-900 dark:bg-emerald-950/80 dark:border-emerald-800 dark:text-emerald-200 flex items-center gap-2 text-xs font-bold shadow-md">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
          <span>{toastMsg}</span>
        </div>
      )}

      <IncidentesHeader
        kpis={kpis}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        filtroEstado={filtroEstado}
        setFiltroEstado={setFiltroEstado}
        onOpenModal={() => setIsModalOpen(true)}
      />

      <IncidentesList
        incidentes={incidentesFiltrados}
        esAdmin={esAdmin}
        onCambiarEstado={handleCambiarEstado}
        onEliminar={handleEliminar}
      />

      <NuevoIncidenteModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        unidadesNums={unidadesNums}
        form={form}
        setForm={setForm}
        onSubmit={handleCrearIncidente}
      />
    </div>
  )
}
