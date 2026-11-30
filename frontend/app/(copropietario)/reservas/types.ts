// frontend\app\(copropietario)\reservas\types.ts
import { LucideIcon } from 'lucide-react'

export interface CommonArea {
  id: string
  name: string
  category: 'Quincho / Terraza' | 'Eventos Sociales' | 'Recreación' | 'Trabajo y Reuniones'
  capacity: number
  costoGarantia: number
  costoLimpieza: number
  horario: string
  icon: LucideIcon
  description: string
  equipamiento: string[]
  badgeColor?: string
}

export interface DepartamentoUnidad {
  idDepartamento: number
  numero: string
  piso?: number
  areaM2?: number
  estado: string
  tipologia?: string
  tipo?: { idTipo: number; nombre: string; montoExpensa: number }
  propietario?: { idPersona: number; nombres: string; apellidos: string }
  ocupanteActual?: { idPersona: number; nombres: string; apellidos: string }
  parqueos?: any[]
  bauleras?: any[]
}

export interface Reservation {
  id: string
  targetType: 'HABITACION' | 'AREA_COMUN'
  targetId: string | number
  targetName: string
  fecha: string
  turno: string
  invitados: number
  estado: 'CONFIRMADA' | 'PENDIENTE' | 'CANCELADA'
  montoGarantia: number
  montoLimpieza: number
  fechaSolicitud: string
  motivo?: string
}

export type TabType = 'HABITACIONES' | 'AREAS' | 'MIS_RESERVAS'
export type FiltroEspacio = 'TODAS' | 'DISPONIBLES' | 'OCUPADAS'
export type TargetType = 'HABITACION' | 'AREA_COMUN'
