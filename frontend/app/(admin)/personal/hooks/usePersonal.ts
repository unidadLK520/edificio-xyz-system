// frontend\app\(admin)\personal\hooks\usePersonal.ts
import { useState, useEffect, useCallback } from 'react'
import { apiFetch } from '@/lib/api'
import { fechaSolo, fechaHoraBolivia } from '@/lib/fecha'
import type { EmpleadoItem, PagoEmpleadoItem } from '../types'

export function usePersonal() {
  const [activeTab, setActiveTab] = useState<'planilla' | 'pagos'>('planilla')
  const [empleados, setEmpleados] = useState<EmpleadoItem[]>([])
  const [historialPagos, setHistorialPagos] = useState<PagoEmpleadoItem[]>([])
  const [totalPagosMeta, setTotalPagosMeta] = useState<number>(0)
  const [isHistorialPagosTruncado, setIsHistorialPagosTruncado] = useState(false)
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [isLoadingPagos, setIsLoadingPagos] = useState<boolean>(false)
  const [apiError, setApiError] = useState<string | null>(null)
  const [toastMessage, setToastMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const [searchTerm, setSearchTerm] = useState('')
  const [filtroCargo, setFiltroCargo] = useState('Todos')
  const [filtroEstado, setFiltroEstado] = useState('Todos')
  const [filtroAnioPago, setFiltroAnioPago] = useState<string>(() => String(new Date().getFullYear()))
  const [filtroEmpleadoPago, setFiltroEmpleadoPago] = useState<string>('Todos')
  const [searchPago, setSearchPago] = useState('')
  const [filtroPeriodoPago, setFiltroPeriodoPago] = useState('')

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isPagoModalOpen, setIsPagoModalOpen] = useState(false)
  const [selectedEmpleadoDetalle, setSelectedEmpleadoDetalle] = useState<(EmpleadoItem & { pagos?: PagoEmpleadoItem[] }) | null>(null)
  const [empleadoParaEditar, setEmpleadoParaEditar] = useState<EmpleadoItem | null>(null)
  const [empleadoParaPagar, setEmpleadoParaPagar] = useState<EmpleadoItem | null>(null)
  const [selectedBoletaPago, setSelectedBoletaPago] = useState<PagoEmpleadoItem | null>(null)
  const [isSalarioModalOpen, setIsSalarioModalOpen] = useState(false)
  const [empleadoParaSalario, setEmpleadoParaSalario] = useState<EmpleadoItem | null>(null)
  const [isConceptosModalOpen, setIsConceptosModalOpen] = useState(false)
  const [empleadoParaConceptos, setEmpleadoParaConceptos] = useState<EmpleadoItem | null>(null)
  const [isLoadingKardex, setIsLoadingKardex] = useState(false)
  const [totalKardexPagos, setTotalKardexPagos] = useState<number>(0)

  const [createModalError, setCreateModalError] = useState<string | null>(null)
  const [editModalError, setEditModalError] = useState<string | null>(null)
  const [pagoModalError, setPagoModalError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [nuevoNombres, setNuevoNombres] = useState('')
  const [nuevoApellidos, setNuevoApellidos] = useState('')
  const [nuevoCi, setNuevoCi] = useState('')
  const [nuevoCargo, setNuevoCargo] = useState('Conserje')
  const [nuevoSalarioBase, setNuevoSalarioBase] = useState<number | ''>('')
  const [nuevoFechaIngreso, setNuevoFechaIngreso] = useState<string>(fechaSolo(new Date()))

  const [editNombres, setEditNombres] = useState('')
  const [editApellidos, setEditApellidos] = useState('')
  const [editCi, setEditCi] = useState('')
  const [editCargo, setEditCargo] = useState('')
  const [editFechaIngreso, setEditFechaIngreso] = useState('')
  const [editActivo, setEditActivo] = useState(true)

  const [pagoPeriodoMes, setPagoPeriodoMes] = useState<string>(() => {
    const d = new Date()
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
  })
  const [pagoSalario, setPagoSalario] = useState<number>(0)
  const [pagoAnticipos, setPagoAnticipos] = useState<number>(0)
  const [pagoBonificaciones, setPagoBonificaciones] = useState<number>(0)
  const [pagoDescuentos, setPagoDescuentos] = useState<number>(0)

  const [sugerenciasCargando, setSugerenciasCargando] = useState(false)
  const [sugerenciasBono, setSugerenciasBono] = useState<{ total: number; items: any[] }>({ total: 0, items: [] })
  const [sugerenciasAnticipo, setSugerenciasAnticipo] = useState<{ total: number; items: any[] }>({ total: 0, items: [] })
  const [sugerenciasDescuento, setSugerenciasDescuento] = useState<{ total: number; items: any[] }>({ total: 0, items: [] })

  const showToast = (type: 'success' | 'error', text: string) => {
    setToastMessage({ type, text })
    setTimeout(() => setToastMessage(null), 4500)
  }

  const fetchEmpleados = useCallback(async () => {
    setIsLoading(true)
    setApiError(null)
    try {
      const res = await apiFetch('/api/v1/personal?limit=100')
      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}))
        const msg = errJson.message || 'Error al conectar con el servidor de personal.'
        setApiError(msg)
        setEmpleados([])
        return
      }
      const json = await res.json()
      const rawList = Array.isArray(json.data) ? json.data : Array.isArray(json) ? json : []
      const mapped: EmpleadoItem[] = rawList.map((emp: any) => ({
        idEmpleado: Number(emp.idEmpleado),
        nombres: emp.nombres || '',
        apellidos: emp.apellidos || '',
        ci: emp.ci || '',
        cargo: emp.cargo || 'General',
        salarioBase: Number(emp.salarioBase || 0),
        fechaIngreso: fechaSolo(emp.fechaIngreso),
        activo: emp.activo !== undefined ? Boolean(emp.activo) : true,
        _count: emp._count || { pagos: 0 }
      }))
      setEmpleados(mapped)
    } catch (err: any) {
      console.error('Error al cargar personal:', err)
      setApiError(err?.message || 'Error de conexión con el servidor.')
      setEmpleados([])
    } finally {
      setIsLoading(false)
    }
  }, [])

  const fetchHistorialPagos = useCallback(async (anio?: string) => {
    setIsLoadingPagos(true)
    try {
      const year = anio || filtroAnioPago
      const query = year ? `&anio=${year}` : ''
      const res = await apiFetch(`/api/v1/personal/pagos?limit=200${query}`)
      if (!res.ok) {
        console.error('Error al cargar historial consolidado de pagos.')
        return
      }
      const json = await res.json()
      const rawList = Array.isArray(json.data) ? json.data : []
      const mapped: PagoEmpleadoItem[] = rawList.map((p: any) => ({
        idPagoEmpleado: Number(p.idPagoEmpleado),
        idEmpleado: Number(p.idEmpleado),
        periodo: fechaSolo(p.periodo),
        salarioPagado: Number(p.salarioPagado || 0),
        anticipos: Number(p.anticipos || 0),
        bonificaciones: Number(p.bonificaciones || 0),
        descuentos: Number(p.descuentos || 0),
        fechaPago: p.fechaPago,
        idMovimiento: p.idMovimiento,
        empleado: p.empleado ? { idEmpleado: p.empleado.idEmpleado, nombres: p.empleado.nombres || '', apellidos: p.empleado.apellidos || '', ci: p.empleado.ci, cargo: p.empleado.cargo } : undefined,
        movimiento: p.movimiento
      }))
      setHistorialPagos(mapped)
      const total = Number(json.meta?.total ?? mapped.length)
      const limit = Number(json.meta?.limit ?? 200)
      setTotalPagosMeta(total)
      setIsHistorialPagosTruncado(total > limit)
    } catch (err) {
      console.error('Error al cargar historial consolidado de pagos:', err)
    } finally {
      setIsLoadingPagos(false)
    }
  }, [filtroAnioPago])

  useEffect(() => { fetchEmpleados() }, [fetchEmpleados])
  useEffect(() => { fetchHistorialPagos(filtroAnioPago) }, [filtroAnioPago, fetchHistorialPagos])

  const cargarSugerenciasPago = useCallback(async (idEmp: number, periodoMes: string) => {
    setSugerenciasCargando(true)
    const periodoExacto = `${periodoMes}-01`
    const anio = periodoMes.slice(0, 4)
    try {
      const [resBonos, resDescuentos, resAnticipos] = await Promise.all([
        apiFetch(`/api/v1/personal/${idEmp}/bonificaciones?periodo=${periodoExacto}&limit=50`),
        apiFetch(`/api/v1/personal/${idEmp}/descuentos?periodo=${periodoExacto}&limit=50`),
        apiFetch(`/api/v1/personal/${idEmp}/anticipos?anio=${anio}&limit=50`)
      ])
      let bonosList: any[] = []
      if (resBonos.ok) { const jsonB = await resBonos.json(); bonosList = Array.isArray(jsonB.data) ? jsonB.data : [] }
      let descuentosList: any[] = []
      if (resDescuentos.ok) { const jsonD = await resDescuentos.json(); descuentosList = Array.isArray(jsonD.data) ? jsonD.data : [] }
      let anticiposList: any[] = []
      if (resAnticipos.ok) { const jsonA = await resAnticipos.json(); const rawA = Array.isArray(jsonA.data) ? jsonA.data : []; anticiposList = rawA.filter((a: any) => fechaSolo(a.fecha).startsWith(periodoMes)) }
      const totalBono = bonosList.reduce((acc, b) => acc + Number(b.monto || 0), 0)
      const totalDescuento = descuentosList.reduce((acc, d) => acc + Number(d.monto || 0), 0)
      const totalAnticipo = anticiposList.reduce((acc, a) => acc + Number(a.monto || 0), 0)
      setSugerenciasBono({ total: totalBono, items: bonosList })
      setSugerenciasDescuento({ total: totalDescuento, items: descuentosList })
      setSugerenciasAnticipo({ total: totalAnticipo, items: anticiposList })
    } catch (err) {
      console.error('Error al consultar sugerencias de conceptos:', err)
      setSugerenciasBono({ total: 0, items: [] })
      setSugerenciasDescuento({ total: 0, items: [] })
      setSugerenciasAnticipo({ total: 0, items: [] })
    } finally {
      setSugerenciasCargando(false)
    }
  }, [])

  const handleOpenPagoModal = (emp?: EmpleadoItem) => {
    const targetEmp = emp || empleados.find((e) => e.activo) || empleados[0]
    if (!targetEmp) { showToast('error', 'No hay empleados registrados para procesar pagos.'); return }
    setEmpleadoParaPagar(targetEmp)
    setPagoSalario(targetEmp.salarioBase)
    setPagoAnticipos(0)
    setPagoBonificaciones(0)
    setPagoDescuentos(0)
    setPagoModalError(null)
    setIsPagoModalOpen(true)
    cargarSugerenciasPago(targetEmp.idEmpleado, pagoPeriodoMes)
  }

  const handleRegistrarPagoSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!empleadoParaPagar) return
    setPagoModalError(null)
    if (Number(pagoSalario) <= 0) { setPagoModalError('El salario pagado debe ser mayor a 0 Bs.'); return }
    if (!pagoPeriodoMes) { setPagoModalError('Debe seleccionar el período de la planilla.'); return }
    const periodoNormalizado = `${pagoPeriodoMes}-01`
    setIsSubmitting(true)
    try {
      const res = await apiFetch(`/api/v1/personal/${empleadoParaPagar.idEmpleado}/pagos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ periodo: periodoNormalizado, salarioPagado: Number(pagoSalario), anticipos: Number(pagoAnticipos || 0), bonificaciones: Number(pagoBonificaciones || 0), descuentos: Number(pagoDescuentos || 0) })
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        let msg = data.message || data.error || 'Error al registrar el pago de sueldo.'
        if (data.details) {
          const detailStr = Object.entries(data.details).map(([k, v]: [string, any]) => `${k}: ${Array.isArray(v) ? v.join(', ') : v}`).join(' | ')
          msg = `${msg} (${detailStr})`
        }
        setPagoModalError(msg)
        return
      }
      showToast('success', `¡Pago de sueldo registrado exitosamente para ${empleadoParaPagar.nombres} ${empleadoParaPagar.apellidos}!`)
      setIsPagoModalOpen(false)
      setEmpleadoParaPagar(null)
      await fetchEmpleados()
      await fetchHistorialPagos(filtroAnioPago)
    } catch (err: any) {
      setPagoModalError(err?.message || 'Error de conexión al registrar el pago.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleVerDetalleEmpleado = async (emp: EmpleadoItem) => {
    setSelectedEmpleadoDetalle(emp)
    setIsLoadingKardex(true)
    try {
      const [resDetalle, resPagos] = await Promise.all([apiFetch(`/api/v1/personal/${emp.idEmpleado}`), apiFetch(`/api/v1/personal/${emp.idEmpleado}/pagos?limit=50`)])
      let empData: EmpleadoItem = emp
      if (resDetalle.ok) {
        const jsonDetalle = await resDetalle.json()
        empData = { idEmpleado: Number(jsonDetalle.idEmpleado), nombres: jsonDetalle.nombres || '', apellidos: jsonDetalle.apellidos || '', ci: jsonDetalle.ci || '', cargo: jsonDetalle.cargo || 'General', salarioBase: Number(jsonDetalle.salarioBase || 0), fechaIngreso: fechaSolo(jsonDetalle.fechaIngreso), activo: jsonDetalle.activo !== undefined ? Boolean(jsonDetalle.activo) : true, _count: jsonDetalle._count || emp._count }
      }
      let kardexPagos: PagoEmpleadoItem[] = []
      if (resPagos.ok) {
        const jsonPagos = await resPagos.json()
        const rawPagos = Array.isArray(jsonPagos.data) ? jsonPagos.data : []
        setTotalKardexPagos(Number(jsonPagos.meta?.total ?? rawPagos.length))
        kardexPagos = rawPagos.map((p: any) => ({ idPagoEmpleado: Number(p.idPagoEmpleado), idEmpleado: Number(emp.idEmpleado), periodo: fechaSolo(p.periodo), salarioPagado: Number(p.salarioPagado || 0), anticipos: Number(p.anticipos || 0), bonificaciones: Number(p.bonificaciones || 0), descuentos: Number(p.descuentos || 0), fechaPago: p.fechaPago, idMovimiento: p.idMovimiento, empleado: { idEmpleado: emp.idEmpleado, nombres: emp.nombres, apellidos: emp.apellidos, ci: emp.ci, cargo: emp.cargo }, movimiento: p.movimiento }))
      }
      setSelectedEmpleadoDetalle({ ...empData, pagos: kardexPagos })
    } catch (err) {
      console.error('Error al cargar kardex de pagos:', err)
      setSelectedEmpleadoDetalle(emp)
    } finally {
      setIsLoadingKardex(false)
    }
  }

  const handleOpenSalarioModal = (emp: EmpleadoItem) => {
    setEmpleadoParaSalario(emp)
    setIsSalarioModalOpen(true)
  }

  const handleSalarioSuccess = (nuevoSalario: number, mensaje: string) => {
    showToast('success', mensaje)
    fetchEmpleados()
    if (selectedEmpleadoDetalle && empleadoParaSalario && selectedEmpleadoDetalle.idEmpleado === empleadoParaSalario.idEmpleado) {
      setSelectedEmpleadoDetalle((prev) => (prev ? { ...prev, salarioBase: nuevoSalario } : null))
    }
  }

  const handleOpenConceptosModal = (emp: EmpleadoItem) => {
    setEmpleadoParaConceptos(emp)
    setIsConceptosModalOpen(true)
  }

  const handleOpenEditModal = (emp: EmpleadoItem) => {
    setEmpleadoParaEditar(emp)
    setEditNombres(emp.nombres)
    setEditApellidos(emp.apellidos)
    setEditCi(emp.ci)
    setEditCargo(emp.cargo || '')
    setEditFechaIngreso(emp.fechaIngreso)
    setEditActivo(emp.activo)
    setEditModalError(null)
    setIsEditModalOpen(true)
  }

  const handleEditarEmpleadoSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!empleadoParaEditar) return
    setEditModalError(null)
    if (!editNombres.trim() || !editApellidos.trim()) { setEditModalError('Nombres y apellidos son obligatorios.'); return }
    if (!editCi.trim()) { setEditModalError('El CI es obligatorio.'); return }
    setIsSubmitting(true)
    try {
      const res = await apiFetch(`/api/v1/personal/${empleadoParaEditar.idEmpleado}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombres: editNombres.trim(), apellidos: editApellidos.trim(), ci: editCi.trim(), cargo: editCargo.trim() || undefined, fechaIngreso: editFechaIngreso, activo: editActivo })
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        let msg = data.message || data.error || 'Error al actualizar empleado.'
        if (data.details) {
          const detailStr = Object.entries(data.details).map(([k, v]: [string, any]) => `${k}: ${Array.isArray(v) ? v.join(', ') : v}`).join(' | ')
          msg = `${msg} (${detailStr})`
        }
        setEditModalError(msg)
        return
      }
      showToast('success', '¡Datos del colaborador actualizados correctamente!')
      setIsEditModalOpen(false)
      setEmpleadoParaEditar(null)
      await fetchEmpleados()
    } catch (err: any) {
      setEditModalError(err?.message || 'Error de conexión al actualizar.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCrearEmpleadoSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setCreateModalError(null)
    if (!nuevoNombres.trim() || !nuevoApellidos.trim()) { setCreateModalError('Nombres y apellidos son obligatorios.'); return }
    if (!nuevoCi.trim()) { setCreateModalError('El CI es obligatorio.'); return }
    if (nuevoSalarioBase === '' || Number(nuevoSalarioBase) <= 0) { setCreateModalError('El salario base es obligatorio y debe ser mayor a 0 Bs.'); return }
    if (!nuevoFechaIngreso) { setCreateModalError('La fecha de ingreso es obligatoria.'); return }
    setIsSubmitting(true)
    try {
      const res = await apiFetch('/api/v1/personal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombres: nuevoNombres.trim(), apellidos: nuevoApellidos.trim(), ci: nuevoCi.trim(), cargo: nuevoCargo.trim() || undefined, salarioBase: Number(nuevoSalarioBase), fechaIngreso: nuevoFechaIngreso, activo: true })
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        let msg = data.message || data.error || 'Error al registrar colaborador.'
        if (data.details) {
          const detailStr = Object.entries(data.details).map(([k, v]: [string, any]) => `${k}: ${Array.isArray(v) ? v.join(', ') : v}`).join(' | ')
          msg = `${msg} (${detailStr})`
        }
        setCreateModalError(msg)
        return
      }
      showToast('success', `¡Empleado "${nuevoNombres} ${nuevoApellidos}" registrado exitosamente en la planilla!`)
      setIsCreateModalOpen(false)
      setNuevoNombres('')
      setNuevoApellidos('')
      setNuevoCi('')
      setNuevoSalarioBase('')
      setNuevoFechaIngreso(fechaSolo(new Date()))
      await fetchEmpleados()
    } catch (err: any) {
      setCreateModalError(err?.message || 'Error de conexión al guardar el registro.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return {
    activeTab, setActiveTab, empleados, historialPagos, totalPagosMeta, isHistorialPagosTruncado, isLoading, isLoadingPagos, apiError, toastMessage,
    searchTerm, setSearchTerm, filtroCargo, setFiltroCargo, filtroEstado, setFiltroEstado, filtroAnioPago, setFiltroAnioPago, filtroEmpleadoPago, setFiltroEmpleadoPago, searchPago, setSearchPago, filtroPeriodoPago, setFiltroPeriodoPago,
    isCreateModalOpen, setIsCreateModalOpen, isEditModalOpen, setIsEditModalOpen, isPagoModalOpen, setIsPagoModalOpen, selectedEmpleadoDetalle, setSelectedEmpleadoDetalle, empleadoParaEditar, empleadoParaPagar, selectedBoletaPago, setSelectedBoletaPago, isSalarioModalOpen, setIsSalarioModalOpen, empleadoParaSalario, isConceptosModalOpen, setIsConceptosModalOpen, empleadoParaConceptos, isLoadingKardex, totalKardexPagos,
    createModalError, setCreateModalError, editModalError, setEditModalError, pagoModalError, setPagoModalError, isSubmitting, setIsSubmitting,
    nuevoNombres, setNuevoNombres, nuevoApellidos, setNuevoApellidos, nuevoCi, setNuevoCi, nuevoCargo, setNuevoCargo, nuevoSalarioBase, setNuevoSalarioBase, nuevoFechaIngreso, setNuevoFechaIngreso,
    editNombres, setEditNombres, editApellidos, setEditApellidos, editCi, setEditCi, editCargo, setEditCargo, editFechaIngreso, setEditFechaIngreso, editActivo, setEditActivo,
    pagoPeriodoMes, setPagoPeriodoMes, pagoSalario, setPagoSalario, pagoAnticipos, setPagoAnticipos, pagoBonificaciones, setPagoBonificaciones, pagoDescuentos, setPagoDescuentos,
    sugerenciasCargando, sugerenciasBono, sugerenciasAnticipo, sugerenciasDescuento,
    showToast, cargarSugerenciasPago, fetchEmpleados, fetchHistorialPagos, handleOpenPagoModal, handleRegistrarPagoSubmit, handleVerDetalleEmpleado, handleOpenSalarioModal, handleSalarioSuccess, handleOpenConceptosModal, handleOpenEditModal, handleEditarEmpleadoSubmit, handleCrearEmpleadoSubmit
  }
}
