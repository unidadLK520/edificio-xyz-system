// frontend\app\(admin)\flujo-caja\hooks\useCalculosFinancieros.ts
import { useMemo } from 'react'
import { MovimientoCajaItem, CuentaBancariaItem, MovimientoBancarioItem, CajaSaldoResumen } from '@/lib/services/finanzas.service'

export interface MesFlujoData {
  mes: string
  mesCorto: string
  saldoInicial: number
  ingresosOrdinarios: number
  ingresosExtraordinarios: number
  totalIngresos: number
  egresosOperativos: number
  egresosMantenimiento: number
  egresosAdministrativos: number
  totalEgresos: number
  flujoNeto: number
  saldoFinal: number
}

export function useCalculosFinancieros(
  movimientosCaja: MovimientoCajaItem[],
  movimientosBanco: MovimientoBancarioItem[],
  cuentasBancarias: CuentaBancariaItem[],
  cuentaSeleccionadaId: number | null,
  saldoCuentaSeleccionada: any,
  saldoCajaResumen: CajaSaldoResumen | null,
  filtroPeriodoCaja: 'todos' | 'mes_actual' | 'mes_anterior',
  filtroPeriodoGrafico: 'todos' | 'q1' | 'q2' | 'q3' | 'q4',
  selectedMesIndex: number,
  simulacionMorosidad: number,
  simulacionGastoExtra: number
) {
  const dataFlujo = useMemo<MesFlujoData[]>(() => {
    const validos = movimientosCaja.filter((m) => !m.anulado && m.fecha)
    if (validos.length === 0) return []

    const mesesMap = new Map<string, any>()
    const nombresMeses = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']
    const nombresMesesCortos = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']

    for (const m of validos) {
      const f = new Date(m.fecha)
      if (isNaN(f.getTime())) continue
      const y = f.getFullYear()
      const mesIdx = f.getMonth()
      const key = `${y}-${String(mesIdx + 1).padStart(2, '0')}`

      if (!mesesMap.has(key)) {
        mesesMap.set(key, { mesKey: key, fecha: f, ingresosOrd: 0, ingresosExt: 0, egrOp: 0, egrMant: 0, egrAdm: 0, totalIng: 0, totalEgr: 0 })
      }

      const mesEntry = mesesMap.get(key)!
      const monto = Number(m.monto || 0)
      const conc = (m.concepto || '').toLowerCase()

      if (m.tipo === 'Ingreso') {
        mesEntry.totalIng += monto
        if (conc.includes('extra') || conc.includes('salon') || conc.includes('salón') || conc.includes('multa') || conc.includes('interes')) {
          mesEntry.ingresosExt += monto
        } else {
          mesEntry.ingresosOrd += monto
        }
      } else if (m.tipo === 'Egreso') {
        mesEntry.totalEgr += monto
        if (conc.includes('mant') || conc.includes('ascensor') || conc.includes('bomba') || conc.includes('repar') || conc.includes('pint')) {
          mesEntry.egrMant += monto
        } else if (conc.includes('serv') || conc.includes('agua') || conc.includes('luz') || conc.includes('limp') || conc.includes('segur') || conc.includes('gas')) {
          mesEntry.egrOp += monto
        } else {
          mesEntry.egrAdm += monto
        }
      }
    }

    const keysSorted = Array.from(mesesMap.keys()).sort()
    let runningSaldo = 0

    return keysSorted.map((key) => {
      const e = mesesMap.get(key)!
      const y = e.fecha.getFullYear()
      const mIdx = e.fecha.getMonth()
      const saldoIni = runningSaldo
      const neto = e.totalIng - e.totalEgr
      runningSaldo = saldoIni + neto

      return {
        mes: `${nombresMeses[mIdx]} ${y}`,
        mesCorto: nombresMesesCortos[mIdx],
        saldoInicial: saldoIni,
        ingresosOrdinarios: e.ingresosOrd,
        ingresosExtraordinarios: e.ingresosExt,
        totalIngresos: e.totalIng,
        egresosOperativos: e.egrOp,
        egresosMantenimiento: e.egrMant,
        egresosAdministrativos: e.egrAdm,
        totalEgresos: e.totalEgr,
        flujoNeto: neto,
        saldoFinal: runningSaldo
      }
    })
  }, [movimientosCaja])

  const datosFiltradosFlujo = useMemo(() => {
    if (filtroPeriodoGrafico === 'q1') return dataFlujo.slice(0, 3)
    if (filtroPeriodoGrafico === 'q2') return dataFlujo.slice(3, 6)
    if (filtroPeriodoGrafico === 'q3') return dataFlujo.slice(6, 9)
    if (filtroPeriodoGrafico === 'q4') return dataFlujo.slice(9, 12)
    return dataFlujo
  }, [dataFlujo, filtroPeriodoGrafico])

  const totalIngresosFlujo = useMemo(() => datosFiltradosFlujo.reduce((acc, m) => acc + m.totalIngresos, 0), [datosFiltradosFlujo])
  const totalEgresosFlujo = useMemo(() => datosFiltradosFlujo.reduce((acc, m) => acc + m.totalEgresos, 0), [datosFiltradosFlujo])
  const flujoNetoTotalFlujo = totalIngresosFlujo - totalEgresosFlujo
  const saldoFinalPeriodoFlujo = datosFiltradosFlujo[datosFiltradosFlujo.length - 1]?.saldoFinal || 0
  const mesSeleccionadoFlujo = dataFlujo[selectedMesIndex] || dataFlujo[0] || null

  const ingresosSimulados = totalIngresosFlujo * (1 - simulacionMorosidad / 100)
  const egresosSimulados = totalEgresosFlujo + simulacionGastoExtra * datosFiltradosFlujo.length
  const flujoNetoSimulado = ingresosSimulados - egresosSimulados
  const maxIngresoEgreso = Math.max(...dataFlujo.map((d) => Math.max(d.totalIngresos, d.totalEgresos)), 1)

  const categoriasGastoReactivo = useMemo(() => {
    let extraServicios = 0, extraMantenimiento = 0, extraAdministracion = 0

    const egresosCaja = movimientosCaja.filter((m) => !m.anulado && m.tipo === 'Egreso')
    for (const ec of egresosCaja) {
      const conc = (ec.concepto || '').toLowerCase()
      const val = Number(ec.monto || 0)
      if (conc.includes('mant') || conc.includes('ascensor') || conc.includes('bomba') || conc.includes('repar') || conc.includes('pint')) {
        extraMantenimiento += val
      } else if (conc.includes('serv') || conc.includes('agua') || conc.includes('luz') || conc.includes('limp') || conc.includes('segur') || conc.includes('gas')) {
        extraServicios += val
      } else {
        extraAdministracion += val
      }
    }

    const retirosBanco = movimientosBanco.filter((mb) => mb.tipo === 'Retiro')
    for (const rb of retirosBanco) {
      const conc = (rb.concepto || '').toLowerCase()
      const val = Number(rb.monto || 0)
      if (conc.includes('mant') || conc.includes('ascensor') || conc.includes('bomba') || conc.includes('repar') || conc.includes('pint')) {
        extraMantenimiento += val
      } else if (conc.includes('serv') || conc.includes('agua') || conc.includes('luz') || conc.includes('limp') || conc.includes('segur') || conc.includes('gas')) {
        extraServicios += val
      } else {
        extraAdministracion += val
      }
    }

    const montoServicios = Math.round(extraServicios)
    const montoMantenimiento = Math.round(extraMantenimiento)
    const montoAdministracion = Math.round(extraAdministracion)
    const total = montoServicios + montoMantenimiento + montoAdministracion

    if (total === 0) return { total: 0, rubros: [] }

    const pServicios = Number(((montoServicios / total) * 100).toFixed(1))
    const pMantenimiento = Number(((montoMantenimiento / total) * 100).toFixed(1))
    const pAdministracion = Number((100 - pServicios - pMantenimiento).toFixed(1))

    const C = 238.76
    const len1 = (pServicios / 100) * C
    const len2 = (pMantenimiento / 100) * C
    const len3 = (pAdministracion / 100) * C

    return {
      total,
      rubros: [
        { nombre: 'Servicios Básicos & Limpieza', monto: montoServicios, porcentaje: pServicios, color: '#2563eb', darkColor: '#60a5fa', strokeDasharray: `${len1.toFixed(2)} ${C.toFixed(2)}`, strokeDashoffset: '0' },
        { nombre: 'Mantenimiento & Ascensores', monto: montoMantenimiento, porcentaje: pMantenimiento, color: '#f59e0b', darkColor: '#fbbf24', strokeDasharray: `${len2.toFixed(2)} ${C.toFixed(2)}`, strokeDashoffset: `-${len1.toFixed(2)}` },
        { nombre: 'Administración & Suministros', monto: montoAdministracion, porcentaje: pAdministracion, color: '#8b5cf6', darkColor: '#a78bfa', strokeDasharray: `${len3.toFixed(2)} ${C.toFixed(2)}`, strokeDashoffset: `-${(len1 + len2).toFixed(2)}` }
      ]
    }
  }, [movimientosCaja, movimientosBanco])

  const curvaLiquidezReactiva = useMemo(() => {
    const meses = datosFiltradosFlujo
    if (meses.length === 0) return null

    const saldos = meses.map((m) => m.saldoFinal)
    const minSaldo = Math.min(...saldos)
    const maxSaldo = Math.max(...saldos, minSaldo + 1)
    const rango = maxSaldo - minSaldo || 1

    const N = meses.length
    const coords = meses.map((m, idx) => {
      const x = Math.round((idx / Math.max(1, N - 1)) * 500)
      const norm = (m.saldoFinal - minSaldo) / rango
      const y = Math.round(135 - norm * 115)
      return { x, y, saldo: m.saldoFinal, mes: m.mes, mesCorto: m.mesCorto }
    })

    const pathLine = coords.map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x} ${c.y}`).join(' ')
    const pathArea = `${pathLine} L 500 160 L 0 160 Z`

    return { pathLine, pathArea, inicio: coords[0], medio: coords[Math.floor(coords.length / 2)], fin: coords[coords.length - 1] }
  }, [datosFiltradosFlujo])

  const movimientosCajaFiltrados = useMemo(() => {
    return movimientosCaja.filter((m) => {
      const matchTipo = true
      const matchSearch = true
      const matchPeriodo = true
      return matchTipo && matchSearch && matchPeriodo
    })
  }, [movimientosCaja])

  const movimientosBancoFiltrados = useMemo(() => {
    return movimientosBanco
  }, [movimientosBanco])

  const totalesCajaReactivos = useMemo(() => {
    const movsValidosPeriodo = movimientosCajaFiltrados.filter((m) => !m.anulado)
    const ingresosPeriodo = movsValidosPeriodo.filter((m) => m.tipo === 'Ingreso').reduce((acc, m) => acc + Number(m.monto || 0), 0)
    const egresosPeriodo = movsValidosPeriodo.filter((m) => m.tipo === 'Egreso').reduce((acc, m) => acc + Number(m.monto || 0), 0)

    const todosValidos = movimientosCaja.filter((m) => !m.anulado)
    const ingresosHistoricos = todosValidos.filter((m) => m.tipo === 'Ingreso').reduce((acc, m) => acc + Number(m.monto || 0), 0)
    const egresosHistoricos = todosValidos.filter((m) => m.tipo === 'Egreso').reduce((acc, m) => acc + Number(m.monto || 0), 0)

    const saldoInicial = Number(saldoCajaResumen?.saldoInicial ?? 0)
    const disponibleCalculado = saldoInicial + ingresosHistoricos - egresosHistoricos
    const saldoDisponibleActual = saldoCajaResumen?.saldoDisponibleActual !== undefined ? Number(saldoCajaResumen.saldoDisponibleActual) : disponibleCalculado

    return {
      saldoInicial,
      totalIngresos: filtroPeriodoCaja === 'todos' && saldoCajaResumen?.totalIngresos !== undefined ? Number(saldoCajaResumen.totalIngresos) : ingresosPeriodo,
      totalEgresos: filtroPeriodoCaja === 'todos' && saldoCajaResumen?.totalEgresos !== undefined ? Number(saldoCajaResumen.totalEgresos) : egresosPeriodo,
      saldoDisponibleActual
    }
  }, [movimientosCajaFiltrados, movimientosCaja, saldoCajaResumen, filtroPeriodoCaja])

  const totalesBancosReactivos = useMemo(() => {
    const saldoConsolidado = cuentasBancarias.reduce((acc, c) => acc + (Number(c.saldoActual ?? c.saldoCalculado) || 0), 0)
    const totalDepositosConsolidado = cuentasBancarias.reduce((acc, c) => acc + (Number(c.totalDepositos) || 0), 0)
    const totalRetirosConsolidado = cuentasBancarias.reduce((acc, c) => acc + (Number(c.totalRetiros) || 0), 0)

    const cuentaActiva = cuentasBancarias.find((c) => c.idCuenta === cuentaSeleccionadaId)
    const depositosCuenta = saldoCuentaSeleccionada?.totalDepositos !== undefined ? Number(saldoCuentaSeleccionada.totalDepositos) : movimientosBanco.filter((m) => m.tipo === 'Deposito').reduce((acc, m) => acc + Number(m.monto || 0), 0)
    const retirosCuenta = saldoCuentaSeleccionada?.totalRetiros !== undefined ? Number(saldoCuentaSeleccionada.totalRetiros) : movimientosBanco.filter((m) => m.tipo === 'Retiro').reduce((acc, m) => acc + Number(m.monto || 0), 0)
    const saldoInicialCuenta = saldoCuentaSeleccionada?.saldoInicial !== undefined ? Number(saldoCuentaSeleccionada.saldoInicial) : Number(cuentaActiva?.saldoInicial || 0)
    const disponibleCuenta = saldoCuentaSeleccionada?.saldoDisponibleActual !== undefined ? Number(saldoCuentaSeleccionada.saldoDisponibleActual) : saldoInicialCuenta + depositosCuenta - retirosCuenta

    return {
      saldoConsolidado,
      totalDepositosConsolidado,
      totalRetirosConsolidado,
      cuentaActiva: { saldoInicial: saldoInicialCuenta, totalDepositos: depositosCuenta, totalRetiros: retirosCuenta, saldoDisponible: disponibleCuenta }
    }
  }, [cuentasBancarias, cuentaSeleccionadaId, saldoCuentaSeleccionada, movimientosBanco])

  const totalesConsolidados = useMemo(() => {
    const totalIngresos = totalesCajaReactivos.totalIngresos + totalesBancosReactivos.totalDepositosConsolidado
    const totalEgresos = totalesCajaReactivos.totalEgresos + totalesBancosReactivos.totalRetirosConsolidado
    const disponibleTotal = totalesCajaReactivos.saldoDisponibleActual + totalesBancosReactivos.saldoConsolidado
    const flujoNeto = totalIngresos - totalEgresos

    return {
      totalIngresos,
      totalEgresos,
      disponibleTotal,
      flujoNeto,
      disponibleCaja: totalesCajaReactivos.saldoDisponibleActual,
      disponibleBancos: totalesBancosReactivos.saldoConsolidado
    }
  }, [totalesCajaReactivos, totalesBancosReactivos])

  return {
    dataFlujo,
    datosFiltradosFlujo,
    totalIngresosFlujo,
    totalEgresosFlujo,
    flujoNetoTotalFlujo,
    saldoFinalPeriodoFlujo,
    mesSeleccionadoFlujo,
    ingresosSimulados,
    egresosSimulados,
    flujoNetoSimulado,
    maxIngresoEgreso,
    categoriasGastoReactivo,
    curvaLiquidezReactiva,
    movimientosCajaFiltrados,
    movimientosBancoFiltrados,
    totalesCajaReactivos,
    totalesBancosReactivos,
    totalesConsolidados
  }
}
