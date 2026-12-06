// frontend/app/(copropietario)/incidentes/types.ts

export type CategoriaIncidente =
  | 'Plomería / Agua'
  | 'Electricidad'
  | 'Ascensor'
  | 'Seguridad'
  | 'Limpieza'
  | 'Áreas Comunes'
  | 'Otro'

export type PrioridadIncidente = 'Alta' | 'Media' | 'Baja'

export type EstadoIncidente = 'Reportado' | 'En Revisión' | 'Resuelto'

export interface IncidenteItem {
  id: string
  titulo: string
  categoria: CategoriaIncidente
  prioridad: PrioridadIncidente
  estado: EstadoIncidente
  ubicacion: string
  descripcion: string
  fechaReporte: string
  reportadoPor: string
  fotoDataUrl?: string
  respuestaAdmin?: string
}

export interface NuevoIncidenteForm {
  titulo: string
  categoria: CategoriaIncidente
  prioridad: PrioridadIncidente
  ubicacion: string
  descripcion: string
  fotoDataUrl?: string
}

export const CATEGORIAS_INCIDENTE: CategoriaIncidente[] = [
  'Plomería / Agua',
  'Electricidad',
  'Ascensor',
  'Seguridad',
  'Limpieza',
  'Áreas Comunes',
  'Otro',
]
