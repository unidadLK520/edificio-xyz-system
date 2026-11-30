// frontend\app\(copropietario)\reservas\useReservaForm.ts
import { useState } from 'react'
import { TargetType } from './types'

export function useReservaForm() {
  const [isNewModalOpen, setIsNewModalOpen] = useState(false)
  const [formTargetType, setFormTargetType] = useState<TargetType>('HABITACION')
  const [formTargetId, setFormTargetId] = useState<string>('101')
  const [formFecha, setFormFecha] = useState('2026-12-15')
  const [formTurno, setFormTurno] = useState('Estadía Temporal (Check-in 14:00 - Check-out 11:00)')
  const [formInvitados, setFormInvitados] = useState(2)
  const [formMotivo, setFormMotivo] = useState('')
  const [formAceptaReglamento, setFormAceptaReglamento] = useState(false)

  const openHabitacionModal = (firstDeptoId?: number | string) => {
    setFormTargetType('HABITACION')
    setFormTargetId(String(firstDeptoId || '101'))
    setFormTurno('Estadía Temporal (Check-in 14:00 - Check-out 11:00)')
    setFormInvitados(2)
    setFormMotivo('')
    setFormAceptaReglamento(false)
    setIsNewModalOpen(true)
  }

  const openAreaModal = (areaId: string, areaName: string) => {
    setFormTargetType('AREA_COMUN')
    setFormTargetId(areaId)
    setFormTurno('Turno Noche (18:00 - 23:00)')
    setFormInvitados(10)
    setFormMotivo(`Reserva de ${areaName}`)
    setFormAceptaReglamento(false)
    setIsNewModalOpen(true)
  }

  const handleTargetTypeChange = (type: TargetType, firstDeptoId?: number | string) => {
    setFormTargetType(type)
    if (type === 'HABITACION') {
      setFormTargetId(String(firstDeptoId || '101'))
      setFormTurno('Estadía Temporal (Check-in 14:00 - Check-out 11:00)')
      setFormInvitados(2)
    } else {
      setFormTargetId('parrillero')
      setFormTurno('Turno Noche (18:00 - 23:00)')
      setFormInvitados(10)
    }
  }

  const resetForm = () => {
    setFormMotivo('')
    setFormAceptaReglamento(false)
  }

  return {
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
  }
}
