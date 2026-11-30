// frontend/components/expensas/utils.ts
// Utilidades puras del módulo de Expensas (HU04)

import { fechaSolo } from '@/lib/fecha'
import { ExpensaItem, TipoDepartamento } from './types'

export function formatPeriodoEspanol(periodoStr?: string | null): string {
  if (!periodoStr) return '—'
  const clean = periodoStr.slice(0, 7)
  const [year, month] = clean.split('-')
  const meses = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ]
  const mIdx = Number(month) - 1
  if (mIdx >= 0 && mIdx < 12 && year) {
    return `${meses[mIdx]} ${year}`
  }
  return periodoStr
}

// Mapea la respuesta cruda de la API al modelo ExpensaItem usado por la UI
export function mapExpensaFromApi(item: any, tipos: TipoDepartamento[]): ExpensaItem {
  const tipologiaDepto =
    item.departamento?.tipologia || item.departamento?.tipo?.nombre || 'General'

  const tipoItem = tipos.find(
    (t) => t.nombre.toLowerCase() === tipologiaDepto.toLowerCase()
  )
  const baseDefault = tipoItem ? Number(tipoItem.montoExpensa) : 0
  const montoBase =
    item.montoBase !== undefined && item.montoBase !== null && item.montoBase > 0
      ? Number(item.montoBase)
      : baseDefault

  const montoExtra = Number(item.montoExtras ?? item.montoExtra ?? 0)
  const extraConcepto =
    item.extras && item.extras.length > 0
      ? item.extras.map((x: any) => x.concepto).join(', ')
      : item.extraConcepto || (montoExtra > 0 ? 'Cargo Extra' : '')

  const montoAgua = Number(item.montoAgua || 0)

  const totalCalculado = Number(item.monto ?? (montoBase + montoAgua + montoExtra))

  const saldoCalc =
    item.estado === 'Pagado' ? 0 : Number(item.saldoPendiente ?? totalCalculado)

  return {
    idExpensa: item.idExpensa,
    idDepartamento: item.idDepartamento,
    periodo: fechaSolo(item.periodo),
    monto: totalCalculado,
    montoBase,
    montoAgua,
    montoExtra,
    extraConcepto,
    saldoPendiente: saldoCalc,
    tasaInteresMora: Number(item.tasaInteresMora || 0),
    fechaVencimiento: fechaSolo(item.fechaVencimiento),
    estado: item.estado,
    moraCalculada: Number(
      item.moraCalculada ??
        item.montoMora ??
        (saldoCalc > totalCalculado ? saldoCalc - totalCalculado : 0)
    ),
    mesesMora: Number(item.mesesMora || (saldoCalc > totalCalculado ? 1 : 0)),
    departamento: item.departamento
      ? { ...item.departamento, tipologia: tipologiaDepto }
      : undefined,
    propietarioNombre: item.departamento?.propietario
      ? `${item.departamento.propietario.nombres || ''} ${item.departamento.propietario.apellidos || ''}`.trim()
      : item.propietarioNombre || '—',
    inquilinoNombre: item.departamento?.inquilino
      ? `${item.departamento.inquilino.nombres || ''} ${item.departamento.inquilino.apellidos || ''}`.trim()
      : item.inquilinoNombre || '—',
    pagadoPor: item.pagadoPor,
    pagos: item.pagos || []
  }
}

