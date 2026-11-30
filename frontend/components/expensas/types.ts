// frontend/components/expensas/types.ts
// Tipos compartidos del módulo de Expensas (HU04)

export interface ExpensaItem {
  idExpensa: number
  idDepartamento: number
  periodo: string
  monto: number
  montoBase?: number
  montoAgua?: number
  montoExtra?: number
  montoExtras?: number
  extraConcepto?: string
  saldoPendiente: number
  tasaInteresMora: number
  fechaVencimiento: string
  estado: string
  moraCalculada?: number
  mesesMora?: number
  departamento?: {
    numero: string
    piso?: number
    tipologia?: string
    areaM2?: number
    tipo?: { nombre?: string }
    inquilino?: { nombres: string; apellidos: string }
    propietario?: { idPersona?: number; nombres?: string; apellidos?: string; ciNit?: string }
  }
  propietarioNombre?: string
  inquilinoNombre?: string
  pagadoPor?: string
  pago?: any
  pagos?: any[]
  montoPagado?: number
  interesPagado?: number
  metodoPago?: string
  referenciaQr?: string | null
  fechaPago?: string | Date
}

export interface ResultadoEmision {
  generadasCount: number
  excepcionesCount: number
  advertenciasCount: number
  excepciones: Array<{ idDepartamento?: number; numero?: string; motivo: string }>
  advertencias: Array<{ idDepartamento?: number; numero?: string; advertencia: string }>
  message?: string
}

export interface PersonaOpcion {
  idPersona: number
  nombres: string
  apellidos: string
  ciNit?: string
}

export interface DepartamentoOpcion {
  idDepartamento: number
  numero: string
  areaM2?: number
  tipologia?: string
}

export interface TipoDepartamento {
  idTipo: number
  nombre: string
  montoExpensa: number
  areaM2: number | null
  activo: boolean
  departamentosAsignados?: number
}

export type ExpensasTab = 'todas' | 'cuotas' | 'morosos' | 'simulador'
