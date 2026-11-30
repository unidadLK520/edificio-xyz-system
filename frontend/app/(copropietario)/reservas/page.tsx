// frontend\app\(copropietario)\reservas\page.tsx
'use client'

import React from 'react'
import { CheckCircle2, X, Plus } from 'lucide-react'
import { useReservas } from './useReservas'
import { useReservaForm } from './useReservaForm'
import { COMMON_AREAS } from './constants'
import { Reservation, DepartamentoUnidad, CommonArea, TabType } from './types'
import { PageHeader } from './PageHeader'
import { KPICards } from './KPICards'
import { TabNavigation } from './TabNavigation'
import { HabitacionesView } from './HabitacionesView'
import { AreasComunesView } from './AreasComunesView'
import { MisReservasView } from './MisReservasView'
import { ReservaModal } from './ReservaModal'

export default function ReservasPage() {
  const {
    departamentos,
    isLoadingDeptos,
    reservations,
    successMessage,
    setSuccessMessage,
    filtroEspacio,
    setFiltroEspacio,
    filtroPiso,
    setFiltroPiso,
    searchTermDepto,
    setSearchTermDepto,
    habitacionesDisponibles,
    habitacionesOcupadas,
    pisosDisponibles,
    departamentosFiltrados,
    addReservation,
    cancelReservation
  } = useReservas()

  const [activeTab, setActiveTab] = React.useState<TabType>('HABITACIONES')

  const {
    isNewModalOpen,
    setIsNewModalOpen,
    formTargetType,
    formTargetId,
    setFormTargetId,
    formFecha,
    formTurno,
    formInvitados,
    formMotivo,
    formAceptaReglamento,
    setFormFecha,
    setFormTurno,
    setFormInvitados,
    setFormMotivo,
    setFormAceptaReglamento,
    openHabitacionModal,
    openAreaModal,
    handleTargetTypeChange,
    resetForm
  } = useReservaForm()

  const firstDeptoId = departamentos[0]?.idDepartamento

  const handleReservarHabitacion = (depto: DepartamentoUnidad) => {
    openHabitacionModal(depto.idDepartamento)
    setFormMotivo(`Reserva de unidad habitacional #${depto.numero}`)
  }

  const handleReservarArea = (area: CommonArea) => {
    openAreaModal(area.id, area.name)
  }

  const handleCreateReservation = (e: React.FormEvent) => {
    e.preventDefault()
    if (!formAceptaReglamento) {
      alert('Debes aceptar las normas del reglamento del edificio.')
      return
    }

    let targetName = 'Espacio'
    let montoGarantia = 0
    let montoLimpieza = 0

    if (formTargetType === 'HABITACION') {
      const depto = departamentos.find((d) => String(d.idDepartamento) === formTargetId)
      targetName = depto
        ? `Habitación / Dpto ${depto.numero} (Piso ${depto.piso || 1} • ${depto.tipologia || 'General'})`
        : `Habitación #${formTargetId}`
      montoGarantia = 150
      montoLimpieza = 50
    } else {
      const area = COMMON_AREAS.find((a) => a.id === formTargetId)
      targetName = area ? area.name : 'Área Común'
      montoGarantia = area ? area.costoGarantia : 0
      montoLimpieza = area ? area.costoLimpieza : 0
    }

    const newRes: Reservation = {
      id: `RES-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      targetType: formTargetType,
      targetId: formTargetId,
      targetName,
      fecha: formFecha,
      turno: formTurno,
      invitados: Number(formInvitados),
      estado: 'PENDIENTE',
      montoGarantia,
      montoLimpieza,
      fechaSolicitud: new Date().toISOString().split('T')[0],
      motivo: formMotivo
    }

    addReservation(newRes)
    setIsNewModalOpen(false)
    setActiveTab('MIS_RESERVAS')
    resetForm()
  }

  return (
    <div className="p-3.5 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-4 sm:space-y-6 pb-24 sm:pb-8">
      {successMessage && (
        <div className="p-3.5 sm:p-4 bg-emerald-100 dark:bg-emerald-950/70 border border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 rounded-2xl flex items-center justify-between gap-3 shadow-md animate-in fade-in slide-in-from-top-3">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span className="text-xs sm:text-sm font-bold leading-tight">{successMessage}</span>
          </div>
          <button
            onClick={() => setSuccessMessage(null)}
            className="text-emerald-700 dark:text-emerald-400 hover:text-emerald-900 p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <PageHeader
        departamentos={departamentos}
        onNuevaReserva={() => openHabitacionModal(firstDeptoId)}
      />

      <KPICards
        totalHabitaciones={departamentos.length}
        habitacionesDisponibles={habitacionesDisponibles.length}
        habitacionesOcupadas={habitacionesOcupadas.length}
      />

      <TabNavigation
        activeTab={activeTab}
        onTabChange={setActiveTab}
        departamentosCount={departamentos.length}
        reservationsCount={reservations.length}
      />

      {activeTab === 'HABITACIONES' && (
        <HabitacionesView
          departamentosFiltrados={departamentosFiltrados}
          isLoadingDeptos={isLoadingDeptos}
          filtroEspacio={filtroEspacio}
          filtroPiso={filtroPiso}
          pisosDisponibles={pisosDisponibles}
          searchTermDepto={searchTermDepto}
          onFiltroEspacioChange={setFiltroEspacio}
          onFiltroPisoChange={setFiltroPiso}
          onSearchTermChange={setSearchTermDepto}
          onReservarHabitacion={handleReservarHabitacion}
        />
      )}

      {activeTab === 'AREAS' && (
        <AreasComunesView onReservarArea={handleReservarArea} />
      )}

      {activeTab === 'MIS_RESERVAS' && (
        <MisReservasView
          reservations={reservations}
          onCancelReservation={cancelReservation}
        />
      )}

      <button
        onClick={() => openHabitacionModal(firstDeptoId)}
        className="sm:hidden fixed bottom-6 right-5 z-40 p-3.5 bg-emerald-700 text-white rounded-full shadow-2xl flex items-center gap-2 font-bold text-xs active:scale-95 transition-all"
        aria-label="Nueva reserva"
      >
        <Plus className="w-5 h-5" />
        <span>Reservar</span>
      </button>

      <ReservaModal
        isOpen={isNewModalOpen}
        formTargetType={formTargetType}
        formTargetId={formTargetId}
        formFecha={formFecha}
        formTurno={formTurno}
        formInvitados={formInvitados}
        formMotivo={formMotivo}
        formAceptaReglamento={formAceptaReglamento}
        departamentos={departamentos}
        onCerrar={() => setIsNewModalOpen(false)}
        onSubmit={handleCreateReservation}
        onTargetTypeChange={(type) => handleTargetTypeChange(type, firstDeptoId)}
        onTargetIdChange={(id) => setFormTargetId(id)}
        onFechaChange={setFormFecha}
        onTurnoChange={setFormTurno}
        onInvitadosChange={setFormInvitados}
        onMotivoChange={setFormMotivo}
        onAceptaReglamentoChange={setFormAceptaReglamento}
      />
    </div>
  )
}
