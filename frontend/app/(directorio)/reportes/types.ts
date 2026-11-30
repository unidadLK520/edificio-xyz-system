// frontend\app\(directorio)\reportes\types.ts
export type TabVisor = 'balance' | 'morosos' | 'flujo' | 'historial_dpto'

export interface MesFinanciero {
  mes: string
  mesCorto: string
  mesNumero: number
  anio: number
  claveMes: string
  ingresos: number
  egresos: number
  balance: number
}

export interface BalanceResponseServer {
  anio: number
  mes?: number
  ingresos: { total: number; porCategoria: any[] }
  egresos: { total: number; porCategoria: any[] }
  resultado: number
  cantidadMovimientos: number
  meses?: Array<{ mes: number; ingresos: number; egresos: number; resultado: number }>
  aniosDisponibles: number[]
  sinInformacion: boolean
}

export interface FlujoCajaResponseServer {
  saldoInicial: number
  entradas: number
  salidas: number
  saldoFinal: number
  movimientos: Array<{ idMovimientoCaja: number; fecha: string; tipo: string; monto: number; concepto: string }>
  cuentas: Array<{ idCuenta: number; nombre: string; saldo: number }>
  sinInformacion: boolean
}

export interface MorosoItem {
  idDepartamento: number
  numero: string
  piso?: number
  propietario: { idPersona?: number; nombres: string; apellidos: string; ciNit?: string; telefono?: string; correo?: string } | null
  totalDeuda: number
  expensasMoraCount: number
  diasAtraso: number
  detalleExpensas: Array<{ idExpensa: number; periodo: string; montoTotal: number; capitalPendiente: number; saldoPendiente: number; fechaVencimiento: string }>
}

export interface DepartamentoSimple {
  idDepartamento: number
  numero: string
  piso?: number
  areaM2?: number
  tipo?: { nombre: string } | null
  propietario?: { nombres: string; apellidos: string; telefono?: string; correo?: string } | null
}

export interface EstadoCuentaDpto {
  departamento: { idDepartamento: number; numero: string; piso?: number; areaM2?: number; tipo?: { nombre: string } | null; propietario?: { nombres: string; apellidos: string; telefono?: string; correo?: string } | null }
  resumen: { totalObligaciones: number; totalPagado: number; saldoPendienteTotal: number; totalAnticiposDisponibles: number }
  movimientos: Array<{ id: string; idReferencia: number; tipo: 'OBLIGACION' | 'PAGO' | 'ANTICIPO'; fecha: string; periodo?: string; concepto: string; monto: number; debe: number; haber: number; saldoProgresivo: number; metodoPago?: string; comprobanteUrl?: string | null; estado?: string }>
}
