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

export function formatPeriodoEspanol(periodoStr?: string | null): string {
  if (!periodoStr) return '—'
  const clean = periodoStr.slice(0, 7)
  const [year, month] = clean.split('-')
  const meses = [
    'Enero',
    'Febrero',
    'Marzo',
    'Abril',
    'Mayo',
    'Junio',
    'Julio',
    'Agosto',
    'Septiembre',
    'Octubre',
    'Noviembre',
    'Diciembre'
  ]
  const mIdx = Number(month) - 1
  if (mIdx >= 0 && mIdx < 12 && year) {
    return `${meses[mIdx]} ${year}`
  }
  return periodoStr
}
