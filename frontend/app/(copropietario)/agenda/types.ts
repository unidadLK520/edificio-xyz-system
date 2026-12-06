// frontend/app/(copropietario)/agenda/types.ts

export type CategoriaEventoAgenda =
  | 'EXPENSAS'
  | 'RESERVA'
  | 'MANTENIMIENTO'
  | 'ASAMBLEA'
  | 'COMUNICADO'

export interface AgendaEvento {
  id: string
  titulo: string
  fecha: string // YYYY-MM-DD
  hora?: string
  categoria: CategoriaEventoAgenda
  descripcion?: string
  responsable?: string
  origen: 'SISTEMA' | 'MANUAL'
  estado?: string
}

export interface NuevoEventoForm {
  titulo: string
  fecha: string
  hora: string
  categoria: CategoriaEventoAgenda
  tipoMantenimiento?: 'PREVENTIVO' | 'CORRECTIVO' | ''
  descripcion: string
  responsable: string
}

export const CATEGORIAS_AGENDA: Array<{
  id: CategoriaEventoAgenda
  label: string
  badgeClass: string
  dotClass: string
}> = [
  {
    id: 'EXPENSAS',
    label: 'Cobros y Mora',
    badgeClass:
      'bg-emerald-100 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800',
    dotClass: 'bg-emerald-600',
  },
  {
    id: 'RESERVA',
    label: 'Reservas',
    badgeClass:
      'bg-blue-100 text-blue-900 dark:bg-blue-950/60 dark:text-blue-300 border-blue-300 dark:border-blue-800',
    dotClass: 'bg-blue-600',
  },
  {
    id: 'MANTENIMIENTO',
    label: 'Mantenimiento',
    badgeClass:
      'bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-300 border-amber-300 dark:border-amber-800',
    dotClass: 'bg-amber-600',
  },
  {
    id: 'ASAMBLEA',
    label: 'Asambleas / Reuniones',
    badgeClass:
      'bg-purple-100 text-purple-900 dark:bg-purple-950/60 dark:text-purple-300 border-purple-300 dark:border-purple-800',
    dotClass: 'bg-purple-600',
  },
  {
    id: 'COMUNICADO',
    label: 'Comunicados',
    badgeClass:
      'bg-rose-100 text-rose-900 dark:bg-rose-950/60 dark:text-rose-300 border-rose-300 dark:border-rose-800',
    dotClass: 'bg-rose-600',
  },
]
