// frontend/app/(copropietario)/mi-cuenta/types.ts
// Tipos alineados con las respuestas reales de /api/v1/mi-cuenta

export interface ProximoPagoResumen {
  numeroCuota: number
  capital: number
  mora: number
  total: number
}

export interface ExpensaMiCuentaItem {
  id: number
  periodo: string
  vencimiento: string
  monto: number
  capitalPendiente: number
  mora: number
  totalAdeudado: number
  estado: string
  departamento: {
    idDepartamento: number
    numero: string
    piso: number | null
    tipo: string | null
  }
  plan: {
    tipo: string
    metodo: string
  } | null
  proximoPago: ProximoPagoResumen | null
}

export interface DatosPagoQr {
  imagen: string
  vigenteHasta: string | null
  idCuenta: number | null
  vencido: boolean
}

export interface DatosPagoCuenta {
  idCuenta: number
  banco: string
  numeroCuenta: string
  tipoCuenta: string | null
}

export interface DatosPagoRespuesta {
  proximoPago: ProximoPagoResumen | null
  qr: DatosPagoQr | null
  cuenta: DatosPagoCuenta | null
}

export interface ReciboMiCuentaPersona {
  idPersona: number
  nombreCompleto: string
  ciNit: string | null
}

export interface ReciboMiCuentaPago {
  idPago: number
  orden: number
  fechaPago: string
  montoPagado: number
  interesPagado: number
  total: number
  metodoPago: string | null
  referenciaQr: string | null
  tieneComprobante: boolean
  pagador: ReciboMiCuentaPersona | null
  registradoPor: string | null
  cuenta: { banco: string; numeroCuenta: string } | null
}

export interface ReciboMiCuentaAnticipo {
  idPago: number | null
  monto: number
  fechaPago: string | null
  metodoPago: string | null
  pagador: ReciboMiCuentaPersona | null
}

export interface ReciboMiCuenta {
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
  propietario: ReciboMiCuentaPersona | null
  pagos: ReciboMiCuentaPago[]
  anticipos: ReciboMiCuentaAnticipo[]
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
  planCobro: {
    modalidad: 'TOTAL' | 'CUOTAS'
    metodo: string
    numCuotas: number | null
    capitalPlan: number | null
    montoCuota: number | null
    montoUltimaCuota: number | null
    cuotasPagadas: number
  } | null
  proximoPago: {
    cuotaNumero: number | null
    montoCapital: number
    moraAsociada: number
    total: number
  } | null
}
