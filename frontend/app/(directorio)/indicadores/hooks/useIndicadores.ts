// frontend/app/(directorio)/indicadores/hooks/useIndicadores.ts
import { useState, useEffect, useCallback } from 'react'
import { apiFetch } from '@/lib/api'
import { IndicadoresData, MesComparativa, ModoPeriodoIndicadores, RubroMonto } from '../types'

export const MESES_NOMBRE = [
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
  'Diciembre',
]

const MESES_CORTOS = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']

function toYMD(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function rangoMes(anio: number, mes: number): { desde: string; hasta: string } {
  const ultimo = new Date(Date.UTC(anio, mes, 0)).getUTCDate()
  const mm = String(mes).padStart(2, '0')
  return {
    desde: `${anio}-${mm}-01`,
    hasta: `${anio}-${mm}-${String(ultimo).padStart(2, '0')}`,
  }
}

function mapRubros(lista: any[] | undefined, total: number): RubroMonto[] {
  if (!Array.isArray(lista) || lista.length === 0) return []
  const denom = total > 0 ? total : 1
  return lista.slice(0, 6).map((c: any) => {
    const monto = Number(c.total || c.monto || 0)
    return {
      nombre: c.categoria || c.nombre || 'General',
      monto,
      porcentaje: Math.round((monto / denom) * 100),
    }
  })
}

export function useIndicadores() {
  const hoy = new Date()
  const primerDiaMes = new Date(hoy.getFullYear(), hoy.getMonth(), 1)

  const [modoPeriodo, setModoPeriodo] = useState<ModoPeriodoIndicadores>('ANUAL_MENSUAL')
  const [selectedYear, setSelectedYear] = useState<number>(() => hoy.getFullYear())
  const [selectedMonth, setSelectedMonth] = useState<number | null>(null) // null = Todo el año
  const [fechaDesde, setFechaDesde] = useState<string>(() => toYMD(primerDiaMes))
  const [fechaHasta, setFechaHasta] = useState<string>(() => toYMD(hoy))

  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  const [lastSync, setLastSync] = useState<string>('')

  const [data, setData] = useState<IndicadoresData>({
    anio: hoy.getFullYear(),
    mes: null,
    periodoEtiqueta: `Gestión ${hoy.getFullYear()}`,
    aniosDisponibles: [hoy.getFullYear()],
    totalIngresos: 0,
    totalEgresos: 0,
    balanceNeto: 0,
    liquidezTotal: 0,
    saldoCaja: 0,
    saldoBancos: 0,
    totalDeudaMorosa: 0,
    unidadesEnMora: 0,
    tasaMorosidad: 0,
    totalDepartamentos: 0,
    deptosOcupados: 0,
    deptosAlquilados: 0,
    deptosVacios: 0,
    deptosMantenimiento: 0,
    totalParqueos: 0,
    totalBauleras: 0,
    empleadosActivos: 0,
    masaSalarial: 0,
    expensasPagadas: 0,
    expensasParciales: 0,
    expensasPendientes: 0,
    expensasVencidas: 0,
    mesesComparativa: MESES_CORTOS.map((label, idx) => ({
      mes: idx + 1,
      label,
      ingresos: 0,
      egresos: 0,
      neto: 0,
    })),
    topEgresos: [],
    topIngresos: [],
    cuentas: [],
  })

  const cargarIndicadores = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const rangoActivo =
        modoPeriodo === 'RANGO'
          ? { desde: fechaDesde, hasta: fechaHasta }
          : selectedMonth !== null
          ? rangoMes(selectedYear, selectedMonth)
          : { desde: `${selectedYear}-01-01`, hasta: `${selectedYear}-12-31` }

      const flujoQuery = `?desde=${encodeURIComponent(rangoActivo.desde)}&hasta=${encodeURIComponent(rangoActivo.hasta)}`

      const promesas = [
        apiFetch(`/api/v1/reportes/balance?anio=${selectedYear}`),
        apiFetch(`/api/v1/reportes/flujo-caja${flujoQuery}`),
        apiFetch('/api/v1/expensas/morosos'),
        apiFetch('/api/v1/unidades?tipo=Todos&limit=200'),
        apiFetch('/api/v1/expensas?limit=200'),
        apiFetch('/api/v1/personal'),
        modoPeriodo === 'RANGO'
          ? apiFetch(
              `/api/v1/reportes/ingresos-egresos?desde=${encodeURIComponent(fechaDesde)}&hasta=${encodeURIComponent(fechaHasta)}&limit=200`
            )
          : selectedMonth !== null
          ? apiFetch(`/api/v1/reportes/balance?anio=${selectedYear}&mes=${selectedMonth}`)
          : Promise.resolve(null),
      ] as const

      const [resBalance, resFlujo, resMorosos, resUnidades, resExpensas, resPersonal, resDetalle] =
        await Promise.allSettled(promesas)

      let totalIngresos = 0
      let totalEgresos = 0
      let aniosDisponibles = [selectedYear, selectedYear - 1]
      let mesesComparativa: MesComparativa[] = MESES_CORTOS.map((label, idx) => ({
        mes: idx + 1,
        label,
        ingresos: 0,
        egresos: 0,
        neto: 0,
      }))
      let topEgresos: RubroMonto[] = []
      let topIngresos: RubroMonto[] = []

      if (resBalance.status === 'fulfilled' && resBalance.value && resBalance.value.ok) {
        const b = await resBalance.value.json()
        totalIngresos = Number(b.ingresos?.total || 0)
        totalEgresos = Number(b.egresos?.total || 0)
        if (Array.isArray(b.aniosDisponibles) && b.aniosDisponibles.length > 0) {
          const setAnios = new Set<number>([...b.aniosDisponibles, new Date().getFullYear()])
          aniosDisponibles = Array.from(setAnios).sort((a, z) => z - a)
        }
        if (Array.isArray(b.meses)) {
          mesesComparativa = MESES_CORTOS.map((label, idx) => {
            const found = b.meses.find((m: any) => Number(m.mes) === idx + 1)
            const ing = Number(found?.ingresos || 0)
            const egr = Number(found?.egresos || 0)
            return { mes: idx + 1, label, ingresos: ing, egresos: egr, neto: ing - egr }
          })
        }
        topEgresos = mapRubros(b.egresos?.porCategoria, totalEgresos)
        topIngresos = mapRubros(b.ingresos?.porCategoria, totalIngresos)
      }

      // Sobrescribir KPIs y rubros si el usuario eligió un Mes específico o Rango de fechas
      if (
        resDetalle.status === 'fulfilled' &&
        resDetalle.value &&
        resDetalle.value.ok
      ) {
        const det = await resDetalle.value.json()
        if (modoPeriodo === 'RANGO') {
          totalIngresos = Number(det.totales?.ingresos?.total || 0)
          totalEgresos = Number(det.totales?.egresos?.total || 0)
          topEgresos = mapRubros(det.totales?.egresos?.porCategoria, totalEgresos)
          topIngresos = mapRubros(det.totales?.ingresos?.porCategoria, totalIngresos)

          // Reconstruir gráfico mensual con los movimientos del rango seleccionado
          if (Array.isArray(det.movimientos)) {
            const acc = MESES_CORTOS.map((label, idx) => ({
              mes: idx + 1,
              label,
              ingresos: 0,
              egresos: 0,
              neto: 0,
            }))
            det.movimientos.forEach((mov: any) => {
              const d = new Date(mov.fecha)
              if (!isNaN(d.getTime())) {
                const idx = d.getUTCMonth()
                const m = Number(mov.monto || 0)
                if (mov.tipo === 'Ingreso') acc[idx].ingresos += m
                else acc[idx].egresos += m
                acc[idx].neto = acc[idx].ingresos - acc[idx].egresos
              }
            })
            mesesComparativa = acc
          }
        } else if (selectedMonth !== null) {
          totalIngresos = Number(det.ingresos?.total || 0)
          totalEgresos = Number(det.egresos?.total || 0)
          topEgresos = mapRubros(det.egresos?.porCategoria, totalEgresos)
          topIngresos = mapRubros(det.ingresos?.porCategoria, totalIngresos)
        }
      }

      let saldoCaja = 0
      let saldoBancos = 0
      let cuentas: Array<{ idCuenta: number; nombre: string; saldo: number }> = []
      if (resFlujo.status === 'fulfilled' && resFlujo.value && resFlujo.value.ok) {
        const f = await resFlujo.value.json()
        saldoCaja = Number(f.saldoFinal || 0)
        cuentas = Array.isArray(f.cuentas) ? f.cuentas : []
        saldoBancos = cuentas.reduce((acc, c) => acc + Number(c.saldo || 0), 0)
      }

      let totalDeudaMorosa = 0
      let unidadesEnMora = 0
      let tasaMorosidad = 0
      if (resMorosos.status === 'fulfilled' && resMorosos.value && resMorosos.value.ok) {
        const m = await resMorosos.value.json()
        totalDeudaMorosa = Number(m.totalDeudaGeneral || 0)
        unidadesEnMora = Array.isArray(m.data) ? m.data.length : 0
        tasaMorosidad = Number(m.tasaMorosidad || 0)
      }

      let totalDepartamentos = 0
      let deptosOcupados = 0
      let deptosAlquilados = 0
      let deptosVacios = 0
      let deptosMantenimiento = 0
      let totalParqueos = 0
      let totalBauleras = 0
      if (resUnidades.status === 'fulfilled' && resUnidades.value && resUnidades.value.ok) {
        const u = await resUnidades.value.json()
        const lista = Array.isArray(u.data) ? u.data : []
        lista.forEach((item: any) => {
          const tipo = (item.tipoUnidad || item.tipo || '').toLowerCase()
          if (tipo.includes('parqueo')) {
            totalParqueos++
          } else if (tipo.includes('baulera')) {
            totalBauleras++
          } else {
            totalDepartamentos++
            const est = (item.estado || '').toLowerCase()
            if (est.includes('alquil')) deptosAlquilados++
            else if (est.includes('mant')) deptosMantenimiento++
            else if (est.includes('vac') || est.includes('desocup') || est.includes('disp')) deptosVacios++
            else deptosOcupados++
          }
        })
      }

      // Filtrar expensas por período si corresponde
      let expensasPagadas = 0
      let expensasParciales = 0
      let expensasPendientes = 0
      let expensasVencidas = 0
      if (resExpensas.status === 'fulfilled' && resExpensas.value && resExpensas.value.ok) {
        const e = await resExpensas.value.json()
        const lista = Array.isArray(e.data) ? e.data : []
        const filtradas = lista.filter((exp: any) => {
          if (!exp.periodo) return true
          const per = String(exp.periodo).slice(0, 10)
          if (modoPeriodo === 'RANGO') {
            return per >= fechaDesde && per <= fechaHasta
          }
          if (selectedMonth !== null) {
            const prefix = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}`
            return per.startsWith(prefix)
          }
          return per.startsWith(String(selectedYear))
        })

        filtradas.forEach((exp: any) => {
          const est = (exp.estado || '').toLowerCase()
          if (est === 'pagado') expensasPagadas++
          else if (est === 'parcial') expensasParciales++
          else if (est === 'moroso' || est === 'vencido') expensasVencidas++
          else expensasPendientes++
        })
      }

      let empleadosActivos = 0
      let masaSalarial = 0
      if (resPersonal.status === 'fulfilled' && resPersonal.value && resPersonal.value.ok) {
        const p = await resPersonal.value.json()
        const lista = Array.isArray(p.data) ? p.data : []
        lista.forEach((emp: any) => {
          if (emp.activo !== false) {
            empleadosActivos++
            masaSalarial += Number(emp.salarioBase || 0)
          }
        })
      }

      const periodoEtiqueta =
        modoPeriodo === 'RANGO'
          ? `${fechaDesde} a ${fechaHasta}`
          : selectedMonth !== null
          ? `${MESES_NOMBRE[selectedMonth - 1]} ${selectedYear}`
          : `Gestión ${selectedYear}`

      setData({
        anio: selectedYear,
        mes: selectedMonth,
        periodoEtiqueta,
        aniosDisponibles,
        totalIngresos,
        totalEgresos,
        balanceNeto: totalIngresos - totalEgresos,
        liquidezTotal: saldoCaja + saldoBancos,
        saldoCaja,
        saldoBancos,
        totalDeudaMorosa,
        unidadesEnMora,
        tasaMorosidad,
        totalDepartamentos,
        deptosOcupados,
        deptosAlquilados,
        deptosVacios,
        deptosMantenimiento,
        totalParqueos,
        totalBauleras,
        empleadosActivos,
        masaSalarial,
        expensasPagadas,
        expensasParciales,
        expensasPendientes,
        expensasVencidas,
        mesesComparativa,
        topEgresos,
        topIngresos,
        cuentas,
      })
      setLastSync(
        new Date().toLocaleTimeString('es-BO', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
      )
    } catch (err: any) {
      setError(err?.message || 'Error al sincronizar indicadores del edificio')
    } finally {
      setLoading(false)
    }
  }, [modoPeriodo, selectedYear, selectedMonth, fechaDesde, fechaHasta])

  useEffect(() => {
    cargarIndicadores()
  }, [cargarIndicadores])

  const aplicarPresetRango = (preset: 'MES_ACTUAL' | 'ULTIMOS_30' | 'TRIMESTRE') => {
    const now = new Date()
    setModoPeriodo('RANGO')
    if (preset === 'MES_ACTUAL') {
      const inicio = new Date(now.getFullYear(), now.getMonth(), 1)
      setFechaDesde(toYMD(inicio))
      setFechaHasta(toYMD(now))
    } else if (preset === 'ULTIMOS_30') {
      const inicio = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
      setFechaDesde(toYMD(inicio))
      setFechaHasta(toYMD(now))
    } else {
      const inicio = new Date(now.getFullYear(), Math.max(0, now.getMonth() - 2), 1)
      setFechaDesde(toYMD(inicio))
      setFechaHasta(toYMD(now))
    }
  }

  return {
    data,
    modoPeriodo,
    setModoPeriodo,
    selectedYear,
    setSelectedYear,
    selectedMonth,
    setSelectedMonth,
    fechaDesde,
    setFechaDesde,
    fechaHasta,
    setFechaHasta,
    aplicarPresetRango,
    loading,
    error,
    lastSync,
    cargarIndicadores,
  }
}
