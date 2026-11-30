// frontend\app\(directorio)\reportes\hooks\useReportes.ts
import { useState, useEffect, useCallback } from 'react'
import { apiFetch } from '@/lib/api'
import { fechaSolo, formatearPeriodoMesAnio } from '@/lib/fecha'
import type { TabVisor, BalanceResponseServer, FlujoCajaResponseServer, MorosoItem, DepartamentoSimple, EstadoCuentaDpto } from '../types'

const NOMBRES_MESES = [
  { mesNumero: '01', nombre: 'Enero', corto: 'Ene' },
  { mesNumero: '02', nombre: 'Febrero', corto: 'Feb' },
  { mesNumero: '03', nombre: 'Marzo', corto: 'Mar' },
  { mesNumero: '04', nombre: 'Abril', corto: 'Abr' },
  { mesNumero: '05', nombre: 'Mayo', corto: 'May' },
  { mesNumero: '06', nombre: 'Junio', corto: 'Jun' },
  { mesNumero: '07', nombre: 'Julio', corto: 'Jul' },
  { mesNumero: '08', nombre: 'Agosto', corto: 'Ago' },
  { mesNumero: '09', nombre: 'Septiembre', corto: 'Sep' },
  { mesNumero: '10', nombre: 'Octubre', corto: 'Oct' },
  { mesNumero: '11', nombre: 'Noviembre', corto: 'Nov' },
  { mesNumero: '12', nombre: 'Diciembre', corto: 'Dic' },
]

