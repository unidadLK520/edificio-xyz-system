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
  capitalPendiente?: number
  totalAdeudado?: number
  estadoCobro?: 'Pendiente' | 'Pagado'
  planCobro?: PlanCobroResumen | null
}

export interface PlanCobroResumen {
  modalidad: 'TOTAL' | 'CUOTAS'
  metodo: 'QR' | 'TRANSFERENCIA' | 'EFECTIVO'
  numCuotas: number | null
  capitalPlan: number | null
  montoCuota: number | null
  montoUltimaCuota: number | null
  idCuenta: number | null
}

export interface CuentaPlanCobro {
  idCuenta: number
  banco: string
  numeroCuenta: string
  tipoCuenta: string | null
}

export interface PlanCobroRespuesta {
  configurado: boolean
  plan:
    | (PlanCobroResumen & {
        idPlan: number
        cuenta: CuentaPlanCobro | null
        fechaCreacion: string
        fechaActualizacion: string | null
      })
    | null
  editable: boolean
  motivoNoEditable: string | null
}

export interface ReciboPersona {
  idPersona: number
  nombreCompleto: string
  ciNit: string | null
}

export interface ReciboPago {
  idPago: number
  orden: number
  fechaPago: string
  montoPagado: number
  interesPagado: number
  total: number
  metodoPago: string | null
  referenciaQr: string | null
  tieneComprobante: boolean
  pagador: ReciboPersona | null
  registradoPor: string | null
  cuenta: { banco: string; numeroCuenta: string } | null
}

export interface ReciboAnticipo {
  idPago: number | null
  monto: number
  fechaPago: string | null
  metodoPago: string | null
  pagador: ReciboPersona | null
}

export interface ReciboProximoPago {
  cuotaNumero: number | null
  montoCapital: number
  moraAsociada: number
  total: number
}

export interface ReciboExpensa {
  numeroRecibo: string
  fechaReferencia: string
  expensa: {
    idExpensa: number
    periodo: string
    fechaVencimiento: string
    monto: number
    montoBase: number | null
    montoAgua: number
    montoExtras: number
    extras: Array<{ concepto: string; descripcion: string | null; monto: number }>
  }
  departamento: {
    idDepartamento: number
    numero: string
    piso: number | null
    areaM2: number | null
    tipo: string | null
  }
  propietario: ReciboPersona | null
  pagos: ReciboPago[]
  anticipos: ReciboAnticipo[]
  totales: {
    capitalPagado: number
    moraPagada: number
    totalPagado: number
    totalCobrado: number
    anticipoAplicado: number
    capitalPendiente: number
    moraCalculada: number
    mesesMora: number
    totalAdeudado: number
  }
  estadoCobro: 'Pendiente' | 'Pagado'
  planCobro:
    | (PlanCobroResumen & { cuotasPagadas: number })
    | null
  proximoPago: ReciboProximoPago | null
}

export { formatearPeriodoMesAnio as formatPeriodoEspanol } from '@/lib/fecha'
