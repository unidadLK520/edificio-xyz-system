// frontend\app\(admin)\personal\hooks\useCalculosPersonal.ts
import { useMemo } from 'react'
import type { EmpleadoItem, PagoEmpleadoItem } from '../types'

export function useCalculosPersonal(
  empleados: EmpleadoItem[],
  searchTerm: string,
  filtroCargo: string,
  filtroEstado: string,
  historialPagos: PagoEmpleadoItem[],
  searchPago: string,
  filtroEmpleadoPago: string,
  filtroPeriodoPago: string,
  pagoSalario: number,
  pagoBonificaciones: number,
  pagoAnticipos: number,
  pagoDescuentos: number
) {
  const personalFiltrado = useMemo(() => {
    return empleados.filter((p) => {
      const q = searchTerm.toLowerCase()
      const nombreCompleto = `${p.nombres} ${p.apellidos}`.toLowerCase()
      const matchSearch = nombreCompleto.includes(q) || p.ci.toLowerCase().includes(q) || (p.cargo || '').toLowerCase().includes(q)
      const matchCargo = filtroCargo === 'Todos' || p.cargo === filtroCargo
      const matchEstado = filtroEstado === 'Todos' || (filtroEstado === 'Activo' && p.activo) || (filtroEstado === 'Inactivo' && !p.activo)
      return matchSearch && matchCargo && matchEstado
    })
  }, [empleados, searchTerm, filtroCargo, filtroEstado])

  const pagosFiltrados = useMemo(() => {
    return historialPagos.filter((p) => {
      const q = searchPago.toLowerCase()
      const nombreEmp = p.empleado ? `${p.empleado.nombres} ${p.empleado.apellidos}`.toLowerCase() : ''
      const ciEmp = p.empleado?.ci?.toLowerCase() || ''
      const matchSearch = nombreEmp.includes(q) || ciEmp.includes(q) || p.periodo.includes(q)
      const matchEmpleado = filtroEmpleadoPago === 'Todos' || String(p.idEmpleado) === filtroEmpleadoPago
      const matchPeriodo = !filtroPeriodoPago || p.periodo.startsWith(filtroPeriodoPago)
      return matchSearch && matchEmpleado && matchPeriodo
    })
  }, [historialPagos, searchPago, filtroEmpleadoPago, filtroPeriodoPago])

  const totalStaff = empleados.length
  const empleadosActivos = empleados.filter((p) => p.activo).length
  const masaSalarialBase = empleados.filter((p) => p.activo).reduce((acc, curr) => acc + curr.salarioBase, 0)
  const totalPagosRealizados = empleados.reduce((acc, curr) => acc + (curr._count?.pagos || 0), 0)

  const totalDesembolsadoPagos = useMemo(() => {
    return pagosFiltrados.reduce((acc, p) => {
      const neto = p.salarioPagado + p.bonificaciones - p.anticipos - p.descuentos
      return acc + (neto > 0 ? neto : 0)
    }, 0)
  }, [pagosFiltrados])

  const liquidoPagableCalculado = useMemo(() => {
    const s = Number(pagoSalario) || 0
    const b = Number(pagoBonificaciones) || 0
    const a = Number(pagoAnticipos) || 0
    const d = Number(pagoDescuentos) || 0
    return Math.max(0, s + b - a - d)
  }, [pagoSalario, pagoBonificaciones, pagoAnticipos, pagoDescuentos])

  return { personalFiltrado, pagosFiltrados, totalStaff, empleadosActivos, masaSalarialBase, totalPagosRealizados, totalDesembolsadoPagos, liquidoPagableCalculado }
}