export function useReportes() {
  const [activeTab, setActiveTab] = useState<TabVisor>('balance')
  const [selectedYear, setSelectedYear] = useState<number>(() => new Date().getFullYear())
  const [aniosDisponibles, setAniosDisponibles] = useState<number[]>([])
  const [selectedPeriod, setSelectedPeriod] = useState<string>('HOY')
  const [isExportModalOpen, setIsExportModalOpen] = useState<boolean>(false)
  const [isNotificationSent, setIsNotificationSent] = useState<number | null>(null)
  const [sendingWhatsappId, setSendingWhatsappId] = useState<number | null>(null)
  const [whatsappFeedback, setWhatsappFeedback] = useState<{ tipo: 'exito' | 'error'; texto: string } | null>(null)
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [lastSyncTime, setLastSyncTime] = useState<string>('')
  const [isRealData, setIsRealData] = useState<boolean>(false)

  const [balanceAnual, setBalanceAnual] = useState<BalanceResponseServer | null>(null)
  const [balanceMes, setBalanceMes] = useState<BalanceResponseServer | null>(null)
  const [morososList, setMorososList] = useState<MorosoItem[]>([])
  const [totalDeudaMorosos, setTotalDeudaMorosos] = useState<number>(0)
  const [tasaMorosidad, setTasaMorosidad] = useState<number>(0)
  const [flujoCaja, setFlujoCaja] = useState<FlujoCajaResponseServer | null>(null)
  const [departamentos, setDepartamentos] = useState<DepartamentoSimple[]>([])

  const [searchMoroso, setSearchMoroso] = useState<string>('')
  const [filtroSeveridad, setFiltroSeveridad] = useState<'TODOS' | 'AVISO' | 'MORA' | 'CRITICO'>('TODOS')
  const [searchMovimiento, setSearchMovimiento] = useState<string>('')
  const [filtroTipoMov, setFiltroTipoMov] = useState<'TODOS' | 'Ingreso' | 'Egreso'>('TODOS')

  const [selectedDptoId, setSelectedDptoId] = useState<number | null>(null)
  const [estadoCuentaDpto, setEstadoCuentaDpto] = useState<EstadoCuentaDpto | null>(null)
  const [isLoadingDpto, setIsLoadingDpto] = useState<boolean>(false)

  const rangoMesISO = useCallback((claveMes: string) => {
    const [anioStr, mesStr] = claveMes.split('-')
    const anio = parseInt(anioStr, 10)
    const mes = parseInt(mesStr, 10)
    const ultimoDia = new Date(Date.UTC(anio, mes, 0)).getUTCDate()
    const desde = `${anioStr}-${mesStr}-01`
    const hasta = `${anioStr}-${mesStr}-${String(ultimoDia).padStart(2, '0')}`
    return { desde, hasta }
  }, [])

  const aplicarRespuestaMorosos = useCallback((jsonMorosos: any) => {
    if (jsonMorosos && Array.isArray(jsonMorosos.data)) {
      setMorososList(jsonMorosos.data)
      setTotalDeudaMorosos(Number(jsonMorosos.totalDeudaGeneral) || 0)
      setTasaMorosidad(Number(jsonMorosos.tasaMorosidad) || 0)
    }
  }, [])

  const cargarDatos = useCallback(async () => {
    setIsLoading(true)
    let sincronizadoExitoso = false
    try {
      const [resBalance, resMorosos, resFlujo, resDptos] = await Promise.all([
        apiFetch(`/api/v1/reportes/balance?anio=${selectedYear}`),
        apiFetch('/api/v1/expensas/morosos'),
        apiFetch('/api/v1/reportes/flujo-caja'),
        apiFetch('/api/v1/departamentos?limit=100'),
      ])
      if (resBalance.ok) {
        const jsonBalance: BalanceResponseServer = await resBalance.json()
        setBalanceAnual(jsonBalance)
        if (Array.isArray(jsonBalance.aniosDisponibles) && jsonBalance.aniosDisponibles.length > 0) {
          setAniosDisponibles(jsonBalance.aniosDisponibles)
          if (!jsonBalance.aniosDisponibles.includes(selectedYear)) setSelectedYear(jsonBalance.aniosDisponibles[0])
        }
        sincronizadoExitoso = true
      }
      if (resMorosos.ok) {
        const jsonMorosos = await resMorosos.json()
        aplicarRespuestaMorosos(jsonMorosos)
        sincronizadoExitoso = true
      }
      if (resFlujo.ok) {
        const jsonFlujo: FlujoCajaResponseServer = await resFlujo.json()
        setFlujoCaja(jsonFlujo)
        sincronizadoExitoso = true
      }
      if (resDptos.ok) {
        const jsonDptos = await resDptos.json()
        if (jsonDptos.data && Array.isArray(jsonDptos.data)) {
          setDepartamentos(jsonDptos.data)
          if (!selectedDptoId && jsonDptos.data.length > 0) setSelectedDptoId(jsonDptos.data[0].idDepartamento)
          sincronizadoExitoso = true
        }
      }
    } catch (err) {
      console.error('Error cargando reportes financieros:', err)
    } finally {
      setIsRealData(sincronizadoExitoso)
      setLastSyncTime(new Date().toLocaleTimeString('es-BO', { hour: '2-digit', minute: '2-digit', second: '2-digit' }))
      setIsLoading(false)
    }
  }, [selectedYear, selectedDptoId, aplicarRespuestaMorosos])

  useEffect(() => { cargarDatos() }, [cargarDatos])

  useEffect(() => {
    if (!selectedDptoId) return
    let isMounted = true
    const fetchEstadoCuenta = async () => {
      setIsLoadingDpto(true)
      try {
        const res = await apiFetch(`/api/v1/expensas/estado-cuenta/${selectedDptoId}`)
        if (res.ok && isMounted) {
          const json = await res.json()
          if (json && Array.isArray(json.movimientos)) {
            const movsAsc = [...json.movimientos].sort((a: any, b: any) => new Date(a.fecha).getTime() - new Date(b.fecha).getTime())
            let acumulado = 0
            const saldoMap = new Map<string, number>()
            movsAsc.forEach((m: any) => { acumulado += (Number(m.debe) || 0) - (Number(m.haber) || 0); saldoMap.set(m.id, acumulado) })
            const movimientosFormateados = json.movimientos.map((m: any) => ({ ...m, metodoPago: m.metodoPago || m.metodo || null, saldoProgresivo: m.saldoProgresivo !== undefined ? Number(m.saldoProgresivo) : saldoMap.get(m.id) ?? 0 }))
            setEstadoCuentaDpto({ ...json, movimientos: movimientosFormateados })
          } else {
            setEstadoCuentaDpto(json)
          }
        } else if (isMounted) {
          setEstadoCuentaDpto(null)
        }
      } catch {
        if (isMounted) setEstadoCuentaDpto(null)
      } finally {
        if (isMounted) setIsLoadingDpto(false)
      }
    }
    fetchEstadoCuenta()
    return () => { isMounted = false }
  }, [selectedDptoId])

  const actualizarPorPeriodo = useCallback(async () => {
    if (selectedPeriod === 'HOY') {
      setBalanceMes(null)
      const [resMorosos, resFlujo] = await Promise.all([apiFetch('/api/v1/expensas/morosos'), apiFetch('/api/v1/reportes/flujo-caja')])
      if (resMorosos.ok) aplicarRespuestaMorosos(await resMorosos.json())
      if (resFlujo.ok) setFlujoCaja(await resFlujo.json())
      return
    }
    const mesInfo = NOMBRES_MESES.find(n => selectedPeriod.includes(n.nombre))
    if (!mesInfo) return
    const claveMes = `${selectedYear}-${mesInfo.mesNumero}`
    const { desde, hasta } = rangoMesISO(claveMes)
    const mesNumero = parseInt(mesInfo.mesNumero, 10)
    const [resBalanceMes, resMorosos, resFlujo] = await Promise.all([
      apiFetch(`/api/v1/reportes/balance?anio=${selectedYear}&mes=${mesNumero}`),
      apiFetch(`/api/v1/expensas/morosos?fechaCorte=${hasta}`),
      apiFetch(`/api/v1/reportes/flujo-caja?desde=${desde}&hasta=${hasta}`),
    ])
    if (resBalanceMes.ok) setBalanceMes(await resBalanceMes.json())
    if (resMorosos.ok) aplicarRespuestaMorosos(await resMorosos.json())
    if (resFlujo.ok) setFlujoCaja(await resFlujo.json())
  }, [selectedPeriod, selectedYear, rangoMesISO, aplicarRespuestaMorosos])

  useEffect(() => { actualizarPorPeriodo() }, [actualizarPorPeriodo])

  const enviarWhatsappMoroso = async (m: MorosoItem) => {
    setSendingWhatsappId(m.idDepartamento)
    setWhatsappFeedback(null)
    try {
      const res = await apiFetch(`/api/v1/reportes/morosos/${m.idDepartamento}/whatsapp`, { method: 'POST' })
      const json = await res.json().catch(() => ({}))
      if (res.ok) {
        setIsNotificationSent(m.idDepartamento)
        setWhatsappFeedback({ tipo: 'exito', texto: json.message || `Notificación enviada por WhatsApp a ${json.telefono || 'propietario'}.` })
        setTimeout(() => setIsNotificationSent(null), 4000)
      } else {
        setWhatsappFeedback({ tipo: 'error', texto: json.message || 'No se pudo enviar la notificación por WhatsApp.' })
      }
    } catch {
      setWhatsappFeedback({ tipo: 'error', texto: 'Error de conexión al intentar enviar el mensaje de WhatsApp.' })
    } finally {
      setSendingWhatsappId(null)
    }
  }

  const handleVerHistorialDpto = (idDpto: number) => {
    setSelectedDptoId(idDpto)
    setActiveTab('historial_dpto')
  }

  return {
    activeTab, setActiveTab, selectedYear, setSelectedYear, aniosDisponibles, selectedPeriod, setSelectedPeriod,
    isExportModalOpen, setIsExportModalOpen, isNotificationSent, sendingWhatsappId, whatsappFeedback, setWhatsappFeedback,
    isLoading, lastSyncTime, isRealData, balanceAnual, balanceMes, morososList, totalDeudaMorosos,
    tasaMorosidad, flujoCaja, departamentos, searchMoroso, setSearchMoroso, filtroSeveridad, setFiltroSeveridad,
    searchMovimiento, setSearchMovimiento, filtroTipoMov, setFiltroTipoMov, selectedDptoId, setSelectedDptoId,
    estadoCuentaDpto, isLoadingDpto, NOMBRES_MESES, cargarDatos, enviarWhatsappMoroso, handleVerHistorialDpto
  }
}
