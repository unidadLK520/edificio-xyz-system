// frontend/app/(directorio)/indicadores/types.ts

export type ModoPeriodoIndicadores = 'ANUAL_MENSUAL' | 'RANGO'

export interface MesComparativa {
  mes: number
  label: string
  ingresos: number
  egresos: number
  neto: number
}

export interface RubroMonto {
  nombre: string
  monto: number
  porcentaje: number
}

export interface IndicadoresData {
  anio: number
  mes: number | null
  periodoEtiqueta: string
  aniosDisponibles: number[]
  totalIngresos: number
  totalEgresos: number
  balanceNeto: number
  liquidezTotal: number
  saldoCaja: number
  saldoBancos: number
  totalDeudaMorosa: number
  unidadesEnMora: number
  tasaMorosidad: number
  totalDepartamentos: number
  deptosOcupados: number
  deptosAlquilados: number
  deptosVacios: number
  deptosMantenimiento: number
  totalParqueos: number
  totalBauleras: number
  empleadosActivos: number
  masaSalarial: number
  expensasPagadas: number
  expensasParciales: number
  expensasPendientes: number
  expensasVencidas: number
  mesesComparativa: MesComparativa[]
  topEgresos: RubroMonto[]
  topIngresos: RubroMonto[]
  cuentas: Array<{ idCuenta: number; nombre: string; saldo: number }>
}
