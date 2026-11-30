// frontend\app\(directorio)\reportes\hooks\useCalculosReportes.ts
import { useMemo } from 'react'
import type { BalanceResponseServer, FlujoCajaResponseServer, MorosoItem } from '../types'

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

export interface CategoriaGasto { nombre: string; monto: number; porcentaje: number; color: string; textClass: string }
export interface CategoriaIngreso { nombre: string; monto: number; porcentaje: number; color: string }

export function useCalculosReportes(
  balanceAnual: BalanceResponseServer | null,
  balanceMes: BalanceResponseServer | null,
  selectedPeriod: string,
  selectedYear: number,
  flujoCaja: FlujoCajaResponseServer | null,
  morososList: MorosoItem[],
  searchMoroso: string,
  filtroSeveridad: 'TODOS' | 'AVISO' | 'MORA' | 'CRITICO',
  searchMovimiento: string,
  filtroTipoMov: 'TODOS' | 'Ingreso' | 'Egreso',
  NOMBRES_MESES: any[]
) {
  const mesesBalance = useMemo<MesFinanciero[]>(() => {
    const mesesMap = new Map<number, { ingresos: number; egresos: number; resultado: number }>()
    for (const m of balanceAnual?.meses || []) mesesMap.set(m.mes, m)
    return NOMBRES_MESES.map((info, idx) => {
      const mesNum = idx + 1
      const srv = mesesMap.get(mesNum)
      const ingresos = srv ? Number(srv.ingresos) || 0 : 0
      const egresos = srv ? Number(srv.egresos) || 0 : 0
      const balance = srv ? Number(srv.resultado) || 0 : 0
      return { mes: `${info.nombre} ${selectedYear}`, mesCorto: info.corto, mesNumero: mesNum, anio: selectedYear, claveMes: `${selectedYear}-${info.mesNumero}`, ingresos, egresos, balance }
    })
  }, [balanceAnual, selectedYear, NOMBRES_MESES])

  const periodoSeleccionadoInfo = useMemo(() => selectedPeriod === 'HOY' ? null : mesesBalance.find(d => d.mes === selectedPeriod) || null, [mesesBalance, selectedPeriod])
  const balanceActivo = selectedPeriod === 'HOY' ? balanceAnual : balanceMes

  const currentPeriodData = useMemo(() => {
    if (selectedPeriod === 'HOY') return { mes: `Gestión ${selectedYear} (Total acumulado)`, mesCorto: `Gestión ${selectedYear}`, ingresos: Number(balanceAnual?.ingresos?.total) || 0, egresos: Number(balanceAnual?.egresos?.total) || 0, balance: Number(balanceAnual?.resultado) || 0 }
    return { mes: periodoSeleccionadoInfo?.mes || selectedPeriod, mesCorto: periodoSeleccionadoInfo?.mesCorto || selectedPeriod.slice(0, 3), ingresos: Number(balanceMes?.ingresos?.total) || 0, egresos: Number(balanceMes?.egresos?.total) || 0, balance: Number(balanceMes?.resultado) || 0 }
  }, [selectedPeriod, selectedYear, balanceAnual, balanceMes, periodoSeleccionadoInfo])

  const totalIngresosAnual = Number(balanceAnual?.ingresos?.total) || 0
  const totalEgresosAnual = Number(balanceAnual?.egresos?.total) || 0
  const superavitAnual = Number(balanceAnual?.resultado) || 0

  const categoriasGasto = useMemo<CategoriaGasto[]>(() => {
    const porCat = balanceActivo?.egresos?.porCategoria || []
    const totalEgresos = Number(balanceActivo?.egresos?.total) || 0
    const estilos = [{ color: 'bg-indigo-600', textClass: 'text-indigo-600' }, { color: 'bg-blue-600', textClass: 'text-blue-600' }, { color: 'bg-emerald-600', textClass: 'text-emerald-600' }, { color: 'bg-amber-600', textClass: 'text-amber-600' }, { color: 'bg-teal-600', textClass: 'text-teal-600' }, { color: 'bg-purple-600', textClass: 'text-purple-600' }, { color: 'bg-rose-600', textClass: 'text-rose-600' }]
    return porCat.map((cat, idx) => {
      const estilo = estilos[idx % estilos.length]
      const monto = Number(cat.total) || 0
      const porcentaje = totalEgresos > 0 ? Math.round((monto / totalEgresos) * 1000) / 10 : 0
      return { nombre: cat.nombre, monto, porcentaje, color: estilo.color, textClass: estilo.textClass }
    })
  }, [balanceActivo])

  const categoriasIngreso = useMemo<CategoriaIngreso[]>(() => {
    const porCat = balanceActivo?.ingresos?.porCategoria || []
    const totalIngresos = Number(balanceActivo?.ingresos?.total) || 0
    const colores = ['bg-emerald-600', 'bg-blue-600', 'bg-indigo-600', 'bg-purple-600', 'bg-teal-600', 'bg-amber-600']
    return porCat.map((cat, idx) => {
      const color = colores[idx % colores.length]
      const monto = Number(cat.total) || 0
      const porcentaje = totalIngresos > 0 ? Math.round((monto / totalIngresos) * 1000) / 10 : 0
      return { nombre: cat.nombre, monto, porcentaje, color }
    })
  }, [balanceActivo])

  const cuentasFlujo = flujoCaja?.cuentas || []
  const saldoBancoTotal = useMemo(() => cuentasFlujo.reduce((acc, c) => acc + (Number(c.saldo) || 0), 0), [cuentasFlujo])
  const saldoCajaChica = Number(flujoCaja?.saldoFinal) || 0
  const liquidezTotal = saldoBancoTotal + saldoCajaChica

  const contadoresMorosos = useMemo(() => {
    let aviso = 0, mora = 0, critico = 0
    for (const m of morososList) {
      const d = Number(m.diasAtraso) || 0
      if (d >= 1 && d <= 30) aviso++
      else if (d >= 31 && d <= 90) mora++
      else if (d > 90) critico++
    }
    return { aviso, mora, critico }
  }, [morososList])

  const morososFiltrados = useMemo(() => {
    return morososList.filter((m) => {
      const d = Number(m.diasAtraso) || 0
      const cumpleFiltroSeveridad = filtroSeveridad === 'TODOS' || (filtroSeveridad === 'AVISO' && d >= 1 && d <= 30) || (filtroSeveridad === 'MORA' && d >= 31 && d <= 90) || (filtroSeveridad === 'CRITICO' && d > 90)
      if (!cumpleFiltroSeveridad) return false
      if (!searchMoroso.trim()) return true
      const s = searchMoroso.toLowerCase()
      const nomCompleto = `${m.propietario?.nombres || ''} ${m.propietario?.apellidos || ''}`.toLowerCase()
      return m.numero.toLowerCase().includes(s) || nomCompleto.includes(s) || (m.propietario?.telefono || '').includes(s)
    })
  }, [morososList, searchMoroso, filtroSeveridad])

  const movimientosFiltrados = useMemo(() => {
    return (flujoCaja?.movimientos || []).filter((mov) => {
      if (filtroTipoMov !== 'TODOS' && mov.tipo !== filtroTipoMov) return false
      if (!searchMovimiento.trim()) return true
      return mov.concepto.toLowerCase().includes(searchMovimiento.toLowerCase())
    })
  }, [flujoCaja, filtroTipoMov, searchMovimiento])

  const maxValGrafico = useMemo(() => Math.max(1000, ...mesesBalance.map(m => Math.max(m.ingresos, m.egresos))), [mesesBalance])

  return { mesesBalance, periodoSeleccionadoInfo, balanceActivo, currentPeriodData, totalIngresosAnual, totalEgresosAnual, superavitAnual, categoriasGasto, categoriasIngreso, cuentasFlujo, saldoBancoTotal, saldoCajaChica, liquidezTotal, contadoresMorosos, morososFiltrados, movimientosFiltrados, maxValGrafico }
}
