// frontend/app/(admin)/expensas/types.ts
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
  anticipoAplicado?: number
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

export { formatearPeriodoMesAnio as formatPeriodoEspanol } from '@/lib/fecha'
