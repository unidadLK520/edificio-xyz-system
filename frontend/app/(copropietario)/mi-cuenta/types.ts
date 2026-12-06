// frontend/app/(copropietario)/mi-cuenta/types.ts
export interface ExpensaResidenteItem {
  id: string
  idExpensaReal?: number
  periodo: string
  vencimiento: string
  deptoNumero: string
  tipologia: string
  alicuota: number
  montoExpensa: number
  total: number
  saldoPendiente?: number
  estado: 'PAGADA' | 'PENDIENTE' | 'EN_REVISION' | 'EN_MORA'
  fechaPago?: string
  metodoPago?: string
  nroComprobante?: string
  pagadoPor?: string
  propietario: string
  inquilino?: string | null
}

export interface UnidadPropietarioItem {
  idDepartamento?: number
  numero: string
  tipo: string
  areaM2: number
  alicuota: number
  estadoOcupacion: 'Ocupado por Propietario' | 'Alquilado' | 'Desocupado'
  inquilinoNombre?: string
  propietarioNombre?: string
  propietarioCi?: string
  expensaMes: number
  estadoExpensa: 'Al Día' | 'Pendiente' | 'En Mora'
  ultimoPeriodo?: string
}

export interface QrInfoServer {
  configurado: boolean
  imagen: string | null
  vigenteHasta: string | null
  idCuenta: number | null
  vencido: boolean
}

export interface RubroGastoComun {
  concepto: string
  totalPresupuesto: number
  porcentaje: number
}

export type RolPerspectiva = 'INQUILINO' | 'PROPIETARIO'