// Construye el recibo a partir del resultado de pago del simulador QR
export function buildReciboQr(
  resultado: any,
  expensaBase: any
): ExpensaItem | null {
  if (!expensaBase && !resultado) return null

  const pago = resultado?.pago || (resultado?.idPago ? resultado : null)
  const exp = resultado?.expensa || null
  const pagadorNombre = resultado?.pagadoPor || resultado?.pagadorNombre
  const baseExpensa = expensaBase || {}

  const montoVal = Number(exp?.monto ?? baseExpensa?.monto ?? pago?.montoPagado)
  if (isNaN(montoVal) || montoVal <= 0) return null

  return {
    ...baseExpensa,
    idExpensa: exp?.idExpensa ?? baseExpensa.idExpensa,
    idDepartamento: exp?.idDepartamento ?? baseExpensa.idDepartamento,
    periodo: baseExpensa.periodo || exp?.periodo,
    monto: montoVal,
    montoBase: baseExpensa.montoBase,
    montoAgua: baseExpensa.montoAgua,
    montoExtra: baseExpensa.montoExtra,
    extraConcepto: baseExpensa.extraConcepto,
    saldoPendiente: exp?.saldoPendiente !== undefined ? Number(exp.saldoPendiente) : 0,
    tasaInteresMora: Number(baseExpensa.tasaInteresMora ?? 0),
    fechaVencimiento: baseExpensa.fechaVencimiento || exp?.fechaVencimiento,
    estado: exp?.estado || 'Pagado',
    departamento: baseExpensa.departamento,
    propietarioNombre: baseExpensa.propietarioNombre,
    inquilinoNombre: baseExpensa.inquilinoNombre,
    pagadoPor:
      pagadorNombre ||
      baseExpensa.pagadoPor ||
      baseExpensa.inquilinoNombre ||
      baseExpensa.propietarioNombre,
    montoPagado: pago ? Number(pago.montoPagado) : undefined,
    interesPagado: pago ? Number(pago.interesPagado || 0) : undefined,
    metodoPago: pago?.metodoPago,
    referenciaQr: pago?.referenciaQr,
    fechaPago: pago?.fechaPago,
    pago: pago || undefined,
    pagos: pago ? [pago, ...(baseExpensa.pagos || [])] : baseExpensa.pagos || []
  }
}

export interface FiltrosExpensas {
  searchTerm: string
  filtroEstado: string
  filtroPeriodo: string
  filtroTipoDpto: string
}

// Filtrado y ordenamiento jerárquico de expensas (Requerimiento C 2.3)
export function filtrarYOrdenarExpensas(
  expensas: ExpensaItem[],
  filtros: FiltrosExpensas
): ExpensaItem[] {
  const { searchTerm, filtroEstado, filtroPeriodo, filtroTipoDpto } = filtros
  return expensas
    .filter((item) => {
      const searchLower = searchTerm.toLowerCase()
      const matchSearch =
        (item.departamento?.numero || '').toLowerCase().includes(searchLower) ||
        (item.propietarioNombre || '').toLowerCase().includes(searchLower) ||
        (item.inquilinoNombre || '').toLowerCase().includes(searchLower)
      const matchEstado = filtroEstado === 'Todos' || item.estado === filtroEstado
      const tipoNombre = (item.departamento?.tipologia || '').toLowerCase()
      const matchTipo =
        filtroTipoDpto === 'Todos' || tipoNombre.includes(filtroTipoDpto.toLowerCase())
      const matchPeriodo =
        filtroPeriodo === 'Todos' || (item.periodo && item.periodo.startsWith(filtroPeriodo))
      return matchSearch && matchEstado && matchPeriodo && matchTipo
    })
    .sort((a, b) => {
      // 1. Período más reciente primero (descendente)
      const pA = a.periodo || ''
      const pB = b.periodo || ''
      if (pA !== pB) {
        return pB.localeCompare(pA)
      }

      // 2. Tipo de Departamento (Requerimiento C 2.3: Listado por tipo de Dpto)
      const tA = (a.departamento?.tipologia || 'Tipo A').toUpperCase()
      const tB = (b.departamento?.tipologia || 'Tipo A').toUpperCase()
      if (tA !== tB) {
        return tA.localeCompare(tB)
      }

      // 3. Número de Departamento en orden numérico natural (100, 101, 102...)
      const numA = a.departamento?.numero || String(a.idDepartamento || '')
      const numB = b.departamento?.numero || String(b.idDepartamento || '')
      return numA.localeCompare(numB, undefined, { numeric: true })
    })
}
