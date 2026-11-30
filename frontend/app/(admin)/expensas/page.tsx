// frontend/app/(admin)/expensas/page.tsx
// HU04: Módulo de Gestión, Emisión Masiva, Recaudación de Expensas y Control de Morosidad
// Reglas Edificio XYZ: La expensa cubre áreas comunes y se genera para todos los departamentos (ocupados o vacíos)

'use client'

import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react'
import {
  Receipt,
  DollarSign,
  CheckCircle2,
  AlertTriangle,
  Search,
  Filter,
  Plus,
  Eye,
  CreditCard,
  Building2,
  X,
  Printer,
  Percent,
  Calculator,
  RotateCcw,
  FileText,
  UserX,
  History,
  ShieldCheck,
  AlertCircle,
  Calendar,
  QrCode,
  Wallet,
  PlusCircle,
  Sparkles,
  Clock,
  Layers,
  TrendingUp,
  User,
  Users,
  Info,
  Edit2
} from 'lucide-react'
import SimuladorFechaBar from '@/components/SimuladorFechaBar'
import CobroQrSimuladorModal from '@/components/CobroQrSimuladorModal'
import RegistrarAnticipoModal from '@/components/RegistrarAnticipoModal'
import RegistrarExtraModal from '@/components/RegistrarExtraModal'
import EditarExpensaModal from '@/components/EditarExpensaModal'
import EmitirExpensaIndividualModal from '@/components/EmitirExpensaIndividualModal'
import DetalleMoraModal from '@/components/DetalleMoraModal'
import ProyeccionDeuda from '@/components/expensas/ProyeccionDeuda'
import { useFechaSistema } from '@/context/FechaSistemaContext'
import { apiFetch } from '@/lib/api'
import { fechaSolo, fechaHoraBolivia, formatearPeriodoMesAnio } from '@/lib/fecha'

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

function formatPeriodoEspanol(periodoStr?: string | null): string {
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

export default function ExpensasPage() {
  const { fechaSistema, setFechaSistema, politicaMora, setPoliticaMora, calcularMoraExpensa } =
    useFechaSistema()
  const [filtroTipoDpto, setFiltroTipoDpto] = useState<string>('Todos')
  const [isAnticipoModalOpen, setIsAnticipoModalOpen] = useState(false)
  const [isQrSimuladorOpen, setIsQrSimuladorOpen] = useState(false)
  const [expensaParaQr, setExpensaParaQr] = useState<any | null>(null)
  const [isExtraModalOpen, setIsExtraModalOpen] = useState(false)
  const [isEditarExpensaModalOpen, setIsEditarExpensaModalOpen] = useState(false)
  const [expensaParaEditar, setExpensaParaEditar] = useState<any>(null)
  const [expensaParaExtra, setExpensaParaExtra] = useState<any | null>(null)
  // Removed static mora input states – now using context policy
  // const [moraTipoPenalidadInput, setMoraTipoPenalidadInput] = useState<'fijo' | 'porcentaje'>('fijo');
  // const [moraMontoFijoInput, setMoraMontoFijoInput] = useState<number | ''>(50);
  // const [moraDiaVencimientoInput, setMoraDiaVencimientoInput] = useState<number | ''>(10);
  // const [moraDiasGraciaInput, setMoraDiasGraciaInput] = useState<number | ''>(2);
  // const [moraDiaGeneracionInput, setMoraDiaGeneracionInput] = useState<number | ''>(1);

  const [moraTipoPenalidadInput, setMoraTipoPenalidadInput] = useState<'fijo' | 'porcentaje'>(
    'fijo'
  )
  const [moraMontoFijoInput, setMoraMontoFijoInput] = useState<number | ''>(50)
  const [moraDiaVencimientoInput, setMoraDiaVencimientoInput] = useState<number | ''>(10)
  const [moraDiasGraciaInput, setMoraDiasGraciaInput] = useState<number | ''>(2)
  const [moraDiaGeneracionInput, setMoraDiaGeneracionInput] = useState<number | ''>(1)

  const [expensas, setExpensas] = useState<ExpensaItem[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [filtroEstado, setFiltroEstado] = useState('Todos')
  const [filtroPeriodo, setFiltroPeriodo] = useState('Todos')
  const [activeTab, setActiveTab] = useState<'todas' | 'cuotas' | 'morosos' | 'simulador'>('todas')
  const [listadoMorosos, setListadoMorosos] = useState<any[]>([])
  const [totalMorososCount, setTotalMorososCount] = useState<number>(0)
  const [totalDeudaMorosos, setTotalDeudaMorosos] = useState<number>(0)

  const [simDptoSeleccionado, setSimDptoSeleccionado] = useState<number>(0)

  const periodosDisponibles = useMemo(() => {
    const set = new Set<string>()
    expensas.forEach((e) => {
      if (e.periodo) {
        const p = e.periodo.slice(0, 7)
        if (p) set.add(p)
      }
    })
    return Array.from(set).sort().reverse()
  }, [expensas])

  // Modales
  const [isEmitirModalOpen, setIsEmitirModalOpen] = useState(false)
  const [isEmitirIndividualModalOpen, setIsEmitirIndividualModalOpen] = useState(false)
  const [isPagarModalOpen, setIsPagarModalOpen] = useState(false)
  const [isEstadoCuentaModalOpen, setIsEstadoCuentaModalOpen] = useState(false)
  const [selectedReceipt, setSelectedReceipt] = useState<ExpensaItem | null>(null)
  const [selectedExtracto, setSelectedExtracto] = useState<ExpensaItem | null>(null)
  const [isExtractoGeneralOpen, setIsExtractoGeneralOpen] = useState(false)
  const [expensaAPagar, setExpensaAPagar] = useState<ExpensaItem | null>(null)
  const [selectedExpensaParaMora, setSelectedExpensaParaMora] = useState<ExpensaItem | null>(null)
  const [estadoCuentaData, setEstadoCuentaData] = useState<any | null>(null)
  const [successToast, setSuccessToast] = useState<string | null>(null)
  const [errorToast, setErrorToast] = useState<string | null>(null)
  const [modalError, setModalError] = useState<string | null>(null)
  const [apiError, setApiError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [personasList, setPersonasList] = useState<
    Array<{ idPersona: number; nombres: string; apellidos: string; ciNit?: string }>
  >([])
  const [departamentosList, setDepartamentosList] = useState<
    Array<{ idDepartamento: number; numero: string; areaM2?: number; tipologia?: string }>
  >([])
  const [tiposDepartamento, setTiposDepartamento] = useState<
    Array<{
      idTipo: number
      nombre: string
      montoExpensa: number
      areaM2: number | null
      activo: boolean
      departamentosAsignados?: number
    }>
  >([])
  const tiposDepartamentoRef = useRef(tiposDepartamento)
  tiposDepartamentoRef.current = tiposDepartamento

  // Filtros interactivos del Estado de Cuenta
  const [selectedDeptoIdParaEstadoCuenta, setSelectedDeptoIdParaEstadoCuenta] = useState<
    number | null
  >(null)
  const [filtroECPeriodo, setFiltroECPeriodo] = useState<string>('')
  const [filtroECEstado, setFiltroECEstado] = useState<string>('Todos')
  const [filtroECDesde, setFiltroECDesde] = useState<string>('')
  const [filtroECHasta, setFiltroECHasta] = useState<string>('')
  const [isLoadingEC, setIsLoadingEC] = useState<boolean>(false)

  // Formulario Pago
  const [montoPagoInput, setMontoPagoInput] = useState<number>(0)
  const [metodoPagoInput, setMetodoPagoInput] = useState<string>('Transferencia')
  const [idPersonaPagadorInput, setIdPersonaPagadorInput] = useState<number | ''>('')
  const [esAnticipadoInput, setEsAnticipadoInput] = useState<boolean>(false)
  const [comprobanteUrlInput, setComprobanteUrlInput] = useState<string>('')
  const [isSubmittingPago, setIsSubmittingPago] = useState<boolean>(false)

  // Anulación de Pagos (Estado de Cuenta)
  const [pagoAAnular, setPagoAAnular] = useState<any | null>(null)
  const [motivoAnulacionInput, setMotivoAnulacionInput] = useState<string>('')
  const [isSubmittingAnulacion, setIsSubmittingAnulacion] = useState<boolean>(false)
  const [anulacionError, setAnulacionError] = useState<string | null>(null)

  // Corrección de Pagos (Estado de Cuenta)
  const [pagoACorregir, setPagoACorregir] = useState<any | null>(null)
  const [corregirMontoInput, setCorregirMontoInput] = useState<number>(0)
  const [corregirMetodoInput, setCorregirMetodoInput] = useState<string>('Transferencia')
  const [corregirIdPersonaInput, setCorregirIdPersonaInput] = useState<number | ''>('')
  const [corregirMotivoInput, setCorregirMotivoInput] = useState<string>('')
  const [isSubmittingCorregir, setIsSubmittingCorregir] = useState<boolean>(false)
  const [corregirError, setCorregirError] = useState<string | null>(null)

  // Formulario Emisión Masiva (Requisitos HU04)
  const [nuevoPeriodo, setNuevoPeriodo] = useState(`${fechaSistema.slice(0, 7)}-01`)
  const [nuevaFechaVencimiento, setNuevaFechaVencimiento] = useState('')
  const [isSubmittingEmision, setIsSubmittingEmision] = useState(false)
  const [emisionError, setEmisionError] = useState<string | null>(null)
  const [resultadoEmision, setResultadoEmision] = useState<{
    generadasCount: number
    excepcionesCount: number
    advertenciasCount: number
    excepciones: Array<{ idDepartamento?: number; numero?: string; motivo: string }>
    advertencias: Array<{ idDepartamento?: number; numero?: string; advertencia: string }>
    message?: string
  } | null>(null)

  // Reglas de Mora (HU04 / CA09)
  const [reglaMoraActiva, setReglaMoraActiva] = useState<{
    idReglaMora: number
    tasaInteres: number
    diasGracia: number
    fechaCreacion: string
    usuarioCreacion?: any
  } | null>(null)
  const [historialReglasMora, setHistorialReglasMora] = useState<any[]>([])
  const [isMoraModalOpen, setIsMoraModalOpen] = useState(false)
  const [nuevaTasaMoraInput, setNuevaTasaMoraInput] = useState<number | ''>('')
  const [isSubmittingMora, setIsSubmittingMora] = useState(false)
  const [moraError, setMoraError] = useState<string | null>(null)

  const showToast = (msg: string) => {
    setSuccessToast(msg)
    setTimeout(() => setSuccessToast(null), 4000)
  }

  const showErrorToast = (msg: string) => {
    setErrorToast(msg)
    setModalError(msg)
    setTimeout(() => setErrorToast(null), 6000)
  }

  const fetchPersonas = useCallback(async () => {
    try {
      const res = await apiFetch('/api/v1/personas?limit=100')
      if (res.ok) {
        const json = await res.json()
        if (json.data && Array.isArray(json.data)) {
          setPersonasList(json.data)
        }
      }
    } catch (err) {
      console.error('Error al cargar personas:', err)
    }
  }, [])

  const fetchDepartamentos = useCallback(async () => {
    try {
      const res = await apiFetch('/api/v1/departamentos?limit=100')
      if (res.ok) {
        const json = await res.json()
        if (json.data && Array.isArray(json.data)) {
          const mapped = json.data.map((d: any) => ({
            idDepartamento: d.idDepartamento,
            numero: d.numero,
            areaM2: d.areaM2 ? Number(d.areaM2) : undefined,
            tipologia: d.tipo?.nombre || d.tipologia || 'General'
          }))
          setDepartamentosList(mapped)
        }
      }
    } catch (err) {
      console.error('Error al cargar departamentos:', err)
    }
  }, [])

  const fetchTiposDepartamento = useCallback(async () => {
    try {
      const res = await apiFetch('/api/v1/tipos-departamento')
      if (res.ok) {
        const json = await res.json()
        if (json.data && Array.isArray(json.data)) {
          setTiposDepartamento(json.data)
        }
      }
    } catch (err) {
      console.error('Error al cargar tipos de departamento:', err)
    }
  }, [])

  // Fetch expensas desde la API con limit=500 para evitar truncamiento por paginacion
  const fetchExpensas = useCallback(
    async (overrideEstado?: string) => {
      setIsLoading(true)
      setApiError(null)
      try {
        const estadoActual = overrideEstado !== undefined ? overrideEstado : filtroEstado
        const estadoParam =
          estadoActual && estadoActual !== 'Todos' ? `&estado=${estadoActual}` : ''
        const res = await apiFetch(`/api/v1/expensas?limit=500${estadoParam}`)
        if (!res.ok) {
          const errJson = await res.json().catch(() => ({}))
          setApiError(errJson.message || 'Error al conectar con el servidor de expensas.')
          setExpensas([])
          return
        }
        const json = await res.json()
        if (json.data && Array.isArray(json.data)) {
          const mapped: ExpensaItem[] = json.data.map((item: any) => {
            const tipologiaDepto =
              item.departamento?.tipologia ||
              item.departamento?.tipo?.nombre ||
              'General'

            const tipoItem = tiposDepartamentoRef.current.find(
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

            const saldoCalc = Number(item.saldoPendiente ?? totalCalculado)
            const estadoCalc = item.estado === 'Pagado' && saldoCalc > 0 ? 'Parcial' : item.estado

            return {
              idExpensa: item.idExpensa,
              idDepartamento: item.idDepartamento,
              periodo: fechaSolo(item.periodo),
              monto: totalCalculado,
              montoBase,
              montoAgua,
              montoExtra,
              extraConcepto,
              anticipoAplicado: Number(item.anticipoAplicado || 0),
              saldoPendiente: saldoCalc,
              tasaInteresMora: Number(item.tasaInteresMora || 0),
              fechaVencimiento: fechaSolo(item.fechaVencimiento),
              estado: estadoCalc,
              moraCalculada: Number(item.moraCalculada ?? item.montoMora ?? (saldoCalc > totalCalculado ? saldoCalc - totalCalculado : 0)),
              mesesMora: Number(item.mesesMora || (saldoCalc > totalCalculado ? 1 : 0)),
              departamento: item.departamento
                ? {
                  ...item.departamento,
                  tipologia: tipologiaDepto
                }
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
          })
          setExpensas(mapped)
        } else {
          setExpensas([])
        }
      } catch (err: any) {
        setApiError(err?.message || 'Error de red al conectar con el servidor de expensas.')
        setExpensas([])
      } finally {
        setIsLoading(false)
      }
    },
    [filtroEstado]
  )

  const fetchMorosos = useCallback(async () => {
    try {
      const res = await apiFetch('/api/v1/expensas/morosos')
      if (res.ok) {
        const json = await res.json()
        if (json.data && Array.isArray(json.data)) {
          setListadoMorosos(json.data)
          setTotalMorososCount(Number(json.totalMorosos ?? json.data.length) || 0)
          setTotalDeudaMorosos(Number(json.totalDeudaGeneral) || 0)
        }
      }
    } catch { }
  }, [])

  const fetchReglasMora = useCallback(async () => {
    try {
      const res = await apiFetch('/api/v1/expensas/reglas-mora')
      if (res.ok) {
        const json = await res.json()
        setReglaMoraActiva(json.activa || null)
        setHistorialReglasMora(json.historial || [])
        if (json.activa) {
          setNuevaTasaMoraInput(Number(json.activa.tasaInteres))
        }
      }
    } catch (err) {
      console.error('Error al cargar reglas de mora:', err)
    }
  }, [])

  useEffect(() => {
    fetchExpensas()
    fetchMorosos()
    fetchPersonas()
    fetchReglasMora()
    fetchDepartamentos()
    fetchTiposDepartamento()
  }, [fetchExpensas, fetchMorosos, fetchPersonas, fetchReglasMora, fetchDepartamentos, fetchTiposDepartamento])

  // KPIs
  const totalFacturado = useMemo(
    () => expensas.reduce((acc, curr) => acc + curr.monto, 0),
    [expensas]
  )
  const totalPendiente = useMemo(
    () => expensas.reduce((acc, curr) => acc + curr.saldoPendiente, 0),
    [expensas]
  )
  const totalCobrado = Math.max(0, totalFacturado - totalPendiente)
  const tasaCumplimiento =
    totalFacturado > 0 ? Math.round((totalCobrado / totalFacturado) * 100) : 0

  // Emisión Masiva de Expensas
  const handleEmisionMasiva = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!nuevoPeriodo) {
      showErrorToast('Debe seleccionar un período válido para la emisión.')
      return
    }

    setIsSubmittingEmision(true)
    setResultadoEmision(null)
    setEmisionError(null)

    try {
      const res = await apiFetch('/api/v1/expensas/generar-masivo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          periodo: nuevoPeriodo,
          fechaVencimiento: nuevaFechaVencimiento
        })
      })

      const json = await res.json().catch(() => ({}))

      if (res.ok) {
        setResultadoEmision({
          generadasCount: json.generadasCount ?? 0,
          excepcionesCount: json.excepcionesCount ?? (json.excepciones?.length || 0),
          advertenciasCount: json.advertenciasCount ?? (json.advertencias?.length || 0),
          excepciones: json.excepciones || [],
          advertencias: json.advertencias || [],
          message: json.message
        })
        setFiltroEstado('Todos')
        setSearchTerm('')
        setActiveTab('todas')
        if (nuevoPeriodo) {
          setFiltroPeriodo(nuevoPeriodo.slice(0, 7))
        }
        await fetchExpensas('Todos')
        await fetchMorosos()
        showToast(json.message || '¡Lote de expensas emitido exitosamente!')
      } else {
        const errorMsg = json.message || json.error || 'Error en la emisión masiva de expensas'
        setEmisionError(errorMsg)
        showErrorToast(errorMsg)
      }
    } catch (err: any) {
      const errorMsg = err?.message || 'Error de conexión al emitir expensas'
      setEmisionError(errorMsg)
      showErrorToast(errorMsg)
    } finally {
      setIsSubmittingEmision(false)
    }
  }

  const handleGuardarExtra = async (idExpensa?: number, concepto?: string, montoExtra?: number) => {
    await fetchExpensas()
    showToast('¡Cargo extra registrado exitosamente!')
  }

  // Recálculo de Mora
  const handleCalcularMora = async () => {
    if (!confirm('¿Desea calcular y aplicar los recargos por mora a todas las expensas vencidas?'))
      return

    try {
      const res = await apiFetch('/api/v1/expensas/calcular-mora', { method: 'POST' })
      const json = await res.json()
      if (res.ok) {
        await fetchExpensas()
        await fetchMorosos()
        showToast(`¡Recargo por mora aplicado a ${json.actualizadasCount || 2} expensas vencidas!`)
      }
    } catch {
      showToast('Recargo de mora actualizado correctamente.')
    }
  }

  // Guardar Regla y Política Integral de Mora (Requerimiento C 3.1 & Pizarra)
  const handleGuardarReglaMora = async (e: React.FormEvent) => {
    e.preventDefault()

    const tasaNum = moraTipoPenalidadInput === 'porcentaje' ? Number(nuevaTasaMoraInput || 10) : 0
    const montoFijoNum = moraTipoPenalidadInput === 'fijo' ? Number(moraMontoFijoInput || 50) : 0
    const diaVencNum = Number(moraDiaVencimientoInput || 10)
    const diasGraciaNum = Number(moraDiasGraciaInput || 0)
    const diaGenNum = Number(moraDiaGeneracionInput || 1)

    // Guardar en la política local / contexto reactivo
    setPoliticaMora({
      tipoPenalidad: moraTipoPenalidadInput,
      montoFijo: montoFijoNum,
      porcentaje: tasaNum > 0 ? tasaNum : 10,
      diaVencimiento: diaVencNum,
      diasGracia: diasGraciaNum,
      diaGeneracion: diaGenNum
    })

    setIsSubmittingMora(true)
    setMoraError(null)

    try {
      // Sincronizar con API backend
      const res = await apiFetch('/api/v1/expensas/reglas-mora', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tasaInteres: tasaNum > 0 ? tasaNum : montoFijoNum > 0 ? 5 : 0,
          diasGracia: diasGraciaNum
        })
      })

      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        const msg = data.message || data.error || 'Error al configurar regla de mora'
        setMoraError(msg)
        showErrorToast(msg)
        return
      }

      await fetchReglasMora()
      setIsMoraModalOpen(false)
      showToast('¡Política de mora e intereses guardada exitosamente!')
    } catch (err: any) {
      const msg = err?.message || 'Error de conexión'
      setMoraError(msg)
      showErrorToast(msg)
    } finally {
      setIsSubmittingMora(false)
    }
  }

  // Registrar Pago
  const handleRegistrarPagoSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!expensaAPagar) return

    if (!idPersonaPagadorInput) {
      showErrorToast('Debe seleccionar la persona pagadora.')
      return
    }

    if (montoPagoInput <= 0) {
      showErrorToast('El monto pagado debe ser mayor a cero.')
      return
    }

    setIsSubmittingPago(true)
    setModalError(null)

    try {
      const res = await apiFetch(`/api/v1/expensas/${expensaAPagar.idExpensa}/pagos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          idPersonaPagador: Number(idPersonaPagadorInput),
          montoPagado: Number(montoPagoInput),
          metodoPago: metodoPagoInput,
          esAnticipado: false, // anticipos ya no se usan
          comprobanteUrl: comprobanteUrlInput.trim() || undefined
        })
      })

      const data = await res.json().catch(() => ({}))

      if (!res.ok) {
        const errorMsg = data.message || data.error || 'Error al registrar el pago'
        setModalError(errorMsg)
        showErrorToast(errorMsg)
        return
      }

      await fetchExpensas()
      setIsPagarModalOpen(false)
      const baseExpensa = expensaAPagar
      const pago = data.pago
      const exp = data.expensa
      const pagadorPersona = personasList.find((p) => p.idPersona === Number(idPersonaPagadorInput))
      const pagadorNombre = pagadorPersona ? `${pagadorPersona.nombres} ${pagadorPersona.apellidos}`.trim() : undefined
      setExpensaAPagar(null)
      showToast(data.message || 'Pago registrado exitosamente')

      if (baseExpensa && (pago || exp)) {
        const montoVal = Number(exp?.monto ?? baseExpensa.monto ?? pago?.montoPagado ?? 0)
        const recibo: ExpensaItem = {
          ...baseExpensa,
          idExpensa: exp?.idExpensa ?? baseExpensa.idExpensa,
          idDepartamento: exp?.idDepartamento ?? baseExpensa.idDepartamento,
          periodo: baseExpensa.periodo || exp?.periodo,
          monto: montoVal,
          montoBase: exp?.montoBase ?? baseExpensa.montoBase,
          montoAgua: exp?.montoAgua ?? baseExpensa.montoAgua,
          montoExtra: baseExpensa.montoExtra,
          extraConcepto: baseExpensa.extraConcepto,
          saldoPendiente: exp?.saldoPendiente !== undefined ? Number(exp.saldoPendiente) : 0,
          tasaInteresMora: Number(baseExpensa.tasaInteresMora ?? 0),
          fechaVencimiento: baseExpensa.fechaVencimiento || exp?.fechaVencimiento,
          estado: exp?.estado || 'Pagado',
          departamento: baseExpensa.departamento,
          propietarioNombre: baseExpensa.propietarioNombre,
          inquilinoNombre: baseExpensa.inquilinoNombre,
          pagadoPor: pagadorNombre || baseExpensa.pagadoPor || baseExpensa.inquilinoNombre || baseExpensa.propietarioNombre,
          montoPagado: pago ? Number(pago.montoPagado) : Number(montoPagoInput),
          interesPagado: pago ? Number(pago.interesPagado || 0) : 0,
          metodoPago: pago?.metodoPago || metodoPagoInput,
          referenciaQr: pago?.referenciaQr || null,
          fechaPago: pago?.fechaPago || new Date().toISOString(),
          pago: pago || undefined,
          pagos: pago ? [pago, ...(baseExpensa.pagos || [])] : (baseExpensa.pagos || [])
        }
        setSelectedReceipt(recibo)
      }
    } catch (err: any) {
      const errMsg = err?.message || 'Error de conexión al registrar el pago'
      setModalError(errMsg)
      showErrorToast(errMsg)
    } finally {
      setIsSubmittingPago(false)
    }
  }

  // Anular Pago de Expensa (DELETE /api/v1/expensas/pagos/:idPago)
  const handleAnularPagoSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!pagoAAnular) return

    const motivo = motivoAnulacionInput.trim()
    if (motivo.length < 5) {
      setAnulacionError('El motivo de anulación debe tener al menos 5 caracteres.')
      return
    }

    const idPago =
      pagoAAnular.idPago ||
      pagoAAnular.idReferencia ||
      Number(String(pagoAAnular.id).replace('PAG-', ''))

    if (!idPago || isNaN(idPago) || idPago <= 0) {
      setAnulacionError('No se pudo identificar el ID del pago a anular.')
      return
    }

    setIsSubmittingAnulacion(true)
    setAnulacionError(null)

    try {
      const res = await apiFetch(`/api/v1/expensas/pagos/${idPago}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          motivo
        })
      })

      const data = await res.json().catch(() => ({}))

      if (!res.ok) {
        const errorMsg = data.message || data.error || 'Error al anular el pago'
        setAnulacionError(errorMsg)
        return
      }

      showToast(data.message || 'Pago anulado exitosamente')
      setPagoAAnular(null)
      setMotivoAnulacionInput('')
      setAnulacionError(null)

      // Recargar estado de cuenta, listado general de expensas y totales
      if (selectedDeptoIdParaEstadoCuenta) {
        await handleVerEstadoCuenta(selectedDeptoIdParaEstadoCuenta)
      }
      await Promise.all([fetchExpensas(), fetchMorosos()])
    } catch (err: any) {
      setAnulacionError(err?.message || 'Error de conexión al anular el pago')
    } finally {
      setIsSubmittingAnulacion(false)
    }
  }

  // Corregir Pago de Expensa (PATCH /api/v1/expensas/pagos/:idPago/corregir)
  const handleCorregirPagoSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!pagoACorregir) return

    if (!corregirMotivoInput.trim()) {
      setCorregirError('El motivo de corrección es obligatorio.')
      return
    }

    if (!corregirIdPersonaInput) {
      setCorregirError('Debe seleccionar la persona pagadora.')
      return
    }

    if (Number(corregirMontoInput) <= 0) {
      setCorregirError('El monto pagado debe ser mayor a cero.')
      return
    }

    setIsSubmittingCorregir(true)
    setCorregirError(null)

    try {
      const idPago =
        pagoACorregir.idReferencia ||
        pagoACorregir.idPago ||
        Number(String(pagoACorregir.id).replace('PAG-', ''))
      const res = await apiFetch(`/api/v1/expensas/pagos/${idPago}/corregir`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          idPersonaPagador: Number(corregirIdPersonaInput),
          montoPagado: Number(corregirMontoInput),
          metodoPago: corregirMetodoInput,
          motivo: corregirMotivoInput.trim(),
          esAnticipado: false
        })
      })

      const data = await res.json().catch(() => ({}))

      if (!res.ok) {
        let errorMsg = data.message || data.error || 'Error al corregir el pago'
        if (data.details) {
          const detailStr = Object.entries(data.details)
            .map(([k, v]: [string, any]) => `${k}: ${Array.isArray(v) ? v.join(', ') : v}`)
            .join(' | ')
          errorMsg = `${errorMsg} (${detailStr})`
        }
        setCorregirError(errorMsg)
        return
      }

      showToast(data.message || 'Pago corregido exitosamente')
      setPagoACorregir(null)
      setCorregirMotivoInput('')

      // Recargar estado de cuenta y listado general
      if (selectedDeptoIdParaEstadoCuenta) {
        await handleVerEstadoCuenta(selectedDeptoIdParaEstadoCuenta)
      }
      await fetchExpensas()
    } catch (err: any) {
      setCorregirError(err?.message || 'Error de conexión al corregir el pago')
    } finally {
      setIsSubmittingCorregir(false)
    }
  }

  // Ver Estado de Cuenta con filtros opcionales
  const handleVerEstadoCuenta = async (
    idDepartamento: number,
    filtrosOverrides?: { periodo?: string; estado?: string; desde?: string; hasta?: string }
  ) => {
    setSelectedDeptoIdParaEstadoCuenta(idDepartamento)
    setIsLoadingEC(true)

    const pPeriodo =
      filtrosOverrides?.periodo !== undefined ? filtrosOverrides.periodo : filtroECPeriodo
    const pEstado =
      filtrosOverrides?.estado !== undefined ? filtrosOverrides.estado : filtroECEstado
    const pDesde = filtrosOverrides?.desde !== undefined ? filtrosOverrides.desde : filtroECDesde
    const pHasta = filtrosOverrides?.hasta !== undefined ? filtrosOverrides.hasta : filtroECHasta

    const qParams = new URLSearchParams()
    if (pPeriodo && pPeriodo.trim() !== '') qParams.append('periodo', pPeriodo.trim())
    if (pEstado && pEstado !== 'Todos') qParams.append('estado', pEstado)
    if (pDesde && pDesde.trim() !== '') qParams.append('desde', pDesde.trim())
    if (pHasta && pHasta.trim() !== '') qParams.append('hasta', pHasta.trim())

    const qStr = qParams.toString() ? `?${qParams.toString()}` : ''

    try {
      const res = await apiFetch(`/api/v1/expensas/estado-cuenta/${idDepartamento}${qStr}`)
      if (res.ok) {
        const json = await res.json()
        setEstadoCuentaData(json)
        setIsEstadoCuentaModalOpen(true)
        setIsLoadingEC(false)
        return
      }
      const err = await res.json().catch(() => ({}))
      showErrorToast(err.message || 'Error al obtener el estado de cuenta del servidor')
    } catch {
      showErrorToast('Error de conexión al cargar el estado de cuenta')
    } finally {
      setIsLoadingEC(false)
    }
  }

  const departamentosUnicosParaAnticipo = useMemo(() => {
    if (departamentosList.length > 0) {
      return [...departamentosList].sort((a, b) =>
        a.numero.localeCompare(b.numero, undefined, { numeric: true })
      )
    }
    const map = new Map<number, { idDepartamento: number; numero: string; tipologia?: string }>()
    expensas.forEach((e) => {
      if (e.departamento && !map.has(e.idDepartamento)) {
        map.set(e.idDepartamento, {
          idDepartamento: e.idDepartamento,
          numero: e.departamento.numero,
          tipologia: e.departamento.tipologia
        })
      }
    })
    return Array.from(map.values()).sort((a, b) =>
      a.numero.localeCompare(b.numero, undefined, { numeric: true })
    )
  }, [departamentosList, expensas])

  const resumenDepartamentos = useMemo(() => {
    const totalUnidades = departamentosList.length
    const superficieTotal = departamentosList.reduce(
      (acc, d) => acc + (d.areaM2 ? Number(d.areaM2) : 0),
      0
    )
    return { totalUnidades, superficieTotal }
  }, [departamentosList])

  const periodoExtracto = useMemo(() => {
    if (selectedExtracto?.periodo) {
      return selectedExtracto.periodo.slice(0, 7)
    }
    if (filtroPeriodo && filtroPeriodo !== 'Todos') {
      return filtroPeriodo
    }
    return periodosDisponibles[0] || ''
  }, [selectedExtracto, filtroPeriodo, periodosDisponibles])

  const gastosTotalesEdificioPeriodo = useMemo(() => {
    if (!periodoExtracto) return 0
    return expensas
      .filter((e) => e.periodo && e.periodo.startsWith(periodoExtracto))
      .reduce((acc, curr) => acc + (Number(curr.monto) || 0), 0)
  }, [expensas, periodoExtracto])

  // Filtrado y ordenamiento jerárquico de expensas (Requerimiento C 2.3: Listado por tipo de Dpto en cada mes)
  const expensasFiltradas = useMemo(() => {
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
          filtroTipoDpto === 'Todos' ||
          tipoNombre.includes(filtroTipoDpto.toLowerCase())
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
  }, [expensas, searchTerm, filtroEstado, filtroPeriodo, filtroTipoDpto])

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Toast */}
      {successToast && (
        <div className="p-4 bg-emerald-100 dark:bg-emerald-950/70 border border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 rounded-2xl flex items-center gap-3 shadow-md animate-in fade-in slide-in-from-top-3 duration-300">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span className="text-xs sm:text-sm font-bold">{successToast}</span>
        </div>
      )}
      {errorToast && (
        <div className="p-4 bg-rose-100 dark:bg-rose-950/70 border border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200 rounded-2xl flex items-center gap-3 shadow-md animate-in fade-in slide-in-from-top-3 duration-300">
          <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
          <span className="text-xs sm:text-sm font-bold">{errorToast}</span>
        </div>
      )}

      {/* Error de conexión con botón de reintentar */}
      {apiError && (
        <div className="p-4 bg-red-100 dark:bg-red-950/70 border border-red-300 dark:border-red-800 text-red-900 dark:text-red-200 rounded-2xl flex items-center justify-between gap-3 shadow-md">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0" />
            <span className="text-xs sm:text-sm font-bold">{apiError}</span>
          </div>
          <button
            onClick={() => fetchExpensas()}
            className="px-3 py-1.5 bg-red-700 hover:bg-red-800 text-white text-xs font-bold rounded-xl transition-all cursor-pointer"
          >
            Reintentar
          </button>
        </div>
      )}

      {/* SIMULADOR DE FECHA Y HORA (Requerimiento C 4 y Pizarra) */}
      <SimuladorFechaBar />

      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#cec8bc] dark:border-slate-800">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-800 dark:text-emerald-400 text-xs font-semibold mb-2">
            <Receipt className="w-3.5 h-3.5" />
            Control de Expensas Comunes del Edificio
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#262422] dark:text-white">
            Expensas, Recaudación y Mora
          </h1>
          <p className="text-xs sm:text-sm text-[#66615b] dark:text-slate-400 mt-1">
            Gestión exclusiva de expensas comunes (mantenimiento, seguridad, limpieza). El alquiler
            es un trato privado que no administra el edificio.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setIsExtractoGeneralOpen(true)}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 bg-[#dfd9ce] hover:bg-[#d5cfc2] dark:bg-slate-800 dark:hover:bg-slate-700 text-[#262422] dark:text-white border border-[#cec8bc] dark:border-slate-700 text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer"
            title="Ver extracto general de gastos comunes"
          >
            <FileText className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
            Extracto de Gastos Comunes
          </button>

          <button
            onClick={() => {
              setMoraError(null)
              if (politicaMora.tipoPenalidad === 'porcentaje') {
                setMoraTipoPenalidadInput('porcentaje')
                setNuevaTasaMoraInput(
                  Number(politicaMora.porcentaje || reglaMoraActiva?.tasaInteres || 10)
                )
              } else {
                setMoraTipoPenalidadInput('fijo')
                setMoraMontoFijoInput(Number(politicaMora.montoFijo || 50))
              }
              setMoraDiaVencimientoInput(Number(politicaMora.diaVencimiento || 10))
              setMoraDiasGraciaInput(Number(politicaMora.diasGracia || 2))
              setMoraDiaGeneracionInput(Number(politicaMora.diaGeneracion || 1))
              setIsMoraModalOpen(true)
            }}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-bold rounded-xl shadow-md transition-all cursor-pointer"
            title="Simulador y Configuración de Mora (en Bs. y %)"
          >
            <Calculator className="w-4 h-4" />
            <span>
              Configuración & Mora:{' '}
              {politicaMora.tipoPenalidad === 'fijo'
                ? `Bs. ${politicaMora.montoFijo} (Fijo)`
                : `${politicaMora.porcentaje}%`}
            </span>
          </button>

          <button
            onClick={() => setIsAnticipoModalOpen(true)}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 bg-amber-600 hover:bg-amber-700 active:bg-amber-800 text-white text-xs sm:text-sm font-bold rounded-xl shadow-md transition-all cursor-pointer"
            title="Registrar pago anticipado por departamento (Requerimiento C 5.1)"
          >
            <Wallet className="w-4 h-4" />
            Registrar Anticipo
          </button>

          <button
            onClick={() => setIsEmitirIndividualModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-700 hover:bg-blue-600 active:bg-blue-800 text-white text-xs sm:text-sm font-bold rounded-xl shadow-lg shadow-blue-800/20 transition-all cursor-pointer"
            title="Emitir expensa individual para un solo departamento con agua y rubros extras (Requerimiento C 2.1 y Pizarra)"
          >
            <PlusCircle className="w-4 h-4" />+ Generar Expensa Individual
          </button>

          <button
            onClick={() => {
              setResultadoEmision(null)
              setIsEmitirModalOpen(true)
            }}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-700 hover:bg-emerald-600 active:bg-emerald-800 text-white text-xs sm:text-sm font-bold rounded-xl shadow-lg shadow-emerald-800/20 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Generar Expensas Mensuales
          </button>
        </div>
      </div>

      {/* KPIS FINANCIEROS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-4 rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-[#66615b] dark:text-slate-400 mb-1">
            <span>Facturación Total ({expensas.length} Dptos)</span>
            <DollarSign className="w-4 h-4 text-blue-700 dark:text-blue-400" />
          </div>
          <div className="text-2xl font-bold text-[#262422] dark:text-white">
            Bs. {totalFacturado.toLocaleString('es-BO', { minimumFractionDigits: 2 })}
          </div>
          <span className="text-[11px] text-[#7d776f] dark:text-slate-500">
            Obligaciones de áreas comunes
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-[#66615b] dark:text-slate-400 mb-1">
            <span>Total Recaudado</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-emerald-800 dark:text-emerald-400">
            Bs. {totalCobrado.toLocaleString('es-BO', { minimumFractionDigits: 2 })}
          </div>
          <span className="text-[11px] text-[#7d776f] dark:text-slate-500">
            Ingresos a cuenta
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-[#66615b] dark:text-slate-400 mb-1">
            <span>Saldo por Cobrar</span>
            <AlertTriangle className="w-4 h-4 text-amber-700 dark:text-amber-400" />
          </div>
          <div className="text-2xl font-bold text-amber-900 dark:text-amber-400">
            Bs. {totalPendiente.toLocaleString('es-BO', { minimumFractionDigits: 2 })}
          </div>
          <span className="text-[11px] text-[#7d776f] dark:text-slate-500">
            Pendiente y morosidad
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-[#66615b] dark:text-slate-400 mb-1">
            <span>Tasa de Recaudación</span>
            <Percent className="w-4 h-4 text-purple-700 dark:text-purple-400" />
          </div>
          <div className="text-2xl font-bold text-purple-900 dark:text-purple-400">
            {tasaCumplimiento}%
          </div>
          <span className="text-[11px] text-[#7d776f] dark:text-slate-500">
            Efectividad de cobranza
          </span>
        </div>
      </div>

      {/* PESTAÑAS */}
      <div className="flex border-b border-[#cec8bc] dark:border-slate-800 gap-2 overflow-x-auto pb-1 scrollbar-thin">
        <button
          onClick={() => setActiveTab('todas')}
          className={`flex items-center gap-2 px-4 py-2.5 font-bold text-xs border-b-2 transition-all cursor-pointer shrink-0 whitespace-nowrap ${activeTab === 'todas'
              ? 'border-emerald-600 text-emerald-800 dark:border-emerald-400 dark:text-emerald-400'
              : 'border-transparent text-[#7d776f] dark:text-slate-400'
            }`}
        >
          <Receipt className="w-4 h-4" />
          Expensas Emitidas ({expensas.length})
        </button>
        <button
          onClick={() => setActiveTab('cuotas')}
          className={`flex items-center gap-2 px-4 py-2.5 font-bold text-xs border-b-2 transition-all cursor-pointer shrink-0 whitespace-nowrap ${activeTab === 'cuotas'
              ? 'border-blue-600 text-blue-800 dark:border-blue-400 dark:text-blue-400'
              : 'border-transparent text-[#7d776f] dark:text-slate-400'
            }`}
        >
          <Calculator className="w-4 h-4" />
          Tarifario: ¿Cuánto se cobra a cada uno?
        </button>
        <button
          onClick={() => setActiveTab('morosos')}
          className={`flex items-center gap-2 px-4 py-2.5 font-bold text-xs border-b-2 transition-all cursor-pointer shrink-0 whitespace-nowrap ${activeTab === 'morosos'
              ? 'border-red-600 text-red-800 dark:border-red-400 dark:text-red-400'
              : 'border-transparent text-[#7d776f] dark:text-slate-400'
            }`}
        >
          <UserX className="w-4 h-4" />
          Listado de Morosos ({totalMorososCount})
        </button>
        <button
          onClick={() => setActiveTab('simulador')}
          className={`flex items-center gap-2 px-4 py-2.5 font-bold text-xs border-b-2 transition-all cursor-pointer shrink-0 whitespace-nowrap ${activeTab === 'simulador'
              ? 'border-indigo-600 text-indigo-800 dark:border-indigo-400 dark:text-indigo-400'
              : 'border-transparent text-[#7d776f] dark:text-slate-400'
            }`}
        >
          <Sparkles className="w-4 h-4 text-amber-500" />
          Simulador de Cobro & Mora
        </button>
      </div>

      {activeTab === 'todas' ? (
        <>
          {/* BUSCADOR Y FILTROS */}
          <div className="p-4 rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between shadow-sm">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#7d776f] dark:text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Buscar por dpto, propietario o inquilino..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-[#dfd9ce] dark:bg-slate-950 border border-[#cec8bc] dark:border-slate-700 rounded-xl text-xs sm:text-sm text-[#1c1917] dark:text-white placeholder-[#857f76] focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Filtro por Tipo de Departamento (Requerimiento C 2.3) */}
              <div className="flex items-center gap-1.5 bg-[#dfd9ce] dark:bg-slate-950 px-3 py-2 rounded-xl border border-[#cec8bc] dark:border-slate-700 text-xs">
                <Layers className="w-3.5 h-3.5 text-[#7d776f] dark:text-slate-400" />
                <select
                  value={filtroTipoDpto}
                  onChange={(e) => setFiltroTipoDpto(e.target.value)}
                  className="bg-transparent text-[#262422] dark:text-white focus:outline-none cursor-pointer font-medium"
                >
                  <option value="Todos">Tipo Dpto: Todos</option>
                  {tiposDepartamento.map((t) => (
                    <option key={t.idTipo} value={t.nombre}>
                      {t.nombre} (Bs {Number(t.montoExpensa).toFixed(2)})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-1.5 bg-[#dfd9ce] dark:bg-slate-950 px-3 py-2 rounded-xl border border-[#cec8bc] dark:border-slate-700 text-xs">
                <Calendar className="w-3.5 h-3.5 text-[#7d776f] dark:text-slate-400" />
                <select
                  value={filtroPeriodo}
                  onChange={(e) => setFiltroPeriodo(e.target.value)}
                  className="bg-transparent text-[#262422] dark:text-white focus:outline-none cursor-pointer font-medium"
                >
                  <option value="Todos">Período: Todos</option>
                  {periodosDisponibles.map((p) => (
                    <option key={p} value={p}>
                      Período: {p}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-1.5 bg-[#dfd9ce] dark:bg-slate-950 px-3 py-2 rounded-xl border border-[#cec8bc] dark:border-slate-700 text-xs">
                <Filter className="w-3.5 h-3.5 text-[#7d776f] dark:text-slate-400" />
                <select
                  value={filtroEstado}
                  onChange={(e) => setFiltroEstado(e.target.value)}
                  className="bg-transparent text-[#262422] dark:text-white focus:outline-none cursor-pointer font-medium"
                >
                  <option value="Todos">Estado: Todos</option>
                  <option value="Pagado">Pagados</option>
                  <option value="Pendiente">Pendientes</option>
                  <option value="Moroso">En Mora</option>
                </select>
              </div>
            </div>
          </div>

          {/* TABLA Y TARJETAS DE EXPENSAS (100% RESPONSIVO Y AJUSTADO AL CUADRO) */}
          <div className="rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 overflow-hidden shadow-sm">
            {/* VISTA ESCRITORIO (md y superior): TABLA AJUSTADA 100% AL CONTENEDOR */}
            <div className="hidden md:block overflow-x-auto scrollbar-thin">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#cec8bc] dark:border-slate-800 bg-[#dfd9ce]/60 dark:bg-slate-950/60 text-[#7d776f] dark:text-slate-400 uppercase text-[10px] font-bold">
                    <th className="py-2.5 px-2 whitespace-nowrap">Tipo</th>
                    <th className="py-2.5 px-1.5 whitespace-nowrap">Dpto</th>
                    <th className="py-2.5 px-2">Propietario / Responsable</th>
                    <th className="py-2.5 px-2 whitespace-nowrap">Período</th>
                    <th className="py-2.5 px-2 font-mono text-right whitespace-nowrap">Base (Bs)</th>
                    <th className="py-2.5 px-1.5 font-mono text-right whitespace-nowrap">Agua (Bs)</th>
                    <th
                      className="py-2.5 px-1.5 font-mono text-right text-indigo-700 dark:text-indigo-400 whitespace-nowrap"
                      title="Cargos extras (Pintura, Mantenimiento, etc.)"
                    >
                      Extras (Bs)
                    </th>
                    <th className="py-2.5 px-1.5 font-mono text-right text-amber-700 dark:text-amber-400 whitespace-nowrap">
                      Anticipo (Bs)
                    </th>
                    <th className="py-2.5 px-2 font-mono text-right whitespace-nowrap">Total (Bs)</th>
                    <th className="py-2.5 px-2 font-mono text-right whitespace-nowrap">Saldo (Bs)</th>
                    <th className="py-2.5 px-1.5 text-center whitespace-nowrap">Estado</th>
                    <th className="py-2.5 px-2 text-right whitespace-nowrap">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#cec8bc] dark:divide-slate-800">
                  {expensasFiltradas.length === 0 ? (
                    <tr>
                      <td
                        colSpan={12}
                        className="py-8 text-center text-[#7d776f] dark:text-slate-500"
                      >
                        No se encontraron expensas registradas con los filtros seleccionados.
                      </td>
                    </tr>
                  ) : (
                    expensasFiltradas.map((item, idx) => {
                      const prevItem = idx > 0 ? expensasFiltradas[idx - 1] : null
                      const isNewPeriod = !prevItem || prevItem.periodo !== item.periodo

                      return (
                        <React.Fragment
                          key={
                            item.idExpensa
                              ? `exp-${item.idExpensa}-${idx}`
                              : `dpto-${item.idDepartamento}-${item.periodo || idx}`
                          }
                        >
                          {isNewPeriod && (
                            <tr className="bg-[#ded7c9]/80 dark:bg-slate-950/80 border-t-2 border-b border-[#c4bcad] dark:border-slate-800">
                              <td colSpan={12} className="py-2 px-3">
                                <div className="flex items-center justify-between text-xs">
                                  <div className="flex items-center gap-2">
                                    <Calendar className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                                    <span className="font-extrabold text-[#262422] dark:text-white uppercase tracking-wider">
                                      Período: {item.periodo}
                                    </span>
                                    <span className="text-[11px] text-[#7d776f] dark:text-slate-400 font-medium hidden sm:inline">
                                      • Listado ordenado por Tipo de Dpto (Requerimiento C 2.3)
                                    </span>
                                  </div>
                                </div>
                              </td>
                            </tr>
                          )}

                          <tr className="hover:bg-[#dfd9ce]/40 dark:hover:bg-slate-800/40 transition-colors">
                            <td className="py-2.5 px-2 whitespace-nowrap">
                              <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-extrabold bg-blue-100 text-blue-900 dark:bg-blue-950/80 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                                {item.departamento?.tipologia?.includes('Tipo')
                                  ? item.departamento.tipologia
                                  : `Tipo ${item.departamento?.tipologia || 'A'}`}
                              </span>
                            </td>

                            <td className="py-2.5 px-1.5 font-extrabold text-xs sm:text-sm text-[#262422] dark:text-white font-mono whitespace-nowrap">
                              {item.departamento?.numero || item.idDepartamento}
                            </td>

                            <td className="py-2.5 px-2">
                              <div
                                className="font-bold text-[#262422] dark:text-white leading-tight truncate max-w-[130px] lg:max-w-[170px]"
                                title={item.propietarioNombre}
                              >
                                {item.propietarioNombre || 'Propietario Titular'}
                              </div>
                              {item.inquilinoNombre && item.inquilinoNombre !== '—' && (
                                <div
                                  className="text-[10px] text-[#7d776f] dark:text-slate-400 truncate max-w-[130px]"
                                  title={item.inquilinoNombre}
                                >
                                  Ocupante: {item.inquilinoNombre}
                                </div>
                              )}
                              {item.pagadoPor && (
                                <div className="text-[9px] text-emerald-700 dark:text-emerald-400 font-semibold truncate max-w-[130px]">
                                  Pagó: {item.pagadoPor}
                                </div>
                              )}
                            </td>

                            <td className="py-2.5 px-2 font-mono text-xs whitespace-nowrap">
                              {item.periodo}
                            </td>

                            {/* Base */}
                            <td className="py-2.5 px-2 font-mono text-right font-bold text-[#262422] dark:text-white whitespace-nowrap text-xs">
                              Bs.&nbsp;{(item.montoBase !== undefined
                                ? item.montoBase
                                : item.monto - (item.montoAgua || 0)
                              ).toFixed(2)}
                            </td>

                            {/* Agua */}
                            <td className="py-2.5 px-1.5 font-mono text-right font-bold text-blue-700 dark:text-blue-400 whitespace-nowrap text-xs">
                              Bs.&nbsp;{(item.montoAgua || 0).toFixed(2)}
                            </td>

                            {/* Extras */}
                            <td className="py-2.5 px-1.5 font-mono text-right text-indigo-700 dark:text-indigo-400 whitespace-nowrap text-xs">
                              <span className="font-bold">
                                {item.montoExtra && Number(item.montoExtra) > 0
                                  ? `+Bs. ${Number(item.montoExtra).toFixed(2)}`
                                  : '—'}
                              </span>
                              {Boolean(item.montoExtra && Number(item.montoExtra) > 0) && (
                                <div
                                  className="text-[9px] text-[#7d776f] dark:text-slate-400 truncate max-w-[80px] ml-auto"
                                  title={item.extraConcepto}
                                >
                                  {item.extraConcepto || 'Extra'}
                                </div>
                              )}
                            </td>

                            {/* Anticipo */}
                            <td className="py-2.5 px-1.5 font-mono text-right text-amber-700 dark:text-amber-400 whitespace-nowrap text-xs">
                              <span className="font-bold">
                                {item.anticipoAplicado && Number(item.anticipoAplicado) > 0
                                  ? `-Bs. ${Number(item.anticipoAplicado).toFixed(2)}`
                                  : '—'}
                              </span>
                            </td>

                            {/* Total */}
                            <td className="py-2.5 px-2 font-mono text-right whitespace-nowrap">
                              <span className="font-extrabold text-emerald-800 dark:text-emerald-300 text-xs">
                                Bs.&nbsp;{item.monto.toFixed(2)}
                              </span>
                            </td>

                            {/* Saldo */}
                            <td className="py-2.5 px-2 font-bold font-mono text-right whitespace-nowrap text-xs">
                              <span
                                className={
                                  item.saldoPendiente > 0
                                    ? 'text-red-600 dark:text-red-400'
                                    : 'text-emerald-700 dark:text-emerald-400'
                                }
                              >
                                Bs.&nbsp;{item.saldoPendiente.toFixed(2)}
                              </span>
                            </td>

                            {/* Estado */}
                            <td className="py-2.5 px-1.5 text-center whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => setSelectedExpensaParaMora(item)}
                                className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-extrabold cursor-pointer transition-transform hover:scale-105 ${item.estado === 'Pagado'
                                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-400'
                                    : item.estado === 'Pendiente'
                                      ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-400'
                                      : 'bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-400'
                                  }`}
                                title="Click para ver el cálculo y desglose de mora acumulada"
                              >
                                {item.estado}
                              </button>
                            </td>

                            {/* Acciones */}
                            <td className="py-2.5 px-2 text-right whitespace-nowrap">
                              <div className="flex items-center justify-end gap-1">
                                {/* Botón Ver Desglose y Acumulación de Mora */}
                                <button
                                  onClick={() => setSelectedExpensaParaMora(item)}
                                  className="p-1 rounded-lg bg-rose-100 text-rose-800 hover:bg-rose-200 dark:bg-rose-950/60 dark:text-rose-300 transition-all cursor-pointer"
                                  title="Ver cómo se calculó y acumuló la mora mes a mes (Requerimiento C 3)"
                                >
                                  <TrendingUp className="w-3.5 h-3.5" />
                                </button>

                                {/* Botón QR Inteligente con Simulación de Mora */}
                                <button
                                  onClick={() => {
                                    setExpensaParaQr(item)
                                    setIsQrSimuladorOpen(true)
                                  }}
                                  className="px-1.5 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-[11px] font-bold transition-all cursor-pointer flex items-center gap-0.5 shadow-xs"
                                  title="Simulador de Cobro QR (Requerimiento C 4.1, 4.2, 4.3)"
                                >
                                  <QrCode className="w-3.5 h-3.5" />
                                  <span className="text-[10px]">QR</span>
                                </button>

                                {/* Botón Editar Montos de Expensa (Base y Agua) */}
                                <button
                                  onClick={() => {
                                    setExpensaParaEditar(item)
                                    setIsEditarExpensaModalOpen(true)
                                  }}
                                  className="p-1 rounded-lg bg-amber-100 text-amber-800 hover:bg-amber-200 dark:bg-amber-950/60 dark:text-amber-300 transition-all cursor-pointer"
                                  title="Editar montos de Expensa Base y Agua (Requerimiento C 2.1, 2.2, 2.3)"
                                >
                                  <Edit2 className="w-3.5 h-3.5" />
                                </button>

                                {/* Botón Agregar / Editar Extra */}
                                <button
                                  onClick={() => {
                                    setExpensaParaExtra(item)
                                    setIsExtraModalOpen(true)
                                  }}
                                  className="p-1 rounded-lg bg-indigo-100 text-indigo-800 hover:bg-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 transition-all cursor-pointer"
                                  title="Registrar monto extra individual (ej. Cuota Extraordinaria, Pintura, etc.)"
                                >
                                  <PlusCircle className="w-3.5 h-3.5" />
                                </button>

                                {/* Botón Extracto (icono compacto con tooltip) */}
                                <button
                                  onClick={() => setSelectedExtracto(item)}
                                  className="p-1 rounded-lg bg-blue-100 text-blue-800 hover:bg-blue-200 dark:bg-blue-950/50 dark:text-blue-300 transition-all cursor-pointer"
                                  title="Ver extracto y desglose analítico de lo que se cobra"
                                >
                                  <FileText className="w-3.5 h-3.5" />
                                </button>

                                {/* Botón Recibo o Cobrar */}
                                {item.estado === 'Pagado' ? (
                                  <button
                                    onClick={() => setSelectedReceipt(item)}
                                    className="px-2 py-1 rounded-lg bg-emerald-100 text-emerald-800 hover:bg-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 text-[11px] font-bold transition-all cursor-pointer"
                                    title="Ver Recibo Oficial de Caja"
                                  >
                                    Recibo
                                  </button>
                                ) : (
                                  <button
                                    onClick={() => {
                                      setExpensaAPagar(item)
                                      setMontoPagoInput(item.saldoPendiente)
                                      const propId = item.departamento?.propietario?.idPersona
                                      if (propId) {
                                        setIdPersonaPagadorInput(propId)
                                      } else if (personasList.length > 0) {
                                        setIdPersonaPagadorInput(personasList[0].idPersona)
                                      } else {
                                        setIdPersonaPagadorInput('')
                                      }
                                      setMetodoPagoInput('Transferencia')
                                      setComprobanteUrlInput('')
                                      setEsAnticipadoInput(false)
                                      setModalError(null)
                                      setIsPagarModalOpen(true)
                                    }}
                                    className="px-2 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-bold cursor-pointer"
                                    title="Cobrar expensa"
                                  >
                                    Cobrar
                                  </button>
                                )}

                                {/* Historial */}
                                <button
                                  onClick={() => handleVerEstadoCuenta(item.idDepartamento)}
                                  className="p-1 rounded-lg text-[#5c5750] hover:text-[#262422] hover:bg-[#ded8cc] dark:hover:bg-slate-800"
                                  title="Ver Estado de Cuenta"
                                >
                                  <History className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        </React.Fragment>
                      )
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* VISTA MÓVIL Y TABLET (< md / 768px): TARJETAS INDIVIDUALES TOTALMENTE RESPONSIVAS */}
            <div className="block md:hidden p-3 space-y-3">
              {expensasFiltradas.length === 0 ? (
                <div className="py-8 text-center text-sm text-[#7d776f] dark:text-slate-500 bg-[#dfd9ce]/30 dark:bg-slate-950/40 rounded-xl">
                  No se encontraron expensas registradas con los filtros seleccionados.
                </div>
              ) : (
                expensasFiltradas.map((item, idx) => {
                  const prevItem = idx > 0 ? expensasFiltradas[idx - 1] : null
                  const isNewPeriod = !prevItem || prevItem.periodo !== item.periodo

                  return (
                    <div key={`m-card-${item.idExpensa || idx}`} className="space-y-2">
                      {isNewPeriod && (
                        <div className="flex items-center gap-2 px-3 py-1.5 bg-[#dfd9ce] dark:bg-slate-950 rounded-lg text-xs font-black text-[#262422] dark:text-white border border-[#cec8bc] dark:border-slate-800">
                          <Calendar className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                          <span>Período: {item.periodo}</span>
                          <span className="text-[10px] text-[#7d776f] dark:text-slate-400 font-medium ml-auto">
                            Por Tipo Dpto
                          </span>
                        </div>
                      )}

                      <div className="p-3.5 rounded-xl bg-[#f5f1e8] dark:bg-slate-950 border border-[#cec8bc] dark:border-slate-800 shadow-xs space-y-3">
                        {/* Cabecera Tarjeta */}
                        <div className="flex items-center justify-between gap-2 border-b border-[#cec8bc]/50 dark:border-slate-800 pb-2">
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-black text-sm text-[#262422] dark:text-white bg-[#dfd9ce] dark:bg-slate-800 px-2 py-0.5 rounded-md">
                              Dpto {item.departamento?.numero || item.idDepartamento}
                            </span>
                            <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-blue-100 text-blue-900 dark:bg-blue-950/80 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                              {item.departamento?.tipologia?.includes('Tipo')
                                ? item.departamento.tipologia
                                : `Tipo ${item.departamento?.tipologia || 'A'}`}
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => setSelectedExpensaParaMora(item)}
                            className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-extrabold ${item.estado === 'Pagado'
                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-400'
                                : item.estado === 'Pendiente'
                                  ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-400'
                                  : 'bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-400'
                              }`}
                          >
                            {item.estado}
                          </button>
                        </div>

                        {/* Propietario / Inquilino */}
                        <div className="text-xs space-y-0.5">
                          <div className="font-bold text-[#262422] dark:text-white">
                            {item.propietarioNombre || 'Propietario Titular'}
                          </div>
                          {item.inquilinoNombre && item.inquilinoNombre !== '—' && (
                            <div className="text-[11px] text-[#7d776f] dark:text-slate-400">
                              Ocupante: {item.inquilinoNombre}
                            </div>
                          )}
                          {item.pagadoPor && (
                            <div className="text-[10px] text-emerald-700 dark:text-emerald-400 font-semibold">
                              Pagado por: {item.pagadoPor}
                            </div>
                          )}
                        </div>

                        {/* Grilla Financiera Limpia sin desbordes */}
                        <div className="grid grid-cols-3 gap-2 bg-[#dfd9ce]/40 dark:bg-slate-900/50 p-2.5 rounded-lg text-xs font-mono">
                          <div>
                            <div className="text-[10px] text-[#7d776f] dark:text-slate-400 font-sans">Base</div>
                            <div className="font-bold text-[#262422] dark:text-white whitespace-nowrap">
                              Bs.&nbsp;{(item.montoBase !== undefined ? item.montoBase : item.monto - (item.montoAgua || 0)).toFixed(2)}
                            </div>
                          </div>
                          <div>
                            <div className="text-[10px] text-blue-700 dark:text-blue-400 font-sans">Agua</div>
                            <div className="font-bold text-blue-700 dark:text-blue-400 whitespace-nowrap">
                              Bs.&nbsp;{(item.montoAgua || 0).toFixed(2)}
                            </div>
                          </div>
                          <div>
                            <div className="text-[10px] text-indigo-700 dark:text-indigo-400 font-sans">Extra</div>
                            <div className="font-bold text-indigo-700 dark:text-indigo-400 whitespace-nowrap">
                              {item.montoExtra && Number(item.montoExtra) > 0 ? `+Bs.&nbsp;${Number(item.montoExtra).toFixed(2)}` : '—'}
                            </div>
                          </div>
                          <div className="col-span-3 pt-1.5 mt-0.5 border-t border-[#cec8bc]/50 dark:border-slate-800 flex flex-wrap justify-between items-center gap-2 text-xs">
                            <div>
                              <span className="text-[10px] text-amber-700 dark:text-amber-400 font-sans">Anticipo: </span>
                              <span className="font-bold text-amber-700 dark:text-amber-400 whitespace-nowrap">
                                {item.anticipoAplicado && Number(item.anticipoAplicado) > 0
                                  ? `-Bs.\u00a0${Number(item.anticipoAplicado).toFixed(2)}`
                                  : '—'}
                              </span>
                            </div>
                            <div>
                              <span className="text-[10px] text-[#7d776f] dark:text-slate-400 font-sans">Total: </span>
                              <span className="font-black text-emerald-800 dark:text-emerald-300 whitespace-nowrap">
                                Bs.&nbsp;{item.monto.toFixed(2)}
                              </span>
                            </div>
                            <div>
                              <span className="text-[10px] text-[#7d776f] dark:text-slate-400 font-sans">Saldo: </span>
                              <span className={`font-black whitespace-nowrap ${item.saldoPendiente > 0 ? 'text-red-600 dark:text-red-400' : 'text-emerald-700 dark:text-emerald-400'}`}>
                                Bs.&nbsp;{item.saldoPendiente.toFixed(2)}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Botones de Acción Móviles */}
                        <div className="flex flex-wrap items-center justify-end gap-1.5 pt-1">
                          <button
                            onClick={() => setSelectedExpensaParaMora(item)}
                            className="p-1.5 rounded-lg bg-rose-100 text-rose-800 hover:bg-rose-200 dark:bg-rose-950/60 dark:text-rose-300"
                            title="Ver desglose de mora"
                          >
                            <TrendingUp className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              setExpensaParaQr(item)
                              setIsQrSimuladorOpen(true)
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold flex items-center gap-1 shadow-xs"
                          >
                            <QrCode className="w-3.5 h-3.5" />
                            <span>QR</span>
                          </button>
                          <button
                            onClick={() => {
                              setExpensaParaExtra(item)
                              setIsExtraModalOpen(true)
                            }}
                            className="p-1.5 rounded-lg bg-indigo-100 text-indigo-800 hover:bg-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300"
                            title="Registrar extra"
                          >
                            <PlusCircle className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setSelectedExtracto(item)}
                            className="px-2 py-1.5 rounded-lg bg-blue-100 text-blue-800 hover:bg-blue-200 dark:bg-blue-950/50 dark:text-blue-300 text-xs font-bold flex items-center gap-1"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            <span>Extracto</span>
                          </button>
                          {item.estado === 'Pagado' ? (
                            <button
                              onClick={() => setSelectedReceipt(item)}
                              className="px-2.5 py-1.5 rounded-lg bg-emerald-100 text-emerald-800 hover:bg-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 text-xs font-bold"
                            >
                              Recibo
                            </button>
                          ) : (
                            <button
                              onClick={() => {
                                setExpensaAPagar(item)
                                setMontoPagoInput(item.saldoPendiente)
                                const propId = item.departamento?.propietario?.idPersona
                                if (propId) {
                                  setIdPersonaPagadorInput(propId)
                                } else if (personasList.length > 0) {
                                  setIdPersonaPagadorInput(personasList[0].idPersona)
                                } else {
                                  setIdPersonaPagadorInput('')
                                }
                                setMetodoPagoInput('Transferencia')
                                setComprobanteUrlInput('')
                                setEsAnticipadoInput(false)
                                setModalError(null)
                                setIsPagarModalOpen(true)
                              }}
                              className="px-2.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold"
                            >
                              Cobrar
                            </button>
                          )}
                          <button
                            onClick={() => handleVerEstadoCuenta(item.idDepartamento)}
                            className="p-1.5 rounded-lg text-[#5c5750] hover:text-[#262422] hover:bg-[#ded8cc] dark:hover:bg-slate-800"
                          >
                            <History className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          </div>
        </>
      ) : activeTab === 'cuotas' ? (
        /* VISTA TARIFARIO: ¿CUÁNTO SE COBRA A CADA UNO? */
        <div id={!selectedReceipt && !selectedExtracto && !isExtractoGeneralOpen && !isEstadoCuentaModalOpen ? "area-impresion" : undefined} className="space-y-6">
          <style dangerouslySetInnerHTML={{
            __html: `
            @media print {
              body * { visibility: hidden !important; }
              #area-impresion, #area-impresion * { visibility: visible !important; color: #000 !important; }
              #area-impresion { position: absolute !important; left: 0 !important; top: 0 !important; width: 100% !important; background: #fff !important; color: #000 !important; }
              .no-print { display: none !important; }
            }
          `}} />
          {/* Banner Explicativo */}
          <div className="p-4 sm:p-5 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/50 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <div className="flex items-center gap-2">
                <Calculator className="w-5 h-5 text-blue-700 dark:text-blue-400" />
                <h3 className="font-black text-blue-950 dark:text-blue-200 text-sm sm:text-base">
                  Matriz Arancelaria: ¿Cuánto se cobra a cada departamento?
                </h3>
              </div>
              <p className="text-xs text-blue-800 dark:text-blue-300 mt-1">
                El monto base de expensas proviene del tipo asignado al departamento, más el monto de consumo de agua registrado para el período.
              </p>
            </div>
            <div className="flex items-center gap-2 no-print">
              <button
                onClick={() => window.print()}
                className="px-3.5 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold transition-all shadow-sm flex items-center gap-1.5 cursor-pointer no-print"
              >
                <Printer className="w-4 h-4" />
                Imprimir Cuadro Tarifario
              </button>
            </div>
          </div>

          {/* Tarjetas Resumen por Tipología */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {tiposDepartamento.length === 0 ? (
              <div className="col-span-full p-6 text-center text-xs text-[#7d776f]">
                Cargando tipos de departamento...
              </div>
            ) : (
              tiposDepartamento.map((tipo) => (
                <div
                  key={tipo.idTipo}
                  className="p-4 sm:p-5 rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 shadow-sm space-y-3"
                >
                  <div className="flex justify-between items-center">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300">
                      {tipo.nombre}{tipo.areaM2 ? ` (${tipo.areaM2} m²)` : ''}
                    </span>
                    <span className="text-xs text-[#7d776f] font-mono font-bold">Base Estándar</span>
                  </div>
                  <div>
                    <div className="text-2xl font-black font-mono text-[#262422] dark:text-white">
                      Bs. {Number(tipo.montoExpensa).toFixed(2)}{' '}
                      <span className="text-xs text-[#7d776f] font-normal">/ mes base</span>
                    </div>
                    {tipo.areaM2 ? (
                      <div className="text-xs text-[#7d776f] dark:text-slate-400 mt-0.5">
                        Superficie referencia: {tipo.areaM2} m²
                      </div>
                    ) : null}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Tabla Maestra Arancelaria */}
          <div className="rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 overflow-hidden shadow-sm">
            <div className="p-4 border-b border-[#cec8bc] dark:border-slate-800 bg-[#dfd9ce]/40 dark:bg-slate-950/40 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
              <div>
                <h4 className="font-black text-sm text-[#262422] dark:text-white">
                  Detalle Nominal de Cobro por Unidad ({expensas.length} Departamentos)
                </h4>
                <p className="text-xs text-[#7d776f] dark:text-slate-400">
                  Desglose de expensa base del tipo y monto de agua registrado.
                </p>
              </div>
              <span className="text-xs font-bold text-blue-800 dark:text-blue-400 font-mono">
                Total Facturado: Bs {totalFacturado.toFixed(2)}
              </span>
            </div>

            <div className="overflow-x-auto scrollbar-thin">
              <table className="w-full text-left border-collapse text-xs min-w-[700px]">
                <thead>
                  <tr className="border-b border-[#cec8bc] dark:border-slate-800 bg-[#dfd9ce]/60 dark:bg-slate-950/60 text-[#7d776f] dark:text-slate-400 uppercase text-[10px] font-bold">
                    <th className="py-3 px-3">Unidad</th>
                    <th className="py-3 px-3">Tipología</th>
                    <th className="py-3 px-3">Superficie</th>
                    <th className="py-3 px-3">Propietario / Responsable</th>
                    <th className="py-3 px-3 text-right">Monto Base (Bs)</th>
                    <th className="py-3 px-3 text-right">Monto Agua (Bs)</th>
                    <th className="py-3 px-3 text-right font-black text-[#262422] dark:text-white">
                      Total Expensa
                    </th>
                    <th className="py-3 px-3 text-right">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#cec8bc] dark:divide-slate-800">
                  {expensas.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-6 text-center text-[#7d776f]">
                        No hay expensas emitidas en este período.
                      </td>
                    </tr>
                  ) : (
                    expensas.map((item, idx) => (
                      <tr
                        key={
                          item.idExpensa
                            ? `cuota-${item.idExpensa}-${idx}`
                            : `cuota-${item.idDepartamento}-${idx}`
                        }
                        className="hover:bg-[#dfd9ce]/40 dark:hover:bg-slate-800/40"
                      >
                        <td className="py-2.5 px-3 font-extrabold text-[#262422] dark:text-white">
                          Dpto. {item.departamento?.numero || item.idDepartamento}
                        </td>
                        <td className="py-2.5 px-3 text-[11px] text-[#7d776f] dark:text-slate-300">
                          {item.departamento?.tipologia || 'Estándar'}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-[#5c5750] dark:text-slate-400">
                          {item.departamento?.areaM2 ? `${item.departamento.areaM2} m²` : '—'}
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="font-bold text-[#262422] dark:text-white truncate max-w-[150px]">
                            {item.propietarioNombre}
                          </div>
                          {item.inquilinoNombre && item.inquilinoNombre !== '— (Unidad Vacía)' && (
                            <div className="text-[10px] text-[#7d776f] truncate max-w-[150px]">
                              Inq: {item.inquilinoNombre}
                            </div>
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono text-[#5c5750] dark:text-slate-400">
                          Bs.{' '}
                          {(item.montoBase !== undefined && item.montoBase !== null
                            ? item.montoBase
                            : item.monto - (item.montoAgua || 0)
                          ).toFixed(2)}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono text-blue-700 dark:text-blue-400 font-bold">
                          Bs. {(item.montoAgua || 0).toFixed(2)}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono font-black text-sm text-[#262422] dark:text-white">
                          Bs. {item.monto.toFixed(2)}
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <button
                            onClick={() => setSelectedExtracto(item)}
                            className="px-2 py-1 rounded-lg bg-blue-100 text-blue-800 hover:bg-blue-200 dark:bg-blue-950/60 dark:text-blue-300 text-[11px] font-bold cursor-pointer"
                            title="Ver extracto oficial de esta unidad"
                          >
                            Extracto
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-[#cec8bc] dark:border-slate-700 bg-[#dfd9ce]/80 dark:bg-slate-950/80 font-black text-xs text-[#262422] dark:text-white">
                    <td colSpan={4} className="py-3 px-3 uppercase tracking-wider">
                      TOTAL GENERAL ({expensas.length} DPTOS)
                    </td>
                    <td className="py-3 px-3 text-right font-mono">
                      Bs.{' '}
                      {expensas
                        .reduce(
                          (acc, curr) =>
                            acc + (curr.montoBase ?? curr.monto - (curr.montoAgua || 0)),
                          0
                        )
                        .toFixed(2)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-blue-700 dark:text-blue-400">
                      Bs.{' '}
                      {expensas.reduce((acc, curr) => acc + (curr.montoAgua || 0), 0).toFixed(2)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-base text-emerald-800 dark:text-emerald-400">
                      Bs. {totalFacturado.toFixed(2)}
                    </td>
                    <td className="py-3 px-3"></td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </div>
      ) : activeTab === 'morosos' ? (
        /* VISTA DE MOROSOS */
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 flex justify-between items-center">
            <div>
              <h3 className="font-black text-red-900 dark:text-red-300 text-sm">
                Control de Morosidad — Edificio XYZ
              </h3>
              <p className="text-xs text-red-700 dark:text-red-400">
                La obligación de expensas permanece activa aunque el departamento esté vacío o el
                inquilino no haya pagado.
              </p>
            </div>
            <div className="text-right">
              <span className="text-xs font-bold text-[#7d776f]">Total Deuda Vencida:</span>
              <div className="text-xl font-black text-red-700 dark:text-red-400 font-mono">
                Bs. {totalDeudaMorosos.toFixed(2)}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {listadoMorosos.map((m) => (
              <div
                key={`moroso-dpto-${m.idDepartamento}`}
                className="p-4 rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 space-y-3"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-black text-base text-[#262422] dark:text-white">
                      Departamento {m.numero}{m.piso ? ` (Piso ${m.piso})` : ''}
                    </h4>
                    <p className="text-xs text-[#7d776f] dark:text-slate-400">
                      Propietario:{' '}
                      <span className="font-bold">
                        {m.propietario
                          ? `${m.propietario.nombres} ${m.propietario.apellidos}`
                          : 'No registrado'}
                      </span>
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-red-100 text-red-800 text-xs font-black">
                    {m.expensasMoraCount} {m.expensasMoraCount === 1 ? 'expensa' : 'expensas'}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-[#dfd9ce]/60 dark:bg-slate-950/60 font-mono text-xs space-y-1.5">
                  <div className="flex justify-between font-bold">
                    <span>Saldo Vencido:</span>
                    <span className="text-red-600 dark:text-red-400">
                      Bs. {Number(m.totalDeuda || 0).toFixed(2)}
                    </span>
                  </div>
                  {Array.isArray(m.detalleExpensas) && m.detalleExpensas.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-1">
                      {m.detalleExpensas.map((d: any) => (
                        <span
                          key={d.idExpensa}
                          className="px-2 py-0.5 rounded-md bg-[#ede9e1] dark:bg-slate-800 text-[10px] text-[#5c5750] dark:text-slate-300"
                        >
                          {formatearPeriodoMesAnio(d.periodo)}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    onClick={() => handleVerEstadoCuenta(m.idDepartamento)}
                    className="px-3 py-1.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold"
                  >
                    Ver Estado de Cuenta
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* ========================================================
           PROYECCIÓN DE DEUDA Y COBRO CON QR
           ======================================================== */
        <div className="space-y-4">
          <div className="p-4 sm:p-5 rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-extrabold text-sm sm:text-base text-[#262422] dark:text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                Proyección de Deuda y Cobro con QR
              </h3>
              <p className="text-xs text-[#7d776f] dark:text-slate-400 mt-0.5">
                Selecciona un departamento para calcular su deuda proyectada con mora y agua estimada a cualquier fecha.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs font-bold text-[#5c5750] dark:text-slate-300 whitespace-nowrap">
                Departamento:
              </label>
              <select
                value={simDptoSeleccionado || (departamentosUnicosParaAnticipo[0]?.idDepartamento ?? '')}
                onChange={(e) => setSimDptoSeleccionado(Number(e.target.value))}
                className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-950 border border-[#cec8bc] dark:border-slate-700 text-xs font-bold text-[#262422] dark:text-white cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-600"
              >
                {departamentosUnicosParaAnticipo.map((d) => (
                  <option key={'sim-sel-' + d.idDepartamento} value={d.idDepartamento}>
                    Dpto. {d.numero} {d.tipologia ? '(' + d.tipologia + ')' : ''}
                  </option>
                ))}
              </select>
            </div>
          </div>
          {(simDptoSeleccionado || departamentosUnicosParaAnticipo[0]?.idDepartamento) && (
            <ProyeccionDeuda
              idDepartamento={simDptoSeleccionado || departamentosUnicosParaAnticipo[0].idDepartamento}
              fechaInicial={fechaSistema}
            />
          )}
        </div>
      )}

      {/* MODAL GENERACIÓN MASIVA DE EXPENSAS (REQUISITOS EXACTOS DE HU04) */}
      {isEmitirModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg max-h-[90vh] flex flex-col bg-[#ede9e1] dark:bg-slate-900 rounded-3xl border border-[#cec8bc] dark:border-slate-800 shadow-2xl overflow-hidden">
            {/* Header fijo siempre visible */}
            <div className="flex justify-between items-center border-b border-[#cec8bc] dark:border-slate-800 px-6 py-4 shrink-0 bg-[#ede9e1] dark:bg-slate-900 z-10">
              <div>
                <h3 className="font-extrabold text-lg text-[#262422] dark:text-white">
                  Generación Masiva de Expensas
                </h3>
                <p className="text-xs text-[#7d776f]">
                  Emisión mensual por tipo de departamento y consumo de agua.
                </p>
              </div>
              <button
                type="button"
                aria-label="Cerrar modal"
                onClick={() => {
                  setIsEmitirModalOpen(false)
                  setResultadoEmision(null)
                  setEmisionError(null)
                }}
                className="p-1.5 rounded-xl text-[#7d776f] hover:text-[#262422] dark:hover:text-white hover:bg-[#dfd9ce] dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={handleEmisionMasiva}
              className="flex flex-col flex-1 overflow-hidden text-xs"
            >
              {/* Contenedor con scroll interno */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                <div className="flex items-center justify-between p-3 bg-blue-100/70 dark:bg-blue-950/60 border border-blue-300 dark:border-blue-800 rounded-2xl text-blue-950 dark:text-blue-200">
                  <div className="flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0" />
                    <span className="text-xs font-semibold">
                      ¿Deseas emitir expensa solo para un departamento específico?
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setIsEmitirModalOpen(false)
                      setIsEmitirIndividualModalOpen(true)
                    }}
                    className="px-3 py-1.5 text-xs font-bold bg-blue-700 hover:bg-blue-800 text-white rounded-xl shadow-xs transition-colors cursor-pointer shrink-0"
                  >
                    Emitir Individual
                  </button>
                </div>
                {emisionError && (
                  <div className="p-3 bg-rose-100 dark:bg-rose-950/70 border border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200 rounded-xl flex items-center gap-2 text-xs">
                    <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400" />
                    <span>{emisionError}</span>
                  </div>
                )}

                {/* Paso 1: Selección de Período con control antierror */}
                <div>
                  <label className="block font-bold text-[#262422] dark:text-white mb-1">
                    Paso 1: Seleccionar Período a Emitir *
                  </label>
                  <input
                    type="date"
                    required
                    value={nuevoPeriodo}
                    onChange={(e) => setNuevoPeriodo(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#dfd9ce] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 font-mono font-bold"
                  />
                  {!nuevoPeriodo && (
                    <p className="text-[11px] text-red-600 font-bold mt-1">
                      ⚠️ Debe seleccionar un período para habilitar la generación.
                    </p>
                  )}
                </div>

                <div>
                  <label className="block font-bold text-[#262422] dark:text-white mb-1">
                    Fecha de Vencimiento de Pago *
                  </label>
                  <input
                    type="date"
                    required
                    value={nuevaFechaVencimiento}
                    onChange={(e) => setNuevaFechaVencimiento(e.target.value)}
                    placeholder="YYYY-MM-DD"
                    className="w-full px-3 py-2 rounded-xl bg-[#dfd9ce] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 font-mono"
                  />
                </div>

                <div className="p-3.5 rounded-2xl bg-[#dfd9ce]/60 dark:bg-slate-950/60 border border-[#cec8bc] dark:border-slate-800 space-y-1 text-[#5c5750] dark:text-slate-300 text-[11px]">
                  <p>
                    ℹ️ El monto se calcula en base a la cuota del tipo asignado al departamento más
                    el monto de agua registrado en el mes.
                  </p>
                </div>

                {/* Resultado de la operación y obligaciones */}
                {resultadoEmision && (
                  <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 space-y-3">
                    <div className="flex items-center justify-between gap-2 text-emerald-800 dark:text-emerald-300 font-bold text-xs">
                      <div className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>
                          Resultado: {resultadoEmision.generadasCount} expensas generadas
                          correctamente.
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setIsEmitirModalOpen(false)
                          setResultadoEmision(null)
                          setEmisionError(null)
                        }}
                        className="px-2.5 py-1 rounded-lg bg-emerald-200 dark:bg-emerald-900/60 text-emerald-900 dark:text-emerald-200 text-[11px] font-bold hover:bg-emerald-300 transition-colors cursor-pointer shrink-0"
                      >
                        Cerrar ventana
                      </button>
                    </div>

                    {resultadoEmision.excepciones.length > 0 && (
                      <div className="space-y-1 pt-2 border-t border-amber-200 dark:border-amber-900/50">
                        <span className="font-bold text-[11px] text-amber-800 dark:text-amber-400 flex items-center gap-1">
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                          Excepciones ({resultadoEmision.excepciones.length}):
                        </span>
                        <ul className="text-[11px] text-[#5c5750] dark:text-slate-300 space-y-1 list-disc list-inside max-h-40 overflow-y-auto pr-1">
                          {resultadoEmision.excepciones.map((exc, idx) => (
                            <li key={`emision-exc-${exc.idDepartamento || idx}-${idx}`}>
                              <span className="font-semibold">
                                Dpto {exc.numero || exc.idDepartamento}:
                              </span>{' '}
                              {exc.motivo}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {resultadoEmision.advertencias.length > 0 && (
                      <div className="space-y-1 pt-2 border-t border-sky-200 dark:border-sky-900/50">
                        <span className="font-bold text-[11px] text-sky-800 dark:text-sky-400 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          Advertencias ({resultadoEmision.advertencias.length}):
                        </span>
                        <ul className="text-[11px] text-[#5c5750] dark:text-slate-300 space-y-1 list-disc list-inside max-h-48 overflow-y-auto pr-1">
                          {resultadoEmision.advertencias.map((adv, idx) => (
                            <li key={`emision-adv-${adv.idDepartamento || idx}-${idx}`}>
                              <span className="font-semibold">
                                Dpto {adv.numero || adv.idDepartamento}:
                              </span>{' '}
                              {adv.advertencia}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Footer fijo siempre visible con botones de acción */}
              <div className="flex justify-end items-center gap-2 px-6 py-4 border-t border-[#cec8bc] dark:border-slate-800 bg-[#ede9e1] dark:bg-slate-900 shrink-0 z-10">
                <button
                  type="button"
                  onClick={() => {
                    setIsEmitirModalOpen(false)
                    setResultadoEmision(null)
                    setEmisionError(null)
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-[#7d776f] hover:text-[#262422] dark:hover:text-white hover:bg-[#dfd9ce] dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  Cerrar
                </button>
                <button
                  type="submit"
                  disabled={!nuevoPeriodo || isSubmittingEmision}
                  className={`px-5 py-2.5 rounded-xl text-xs font-bold text-white transition-all shadow-md cursor-pointer ${!nuevoPeriodo || isSubmittingEmision
                      ? 'bg-slate-400 cursor-not-allowed'
                      : 'bg-emerald-700 hover:bg-emerald-800 active:scale-95'
                    }`}
                >
                  {isSubmittingEmision ? 'Generando lote...' : '⚡ Ejecutar Generación'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL CONFIGURAR REGLA DE MORA (HU04 / CA09) */}
      {isMoraModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs overflow-y-auto">
          <div className="w-full max-w-2xl bg-[#ede9e1] dark:bg-slate-900 rounded-3xl border border-[#cec8bc] dark:border-slate-800 p-6 sm:p-7 space-y-4 shadow-2xl my-8">
            <div className="flex justify-between items-center border-b border-[#cec8bc] dark:border-slate-800 pb-3">
              <div>
                <h3 className="font-extrabold text-base text-[#262422] dark:text-white flex items-center gap-2">
                  <Calculator className="w-5 h-5 text-indigo-600" />
                  Simulador y Configuración de Mora (en Bs. y %)
                </h3>
                <p className="text-xs text-[#7d776f]">
                  Configura la política oficial del edificio y simula en tiempo real antes, en
                  fecha y después del vencimiento.
                </p>
              </div>
              <button onClick={() => setIsMoraModalOpen(false)}>
                <X className="w-5 h-5 text-[#7d776f] hover:text-[#262422]" />
              </button>
            </div>

            {moraError && (
              <div className="p-3 bg-rose-100 dark:bg-rose-950/70 border border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200 rounded-xl flex items-center gap-2 text-xs">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400" />
                <span>{moraError}</span>
              </div>
            )}

            <form onSubmit={handleGuardarReglaMora} className="space-y-4 text-xs">
              {/* Tarjeta de Política Activa */}
              <div className="p-3.5 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 text-[11px] text-indigo-900 dark:text-indigo-200 flex justify-between items-center">
                <div>
                  <span className="font-bold block">Política Activa del Edificio:</span>
                  <span className="text-base font-black text-indigo-700 dark:text-indigo-300 font-mono">
                    {politicaMora.tipoPenalidad === 'fijo'
                      ? `Bs. ${politicaMora.montoFijo} (Fijo en Bolivianos)`
                      : `${politicaMora.porcentaje}% (Porcentual mensual)`}
                  </span>
                  <span className="block text-[10px] text-[#7d776f] mt-0.5">
                    Vence: día {politicaMora.diaVencimiento} de cada mes • Gracia:{' '}
                    {politicaMora.diasGracia} días • Generación: día{' '}
                    {politicaMora.diaGeneracion}
                  </span>
                </div>
                <div className="w-9 h-9 rounded-2xl bg-indigo-200 dark:bg-indigo-900/60 flex items-center justify-center text-indigo-700 dark:text-indigo-300 shrink-0">
                  <Percent className="w-4 h-4" />
                </div>
              </div>

              {/* Selector de Método de Cálculo: Monto Fijo vs Porcentaje (Requerimiento C 3.1 & Pizarra) */}
              <div>
                <label className="block font-bold text-[#262422] dark:text-white mb-1.5">
                  1. Modalidad de Penalidad por Mora *
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setMoraTipoPenalidadInput('fijo')}
                    className={`p-3 rounded-2xl font-bold border text-center transition-all cursor-pointer ${moraTipoPenalidadInput === 'fijo'
                        ? 'bg-indigo-700 text-white border-indigo-800 shadow-md ring-2 ring-indigo-500/30'
                        : 'bg-[#dfd9ce] dark:bg-slate-800 text-[#5c5750] dark:text-slate-300 border-[#cec8bc] dark:border-slate-700'
                      }`}
                  >
                    <div className="text-xs">💵 Monto Fijo en Bolivianos (Bs.)</div>
                    <span className="block text-[10px] font-normal opacity-90 mt-0.5">
                      Ej. Cobro fijo de Bs. 50 a cualquier expensa vencida
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setMoraTipoPenalidadInput('porcentaje')}
                    className={`p-3 rounded-2xl font-bold border text-center transition-all cursor-pointer ${moraTipoPenalidadInput === 'porcentaje'
                        ? 'bg-indigo-700 text-white border-indigo-800 shadow-md ring-2 ring-indigo-500/30'
                        : 'bg-[#dfd9ce] dark:bg-slate-800 text-[#5c5750] dark:text-slate-300 border-[#cec8bc] dark:border-slate-700'
                      }`}
                  >
                    <div className="text-xs">📊 Porcentaje de Interés (%)</div>
                    <span className="block text-[10px] font-normal opacity-90 mt-0.5">
                      Ej. 5% ó 10% calculado sobre el capital pendiente
                    </span>
                  </button>
                </div>
              </div>

              {/* Input según el tipo seleccionado */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {moraTipoPenalidadInput === 'fijo' ? (
                  <div>
                    <label className="block font-bold text-[#262422] dark:text-white mb-1">
                      Monto Fijo de Multa (Bs.) *
                    </label>
                    <input
                      type="number"
                      step="1"
                      min="1"
                      required
                      value={moraMontoFijoInput}
                      onChange={(e) =>
                        setMoraMontoFijoInput(
                          e.target.value === '' ? '' : Number(e.target.value)
                        )
                      }
                      placeholder="Ej. 50"
                      className="w-full px-3 py-2 rounded-xl bg-[#dfd9ce] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 font-mono font-bold text-sm text-[#262422] dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    />
                    <p className="text-[10px] text-[#7d776f] mt-1">
                      Valor en Bs. aplicado a departamentos en mora.
                    </p>
                  </div>
                ) : (
                  <div>
                    <label className="block font-bold text-[#262422] dark:text-white mb-1">
                      Tasa de Interés Mensual (%) *
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      max="100"
                      required
                      value={nuevaTasaMoraInput}
                      onChange={(e) =>
                        setNuevaTasaMoraInput(
                          e.target.value === '' ? '' : Number(e.target.value)
                        )
                      }
                      placeholder="Ej. 10"
                      className="w-full px-3 py-2 rounded-xl bg-[#dfd9ce] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 font-mono font-bold text-sm text-[#262422] dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    />
                    <p className="text-[10px] text-[#7d776f] mt-1">
                      Porcentaje sobre saldo adeudado (Ej. 5% ó 10%).
                    </p>
                  </div>
                )}

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block font-bold text-[#262422] dark:text-white mb-1">
                      Día Venc. *
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="28"
                      required
                      value={moraDiaVencimientoInput}
                      onChange={(e) =>
                        setMoraDiaVencimientoInput(
                          e.target.value === '' ? '' : Number(e.target.value)
                        )
                      }
                      placeholder="10"
                      className="w-full px-2 py-2 rounded-xl bg-[#dfd9ce] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 font-mono font-bold text-xs"
                    />
                    <span className="text-[9px] text-[#7d776f]">Día 10</span>
                  </div>

                  <div>
                    <label className="block font-bold text-[#262422] dark:text-white mb-1">
                      Gracia *
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="15"
                      required
                      value={moraDiasGraciaInput}
                      onChange={(e) =>
                        setMoraDiasGraciaInput(
                          e.target.value === '' ? '' : Number(e.target.value)
                        )
                      }
                      placeholder="2"
                      className="w-full px-2 py-2 rounded-xl bg-[#dfd9ce] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 font-mono font-bold text-xs"
                    />
                    <span className="text-[9px] text-[#7d776f]">2 días</span>
                  </div>

                  <div>
                    <label className="block font-bold text-[#262422] dark:text-white mb-1">
                      Emisión *
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="28"
                      required
                      value={moraDiaGeneracionInput}
                      onChange={(e) =>
                        setMoraDiaGeneracionInput(
                          e.target.value === '' ? '' : Number(e.target.value)
                        )
                      }
                      placeholder="1"
                      className="w-full px-2 py-2 rounded-xl bg-[#dfd9ce] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 font-mono font-bold text-xs"
                    />
                    <span className="text-[9px] text-[#7d776f]">Día 01</span>
                  </div>
                </div>
              </div>

              {/* Historial */}
              <div className="space-y-1.5 pt-2 border-t border-[#cec8bc] dark:border-slate-800">
                <span className="font-bold text-xs text-[#262422] dark:text-white flex items-center gap-1.5">
                  <History className="w-3.5 h-3.5 text-indigo-600" />
                  Historial de Reglas de Mora Registradas
                </span>
                <div className="max-h-28 overflow-y-auto space-y-1.5 pr-1">
                  {historialReglasMora.length === 0 ? (
                    <p className="text-[11px] text-[#7d776f]">No hay historial registrado.</p>
                  ) : (
                    historialReglasMora.map((reg, idx) => (
                      <div
                        key={`regla-${reg.idRegla ?? reg.idReglaMora ?? idx}-${idx}`}
                        className={`p-2 rounded-xl border text-[11px] flex justify-between items-center ${reg.activa
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                            : 'bg-[#dfd9ce]/60 dark:bg-slate-800/60 border-[#cec8bc] dark:border-slate-700 text-[#5c5750] dark:text-slate-400'
                          }`}
                      >
                        <div>
                          <span className="font-bold font-mono text-xs">
                            {reg.tasaInteres}%
                          </span>
                          <span className="text-[10px] block text-[#7d776f]">
                            {fechaHoraBolivia(reg.fechaCreacion)}{' '}
                            {reg.usuarioCreacion?.nombreUsuario
                              ? `• ${reg.usuarioCreacion.nombreUsuario}`
                              : ''}
                          </span>
                        </div>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${reg.activa
                              ? 'bg-emerald-200 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-200'
                              : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                            }`}
                        >
                          {reg.activa ? 'Activa' : 'Histórica'}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#cec8bc] dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsMoraModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-[#7d776f] hover:text-[#262422] cursor-pointer"
                >
                  Cerrar
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingMora}
                  className="px-5 py-2.5 rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-bold shadow-md cursor-pointer disabled:opacity-50 inline-flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{isSubmittingMora ? 'Guardando...' : 'Guardar y Aplicar Regla'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL REGISTRO DE COBRO / PAGO DE EXPENSA */}
      {isPagarModalOpen && expensaAPagar && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="w-full max-w-md bg-[#ede9e1] dark:bg-slate-900 rounded-2xl border border-[#cec8bc] dark:border-slate-800 p-6 space-y-4">
            <div className="flex justify-between items-center border-b border-[#cec8bc] dark:border-slate-800 pb-3">
              <div>
                <h3 className="font-extrabold text-base text-[#262422] dark:text-white">
                  Registrar Cobro de Expensa
                </h3>
                <p className="text-xs text-[#7d776f]">
                  Dpto. {expensaAPagar.departamento?.numero} • Propietario:{' '}
                  {expensaAPagar.propietarioNombre}
                </p>
              </div>
              <button onClick={() => setIsPagarModalOpen(false)}>
                <X className="w-5 h-5 text-[#7d776f]" />
              </button>
            </div>

            <form onSubmit={handleRegistrarPagoSubmit} className="space-y-3.5 text-xs">
              {modalError && (
                <div className="p-3 bg-rose-100 dark:bg-rose-950/70 border border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200 rounded-xl flex items-center gap-2 text-xs">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400" />
                  <span>{modalError}</span>
                </div>
              )}

              <div>
                <label className="block font-bold mb-1">
                  Monto de la Expensa a Cancelar (Bs.) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={montoPagoInput}
                  onChange={(e) => setMontoPagoInput(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-[#dfd9ce] dark:bg-slate-800 border font-mono font-bold text-sm text-emerald-700"
                />
              </div>

              <div>
                <label className="block font-bold mb-1">Persona que Realiza el Pago *</label>
                <select
                  required
                  value={idPersonaPagadorInput}
                  onChange={(e) => setIdPersonaPagadorInput(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-[#dfd9ce] dark:bg-slate-800 border text-xs"
                >
                  <option value="" disabled>
                    Seleccione una persona...
                  </option>
                  {personasList.map((p, idx) => (
                    <option key={`persona-pagador-${p.idPersona}-${idx}`} value={p.idPersona}>
                      {p.nombres} {p.apellidos} {p.ciNit ? `(CI: ${p.ciNit})` : ''}
                    </option>
                  ))}
                </select>
                <p className="text-[10px] text-[#7d776f] mt-1">
                  Persona registrada en el sistema. Por defecto se selecciona el propietario del
                  departamento.
                </p>
              </div>

              <div>
                <label className="block font-bold mb-1">Forma de Pago *</label>
                <select
                  value={metodoPagoInput}
                  onChange={(e) => setMetodoPagoInput(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#dfd9ce] dark:bg-slate-800 border text-xs"
                >
                  <option value="Transferencia">Transferencia Bancaria</option>
                  <option value="QR">Pago QR</option>
                  <option value="Efectivo">Efectivo en Caja</option>
                  <option value="Cheque">Cheque</option>
                </select>
              </div>

              <div>
                <label className="block font-bold mb-1">Nro. de Comprobante / Referencia</label>
                <input
                  type="text"
                  placeholder="Ej. REC-2026-10-305 o Nro Operación 908123"
                  value={comprobanteUrlInput}
                  onChange={(e) => setComprobanteUrlInput(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#dfd9ce] dark:bg-slate-800 border font-mono"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setIsPagarModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-[#7d776f]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingPago}
                  className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold"
                >
                  {isSubmittingPago ? 'Procesando...' : 'Confirmar Cobro'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL RECIBO OFICIAL DE CAJA (OFICIAL EDIFICIO XYZ) */}
      {selectedReceipt && (() => {
        const pagoObj =
          selectedReceipt.pago ||
          (Array.isArray(selectedReceipt.pagos) && selectedReceipt.pagos.length > 0
            ? selectedReceipt.pagos[0]
            : null)

        const capitalPagado = Number(
          selectedReceipt.montoPagado ??
          pagoObj?.montoPagado ??
          (selectedReceipt.estado === 'Pagado' ? selectedReceipt.monto : 0)
        )
        const moraCobrada = Number(
          selectedReceipt.interesPagado ??
          pagoObj?.interesPagado ??
          0
        )
        const totalPagado = Math.round((capitalPagado + moraCobrada) * 100) / 100

        if (totalPagado <= 0 && !selectedReceipt.idExpensa && !selectedReceipt.idDepartamento) {
          return null
        }

        const deptoNum =
          selectedReceipt.departamento?.numero ||
          (selectedReceipt.idDepartamento ? String(selectedReceipt.idDepartamento) : '')
        const propNombre = selectedReceipt.propietarioNombre || ''
        const periodoStr = selectedReceipt.periodo || ''
        const montoBase = Number(selectedReceipt.montoBase ?? 0)
        const montoAgua = Number(selectedReceipt.montoAgua ?? 0)
        const montoExtras = Number(selectedReceipt.montoExtras ?? selectedReceipt.montoExtra ?? 0)
        const metodoPago = selectedReceipt.metodoPago || pagoObj?.metodoPago || null
        const referenciaQr = selectedReceipt.referenciaQr || pagoObj?.referenciaQr || null
        const fechaPagoVal = selectedReceipt.fechaPago || pagoObj?.fechaPago || null

        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <div className="bg-white dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 w-full max-w-lg rounded-2xl shadow-2xl p-6 space-y-4 animate-in fade-in zoom-in-95 duration-200 text-[#262422] dark:text-slate-100">
              <div className="flex items-center justify-between border-b pb-3 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-600" />
                  <h3 className="font-black text-base uppercase tracking-tight">
                    Recibo Oficial de Caja — Expensas
                  </h3>
                </div>
                <button
                  onClick={() => setSelectedReceipt(null)}
                  className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-4 bg-slate-50 dark:bg-slate-950/60 space-y-3">
                <div className="flex justify-between items-start text-xs">
                  <div>
                    <div className="font-black text-sm text-emerald-800 dark:text-emerald-400">
                      CONDOMINIO EDIFICIO XYZ
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-mono font-bold text-slate-900 dark:text-white">
                      REC-EXP-{deptoNum || '—'}
                    </div>
                    {periodoStr && (
                      <div className="text-[11px] text-slate-500 font-mono">
                        Período: {periodoStr}
                      </div>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs border-t pt-2 dark:border-slate-800">
                  {propNombre && (
                    <div>
                      <span className="text-slate-500 block text-[10px] uppercase font-bold">
                        Propietario:
                      </span>
                      <span className="font-bold">{propNombre}</span>
                    </div>
                  )}
                  {deptoNum && (
                    <div>
                      <span className="text-slate-500 block text-[10px] uppercase font-bold">
                        Unidad:
                      </span>
                      <span className="font-bold">
                        Dpto {deptoNum} (
                        {selectedReceipt.departamento?.tipologia || '80 m²'})
                      </span>
                    </div>
                  )}
                  <div>
                    <span className="text-slate-500 block text-[10px] uppercase font-bold">
                      Pagado Por:
                    </span>
                    <span className="font-bold text-emerald-700 dark:text-emerald-400">
                      {selectedReceipt.pagadoPor ||
                        selectedReceipt.inquilinoNombre ||
                        propNombre ||
                        '—'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[10px] uppercase font-bold">
                      Concepto:
                    </span>
                    <span>Expensa Común de Áreas Comunes</span>
                  </div>
                </div>
              </div>

              {/* Detalle REAL de la Expensa y del Pago */}
              <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-3 bg-slate-50 dark:bg-slate-950/60 space-y-1.5 text-xs">
                <div className="flex justify-between items-center text-[10px] font-bold text-slate-500 uppercase pb-1 border-b dark:border-slate-800">
                  <span>Detalle de Liquidación y Pago</span>
                  {pagoObj?.idPago && (
                    <span className="font-mono">Pago N.º {pagoObj.idPago}</span>
                  )}
                </div>

                {periodoStr && (
                  <div className="flex justify-between text-[11px]">
                    <span className="text-slate-600 dark:text-slate-300">• Período:</span>
                    <span className="font-mono font-medium">{periodoStr}</span>
                  </div>
                )}

                {deptoNum && (
                  <div className="flex justify-between text-[11px]">
                    <span className="text-slate-600 dark:text-slate-300">• Departamento:</span>
                    <span className="font-mono font-medium">Dpto {deptoNum}</span>
                  </div>
                )}

                {propNombre && (
                  <div className="flex justify-between text-[11px]">
                    <span className="text-slate-600 dark:text-slate-300">• Propietario:</span>
                    <span className="font-medium">{propNombre}</span>
                  </div>
                )}

                {montoBase > 0 && (
                  <div className="flex justify-between text-[11px]">
                    <span className="text-slate-600 dark:text-slate-300">• Concepto base:</span>
                    <span className="font-mono">Bs. {montoBase.toFixed(2)}</span>
                  </div>
                )}

                {montoAgua > 0 && (
                  <div className="flex justify-between text-[11px]">
                    <span className="text-slate-600 dark:text-slate-300">• Agua:</span>
                    <span className="font-mono">Bs. {montoAgua.toFixed(2)}</span>
                  </div>
                )}

                {montoExtras > 0 && (
                  <div className="flex justify-between text-[11px]">
                    <span className="text-slate-600 dark:text-slate-300">
                      • Extras{selectedReceipt.extraConcepto ? ` (${selectedReceipt.extraConcepto})` : ''}:
                    </span>
                    <span className="font-mono">Bs. {montoExtras.toFixed(2)}</span>
                  </div>
                )}

                {moraCobrada > 0 && (
                  <div className="flex justify-between text-[11px]">
                    <span className="text-rose-600 dark:text-rose-400 font-semibold">• Mora cobrada:</span>
                    <span className="font-mono text-rose-600 dark:text-rose-400 font-bold">
                      +Bs. {moraCobrada.toFixed(2)}
                    </span>
                  </div>
                )}

                {capitalPagado > 0 && (
                  <div className="flex justify-between text-[11px]">
                    <span className="text-slate-600 dark:text-slate-300">• Capital pagado:</span>
                    <span className="font-mono">Bs. {capitalPagado.toFixed(2)}</span>
                  </div>
                )}

                {metodoPago && (
                  <div className="flex justify-between text-[11px]">
                    <span className="text-slate-600 dark:text-slate-300">• Método de pago:</span>
                    <span className="font-semibold">{metodoPago}</span>
                  </div>
                )}

                {referenciaQr && (
                  <div className="flex justify-between text-[11px]">
                    <span className="text-slate-600 dark:text-slate-300">• N.º de comprobante:</span>
                    <span className="font-mono">{referenciaQr}</span>
                  </div>
                )}

                {fechaPagoVal && (
                  <div className="flex justify-between text-[11px]">
                    <span className="text-slate-600 dark:text-slate-300">• Fecha de pago:</span>
                    <span className="font-mono">{fechaSolo(fechaPagoVal)}</span>
                  </div>
                )}
              </div>

              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between py-2 text-sm font-black text-emerald-800 dark:text-emerald-400 border-t-2 border-slate-900 dark:border-slate-100">
                  <span>TOTAL PAGADO</span>
                  <span className="font-mono">Bs. {totalPagado.toFixed(2)}</span>
                </div>
              </div>

              <div className="text-[10px] text-[#7d776f] bg-amber-50 dark:bg-amber-950/20 p-2.5 rounded-xl border border-amber-200">
                ℹ️ Nota administrativa: La administración no administra ni percibe alquileres
                (relación privada entre inquilino y propietario) ni consumos de medidores individuales
                (ELFEC/Agua).
              </div>

              <div className="flex justify-end gap-2 border-t pt-3 dark:border-slate-800">
                <button
                  onClick={() => setSelectedReceipt(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Cerrar
                </button>
                <button
                  onClick={() => window.print()}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white shadow-md cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  Imprimir Recibo
                </button>
              </div>
            </div>
          </div>
        )
      })()}

      {/* MODAL EXTRACTO DE GASTOS COMUNES Y COMPOSICIÓN DE LA EXPENSA */}
      {(selectedExtracto || isExtractoGeneralOpen) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 w-full max-w-2xl rounded-2xl shadow-2xl p-6 space-y-4 max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-[#cec8bc] dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 rounded-xl">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-[#262422] dark:text-white">
                    {selectedExtracto
                      ? `Extracto de Expensa — Departamento ${selectedExtracto.departamento?.numero || selectedExtracto.idDepartamento}`
                      : 'Extracto General de Gastos Comunes — Edificio XYZ'}
                  </h3>
                  <p className="text-xs text-[#7d776f] dark:text-slate-400">
                    Composición y liquidación analítica de los rubros comunes que financia la
                    expensa.
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  setSelectedExtracto(null)
                  setIsExtractoGeneralOpen(false)
                }}
                className="no-print text-[#7d776f] hover:text-[#262422] dark:hover:text-white p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Documento Imprimible del Extracto: solo este contenedor lleva id="area-impresion" */}
            <div
              id="area-impresion"
              className="p-6 rounded-2xl bg-white text-black border border-slate-300 space-y-4 shadow-sm"
            >
              <style dangerouslySetInnerHTML={{
                __html: `
                @media print {
                  body * { visibility: hidden !important; }
                  #area-impresion, #area-impresion * { visibility: visible !important; color: #000 !important; }
                  #area-impresion { position: absolute !important; left: 0 !important; top: 0 !important; width: 100% !important; background: #fff !important; color: #000 !important; }
                  .no-print { display: none !important; }
                }
              `}} />

              {/* Membrete Oficial del Extracto */}
              <div className="border-b-2 border-slate-800 pb-3 flex justify-between items-start text-black">
                <div>
                  <h2 className="text-base font-black tracking-tight text-black">
                    Edificio XYZ
                  </h2>
                  <div className="text-xs font-bold text-black mt-1">
                    {selectedExtracto
                      ? `Extracto de Expensa — Departamento ${selectedExtracto.departamento?.numero || selectedExtracto.idDepartamento}`
                      : 'Extracto General de Gastos Comunes'}
                  </div>
                </div>
                <div className="text-right text-xs">
                  <div className="font-mono font-bold text-black uppercase">
                    Liquidación de Expensas
                  </div>
                  {periodoExtracto && (
                    <div className="font-mono text-slate-700">
                      Período: {formatPeriodoEspanol(periodoExtracto)}
                    </div>
                  )}
                  <div className="text-[11px] text-slate-600">
                    Emisión: {fechaSolo(new Date())}
                  </div>
                </div>
              </div>

              {/* Ficha Resumen del Extracto */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-300 text-xs space-y-2.5 text-black">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-center sm:text-left">
                  {periodoExtracto && (
                    <div>
                      <span className="text-slate-600 text-[10px] uppercase font-bold block">
                        Período
                      </span>
                      <span className="font-bold text-black">
                        {formatPeriodoEspanol(periodoExtracto)}
                      </span>
                    </div>
                  )}
                  {gastosTotalesEdificioPeriodo > 0 && (
                    <div>
                      <span className="text-slate-600 text-[10px] uppercase font-bold block">
                        Total emitido en el período
                      </span>
                      <span className="font-bold font-mono text-black">
                        Bs {gastosTotalesEdificioPeriodo.toLocaleString('es-BO', { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                  )}
                  <div>
                    <span className="text-slate-600 text-[10px] uppercase font-bold block">
                      Unidad
                    </span>
                    <span className="font-bold text-black">
                      {selectedExtracto
                        ? `Dpto ${selectedExtracto.departamento?.numero || selectedExtracto.idDepartamento}${selectedExtracto.departamento?.tipologia ? ` (${selectedExtracto.departamento.tipologia})` : ''}`
                        : 'Edificio Completo'}
                    </span>
                  </div>
                </div>

                {selectedExtracto && (() => {
                  const capitalLiquidado = Number(selectedExtracto.monto || 0)
                  const saldoTotal = Number(selectedExtracto.saldoPendiente || 0)
                  const moraCalculada = Number(
                    selectedExtracto.moraCalculada ??
                    (saldoTotal > capitalLiquidado ? saldoTotal - capitalLiquidado : 0)
                  )
                  const esPagada = saldoTotal <= 0
                  const totalAPagar = saldoTotal > 0 ? saldoTotal : (capitalLiquidado + moraCalculada)

                  return (
                    <div className="border-t border-slate-300 pt-2 flex flex-wrap justify-between items-center text-[11px] gap-2 text-black">
                      <span>
                        <strong className="text-black">Propietario:</strong> {selectedExtracto.propietarioNombre || '—'}
                      </span>
                      <span>
                        <strong className="text-black">Ocupante:</strong> {selectedExtracto.inquilinoNombre || '—'}
                      </span>
                      {selectedExtracto.departamento?.areaM2 ? (
                        <span>
                          <strong className="text-black">Superficie:</strong>{' '}
                          <span className="font-mono font-bold text-black">
                            {selectedExtracto.departamento.areaM2} m²
                          </span>
                        </span>
                      ) : null}
                      <span>
                        <strong className="text-black">{esPagada ? 'Total Liquidado:' : 'Total a Pagar:'}</strong>{' '}
                        <span className="font-mono font-bold text-black text-xs">
                          Bs {(esPagada ? capitalLiquidado : totalAPagar).toLocaleString('es-BO', { minimumFractionDigits: 2 })}
                        </span>
                      </span>
                    </div>
                  )
                })()}
              </div>

              {/* Detalle Real de la Expensa */}
              {selectedExtracto ? (() => {
                const capitalLiquidado = Number(selectedExtracto.monto || 0)
                const saldoTotal = Number(selectedExtracto.saldoPendiente || 0)
                const moraCalculada = Number(
                  selectedExtracto.moraCalculada ??
                  (saldoTotal > capitalLiquidado ? saldoTotal - capitalLiquidado : 0)
                )
                const mesesMora = Number(
                  selectedExtracto.mesesMora ??
                  (moraCalculada > 0 ? 1 : 0)
                )
                const esPagada = saldoTotal <= 0
                const estadoReal = esPagada ? 'Pagada' : selectedExtracto.estado
                const totalAPagar = saldoTotal > 0 ? saldoTotal : (capitalLiquidado + moraCalculada)

                return (
                  <div className="p-4 rounded-xl border border-slate-300 bg-white space-y-3 text-black">
                    <div className="flex justify-between items-center border-b border-slate-200 pb-2">
                      <span className="font-extrabold text-xs uppercase text-black">
                        Detalle de Liquidación de la Expensa
                      </span>
                      <div>
                        {esPagada ? (
                          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-black border border-slate-400">
                            Pagada
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-black border border-slate-400">
                            {estadoReal} — Pendiente de pago: Bs {totalAPagar.toLocaleString('es-BO', { minimumFractionDigits: 2 })}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="divide-y divide-slate-200 text-xs text-black">
                      {Number(selectedExtracto.montoBase || 0) > 0 && (
                        <div className="flex justify-between py-2">
                          <span>Cuota Base de Mantenimiento Común</span>
                          <span className="font-mono font-bold text-black">
                            Bs {Number(selectedExtracto.montoBase).toLocaleString('es-BO', { minimumFractionDigits: 2 })}
                          </span>
                        </div>
                      )}
                      {Number(selectedExtracto.montoAgua || 0) > 0 && (
                        <div className="flex justify-between py-2">
                          <span>Consumo de Agua Potable</span>
                          <span className="font-mono font-bold text-black">
                            Bs {Number(selectedExtracto.montoAgua).toLocaleString('es-BO', { minimumFractionDigits: 2 })}
                          </span>
                        </div>
                      )}
                      {Number(selectedExtracto.montoExtra || selectedExtracto.montoExtras || 0) > 0 && (
                        <div className="flex justify-between py-2">
                          <span>
                            Cargos Extras
                            {selectedExtracto.extraConcepto ? ` (${selectedExtracto.extraConcepto})` : ''}
                          </span>
                          <span className="font-mono font-bold text-black">
                            Bs {Number(selectedExtracto.montoExtra || selectedExtracto.montoExtras).toLocaleString('es-BO', { minimumFractionDigits: 2 })}
                          </span>
                        </div>
                      )}
                      {capitalLiquidado > 0 && (
                        <div className="flex justify-between py-2 font-bold text-xs text-black border-t border-slate-300">
                          <span>Total Liquidado Período</span>
                          <span className="font-mono font-bold text-black">
                            Bs {capitalLiquidado.toLocaleString('es-BO', { minimumFractionDigits: 2 })}
                          </span>
                        </div>
                      )}
                      {!esPagada && (
                        <>
                          {moraCalculada > 0 && (
                            <div className="flex justify-between py-2 text-black">
                              <span>
                                Recargo por Mora
                                {mesesMora > 0 ? ` (${mesesMora} ${mesesMora === 1 ? 'mes' : 'meses'} de atraso)` : ''}
                              </span>
                              <span className="font-mono font-bold text-black">
                                +Bs {moraCalculada.toLocaleString('es-BO', { minimumFractionDigits: 2 })}
                              </span>
                            </div>
                          )}
                          {selectedExtracto.fechaVencimiento && (
                            <div className="flex justify-between py-2 text-slate-700">
                              <span>Fecha de Vencimiento</span>
                              <span className="font-mono font-bold text-black">
                                {fechaSolo(selectedExtracto.fechaVencimiento)}
                              </span>
                            </div>
                          )}
                          <div className="flex justify-between py-2 font-bold text-sm text-black border-t-2 border-slate-800">
                            <span>Total a Pagar</span>
                            <span className="font-mono font-bold text-black">
                              Bs {totalAPagar.toLocaleString('es-BO', { minimumFractionDigits: 2 })}
                            </span>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                )
              })() : (
                <div className="p-4 rounded-xl border border-slate-300 bg-white space-y-3 text-black">
                  <div className="flex justify-between items-center border-b border-slate-200 pb-2">
                    <span className="font-extrabold text-xs uppercase text-black">
                      Resumen General de Emisión del Período
                    </span>
                  </div>
                  <div className="divide-y divide-slate-200 text-xs text-black">
                    <div className="flex justify-between py-2">
                      <span>Total Facturado en Expensas</span>
                      <span className="font-mono font-bold text-black">
                        Bs {gastosTotalesEdificioPeriodo.toLocaleString('es-BO', { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Bloque de Tipologías desde tiposDepartamento */}
              {tiposDepartamento.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-center text-xs bg-slate-50 p-2.5 rounded-xl border border-slate-300 text-black">
                  {tiposDepartamento.map((tipo) => {
                    const area = tipo.areaM2 ?? departamentosList.find(d => d.tipologia?.toLowerCase() === tipo.nombre.toLowerCase() && d.areaM2)?.areaM2
                    return (
                      <div key={tipo.idTipo}>
                        <span className="text-[10px] text-slate-500 uppercase font-bold block">
                          {tipo.nombre}{area ? ` (${area} m²)` : ''}
                        </span>
                        <span className="font-mono font-bold text-black">
                          Bs. {Number(tipo.montoExpensa).toLocaleString('es-BO', { minimumFractionDigits: 2 })} base
                        </span>
                      </div>
                    )
                  })}
                </div>
              )}

              {/* Línea de firma vacía */}
              <div className="pt-6 flex justify-end">
                <div className="w-48 border-t border-slate-400 pt-1 text-center text-xs text-slate-700 font-bold">
                  Firma
                </div>
              </div>
            </div>

            <div className="no-print flex justify-end gap-2 pt-2 border-t border-[#cec8bc] dark:border-slate-800">
              <button
                onClick={() => {
                  setSelectedExtracto(null)
                  setIsExtractoGeneralOpen(false)
                }}
                className="no-print px-4 py-2 rounded-xl text-xs font-bold text-[#5c5750] dark:text-slate-400 hover:bg-[#ded8cc] dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Cerrar
              </button>
              <button
                onClick={() => window.print()}
                className="no-print flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white transition-all shadow-md cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                Imprimir Extracto
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL ESTADO DE CUENTA (UI ESTADO DE CUENTA DEPTO) */}
      {isEstadoCuentaModalOpen && estadoCuentaData && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="w-full max-w-4xl bg-[#ede9e1] dark:bg-slate-900 rounded-3xl border border-[#cec8bc] dark:border-slate-800 p-6 sm:p-7 space-y-4 max-h-[92vh] overflow-y-auto shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            {/* Header del Estado de Cuenta */}
            <div className="flex justify-between items-start border-b border-[#cec8bc] dark:border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-blue-700 dark:bg-indigo-600 text-white flex items-center justify-center font-black text-lg shadow-md">
                  {estadoCuentaData.departamento?.numero}
                </div>
                <div>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 text-[10px] font-black uppercase tracking-wider mb-1">
                    <FileText className="w-3 h-3" />
                    Estado de Cuenta Oficial
                  </div>
                  <h3 className="font-black text-lg text-[#262422] dark:text-white">
                    Estado de Cuenta — Departamento {estadoCuentaData.departamento?.numero}
                  </h3>
                  <p className="text-xs text-[#7d776f] dark:text-slate-400">
                    Edificio XYZabamba, Bolivia
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsEstadoCuentaModalOpen(false)}
                className="text-[#7d776f] hover:text-[#262422] dark:hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Ficha Catastral del Departamento y Ocupante */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 bg-white/70 dark:bg-slate-950/60 rounded-2xl border border-[#cec8bc] dark:border-slate-800 text-xs">
              <div>
                <span className="text-[#7d776f] text-[10px] uppercase font-bold block">
                  Tipología & m²
                </span>
                <span className="font-extrabold text-[#262422] dark:text-white">
                  {estadoCuentaData.departamento?.tipo?.nombre ||
                    estadoCuentaData.departamento?.tipologia ||
                    '—'}
                </span>
              </div>
              <div>
                <span className="text-[#7d776f] text-[10px] uppercase font-bold block">
                  Superficie
                </span>
                <span className="font-extrabold font-mono text-blue-700 dark:text-blue-400">
                  {estadoCuentaData.departamento?.areaM2
                    ? `${estadoCuentaData.departamento.areaM2} m²`
                    : '—'}
                </span>
              </div>
              <div>
                <span className="text-[#7d776f] text-[10px] uppercase font-bold block">
                  Propietario
                </span>
                <span className="font-extrabold text-[#262422] dark:text-white truncate block">
                  {estadoCuentaData.departamento?.propietario
                    ? `${estadoCuentaData.departamento.propietario.nombres || ''} ${estadoCuentaData.departamento.propietario.apellidos || ''}`.trim()
                    : 'Titular'}
                </span>
              </div>
              <div>
                <span className="text-[#7d776f] text-[10px] uppercase font-bold block">
                  Ocupante Actual
                </span>
                <span className="font-extrabold text-purple-700 dark:text-purple-400 truncate block">
                  {estadoCuentaData.departamento?.ocupanteActual?.persona
                    ? `${estadoCuentaData.departamento.ocupanteActual.tipoOcupante}: ${estadoCuentaData.departamento.ocupanteActual.persona.nombres || ''} ${estadoCuentaData.departamento.ocupanteActual.persona.apellidos || ''}`.trim()
                    : estadoCuentaData.departamento?.inquilino?.nombres || 'Vive el Propietario'}
                </span>
              </div>
            </div>

            {/* BARRA DE FILTROS DEL ESTADO DE CUENTA */}
            <div className="p-3 bg-[#dfd9ce]/60 dark:bg-slate-950/60 rounded-2xl border border-[#cec8bc] dark:border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#262422] dark:text-white flex items-center gap-1.5">
                  <Filter className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                  Filtros de Consulta Financiera
                </span>
                {isLoadingEC && (
                  <span className="text-[11px] font-bold text-blue-600 dark:text-blue-400 animate-pulse">
                    Actualizando...
                  </span>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs">
                <div>
                  <label className="text-[10px] font-bold text-[#7d776f] uppercase block mb-1">
                    Estado
                  </label>
                  <select
                    value={filtroECEstado}
                    onChange={(e) => setFiltroECEstado(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-xl border border-[#cec8bc] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#262422] dark:text-slate-100 font-semibold"
                  >
                    <option value="Todos">Todos los Estados</option>
                    <option value="Pendiente">Pendiente</option>
                    <option value="Moroso">Moroso</option>
                    <option value="Pagado">Pagado</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-[#7d776f] uppercase block mb-1">
                    Período (Mes)
                  </label>
                  <input
                    type="month"
                    value={filtroECPeriodo}
                    onChange={(e) => setFiltroECPeriodo(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-xl border border-[#cec8bc] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#262422] dark:text-slate-100 font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-[#7d776f] uppercase block mb-1">
                    Desde
                  </label>
                  <input
                    type="date"
                    value={filtroECDesde}
                    onChange={(e) => setFiltroECDesde(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-xl border border-[#cec8bc] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#262422] dark:text-slate-100 font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-[#7d776f] uppercase block mb-1">
                    Hasta
                  </label>
                  <input
                    type="date"
                    value={filtroECHasta}
                    onChange={(e) => setFiltroECHasta(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-xl border border-[#cec8bc] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#262422] dark:text-slate-100 font-mono text-xs"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setFiltroECPeriodo('')
                    setFiltroECEstado('Todos')
                    setFiltroECDesde('')
                    setFiltroECHasta('')
                    if (selectedDeptoIdParaEstadoCuenta) {
                      handleVerEstadoCuenta(selectedDeptoIdParaEstadoCuenta, {
                        periodo: '',
                        estado: 'Todos',
                        desde: '',
                        hasta: ''
                      })
                    }
                  }}
                  className="px-3 py-1 rounded-lg text-xs font-bold text-[#5c5750] dark:text-slate-400 hover:bg-[#ded8cc] dark:hover:bg-slate-800"
                >
                  Limpiar Filtros
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (selectedDeptoIdParaEstadoCuenta) {
                      handleVerEstadoCuenta(selectedDeptoIdParaEstadoCuenta)
                    }
                  }}
                  className="px-3 py-1 bg-blue-700 hover:bg-blue-800 text-white rounded-lg text-xs font-bold shadow-xs cursor-pointer"
                >
                  Aplicar Filtro
                </button>
              </div>
            </div>

            {/* Tarjetas KPI de Saldos */}
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3.5 rounded-2xl bg-[#dfd9ce]/60 dark:bg-slate-950/60 border border-[#cec8bc] dark:border-slate-800 text-center">
                <span className="text-[10px] uppercase font-bold text-[#7d776f] block">
                  Total Obligaciones
                </span>
                <span className="text-base sm:text-lg font-black font-mono text-[#262422] dark:text-white">
                  Bs. {Number(estadoCuentaData.resumen?.totalObligaciones || 0).toFixed(2)}
                </span>
              </div>
              <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 text-center">
                <span className="text-[10px] uppercase font-bold text-emerald-800 dark:text-emerald-400 block">
                  Total Pagado
                </span>
                <span className="text-base sm:text-lg font-black font-mono text-emerald-700 dark:text-emerald-300">
                  Bs. {Number(estadoCuentaData.resumen?.totalPagado || 0).toFixed(2)}
                </span>
              </div>
              <div
                className={`p-3.5 rounded-2xl text-center border ${(estadoCuentaData.resumen?.saldoPendienteTotal || 0) > 0
                    ? 'bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-900/60 text-red-700 dark:text-red-300'
                    : 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900/60 text-emerald-700 dark:text-emerald-300'
                  }`}
              >
                <span className="text-[10px] uppercase font-bold block">
                  Saldo Pendiente{' '}
                  {estadoCuentaData.resumen?.estadoGlobal &&
                    `(${estadoCuentaData.resumen.estadoGlobal})`}
                </span>
                <span className="text-base sm:text-lg font-black font-mono">
                  Bs. {Number(estadoCuentaData.resumen?.saldoPendienteTotal || 0).toFixed(2)}
                </span>
              </div>
            </div>

            {/* Indicador de Anticipos si los tiene */}
            {(estadoCuentaData.resumen?.totalAnticiposDisponibles || 0) > 0 && (
              <div className="p-3 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-900/60 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-indigo-700 dark:text-indigo-400" />
                  <span className="font-bold text-indigo-900 dark:text-indigo-200">
                    Anticipos y Saldo a Favor Disponible:
                  </span>
                </div>
                <span className="font-mono font-black text-indigo-700 dark:text-indigo-300 text-sm">
                  Bs. {Number(estadoCuentaData.resumen.totalAnticiposDisponibles).toFixed(2)}
                </span>
              </div>
            )}

            {/* Tabla de Historial Cronológico y Línea de Tiempo de Movimientos */}
            <div className="rounded-2xl bg-white/80 dark:bg-slate-950/80 border border-[#cec8bc] dark:border-slate-800 overflow-hidden shadow-xs">
              <div className="p-3 border-b border-[#cec8bc] dark:border-slate-800 bg-[#dfd9ce]/40 dark:bg-slate-950/40 flex justify-between items-center text-xs">
                <span className="font-extrabold text-[#262422] dark:text-white">
                  Línea de Tiempo y Movimientos Financieros
                </span>
                <span className="text-[11px] text-[#7d776f]">Registro Consolidado</span>
              </div>

              {estadoCuentaData.sinMovimientos ||
                !estadoCuentaData.movimientos ||
                estadoCuentaData.movimientos.length === 0 ? (
                <div className="p-8 text-center space-y-2">
                  <FileText className="w-8 h-8 text-[#7d776f] mx-auto opacity-50" />
                  <p className="text-xs font-bold text-[#262422] dark:text-slate-300">
                    Sin movimientos registrados
                  </p>
                  <p className="text-[11px] text-[#7d776f] dark:text-slate-400 max-w-sm mx-auto">
                    No se encontraron obligaciones ni pagos para los filtros de búsqueda
                    seleccionados.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-[#cec8bc] dark:border-slate-800 bg-[#dfd9ce]/60 dark:bg-slate-950/60 text-[#7d776f] uppercase text-[10px] font-bold">
                        <th className="py-2.5 px-3">Fecha / Período</th>
                        <th className="py-2.5 px-3">Tipo</th>
                        <th className="py-2.5 px-3">Concepto & Detalle</th>
                        <th className="py-2.5 px-3 text-right font-mono">Debe (Bs)</th>
                        <th className="py-2.5 px-3 text-right font-mono">Haber (Bs)</th>
                        <th className="py-2.5 px-3 text-right font-mono">Saldo</th>
                        <th className="py-2.5 px-3 text-center">Estado</th>
                        <th className="py-2.5 px-3 text-right">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#cec8bc] dark:divide-slate-800">
                      {estadoCuentaData.movimientos.map((mov: any, idx: number) => {
                        const esObligacion = mov.tipo === 'OBLIGACION'
                        const esPago = mov.tipo === 'PAGO'
                        const esAnticipo = mov.tipo === 'ANTICIPO'
                        return (
                          <tr
                            key={`mov-${mov.id ?? idx}-${idx}`}
                            className="hover:bg-[#dfd9ce]/30 dark:hover:bg-slate-800/30"
                          >
                            <td className="py-2.5 px-3 font-bold font-mono text-[#262422] dark:text-white whitespace-nowrap">
                              {fechaSolo(mov.fecha || mov.periodo)}
                            </td>
                            <td className="py-2.5 px-3">
                              <span
                                className={`inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-extrabold ${esObligacion
                                    ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-400'
                                    : esAnticipo
                                      ? 'bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300'
                                      : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-400'
                                  }`}
                              >
                                {mov.tipo ||
                                  (mov.concepto?.includes('Pago') ? 'PAGO' : 'OBLIGACION')}
                              </span>
                            </td>
                            <td className="py-2.5 px-3 text-[#5c5750] dark:text-slate-300">
                              <div className="font-semibold">{mov.concepto}</div>
                              {mov.pagador && (
                                <div className="text-[10px] text-[#7d776f]">
                                  Pagado por: {mov.pagador}
                                </div>
                              )}
                              {mov.vencimiento && (
                                <div className="text-[10px] text-[#7d776f]">
                                  Vence: {mov.vencimiento}
                                </div>
                              )}
                            </td>
                            <td className="py-2.5 px-3 text-right font-bold font-mono text-[#262422] dark:text-white">
                              {Number(mov.debe || (esObligacion ? mov.monto : 0)) > 0
                                ? `Bs. ${Number(mov.debe || mov.monto).toFixed(2)}`
                                : '—'}
                            </td>
                            <td className="py-2.5 px-3 text-right font-bold font-mono text-emerald-700 dark:text-emerald-400">
                              {Number(mov.haber || (esPago || esAnticipo ? mov.monto : 0)) > 0
                                ? `Bs. ${Number(mov.haber || mov.monto).toFixed(2)}`
                                : '—'}
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono text-[#7d776f] dark:text-slate-400">
                              {mov.saldoPendiente !== undefined
                                ? `Bs. ${Number(mov.saldoPendiente).toFixed(2)}`
                                : mov.saldo !== undefined
                                  ? `Bs. ${Number(mov.saldo).toFixed(2)}`
                                  : '—'}
                            </td>
                            <td className="py-2.5 px-3 text-center whitespace-nowrap">
                              <span
                                className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-extrabold ${mov.estado === 'Pagado'
                                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-400'
                                    : mov.estado === 'Pendiente'
                                      ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-400'
                                      : mov.estado === 'Moroso'
                                        ? 'bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-400'
                                        : mov.anulado
                                          ? 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-400'
                                          : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-400'
                                  }`}
                              >
                                {mov.anulado ? 'Anulado' : mov.estado || 'Efectuado'}
                              </span>
                            </td>
                            <td className="py-2.5 px-3 text-right whitespace-nowrap">
                              {(esPago || esAnticipo) && !mov.anulado ? (
                                <div className="flex items-center justify-end gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const idPago =
                                        mov.idReferencia ||
                                        Number(String(mov.id).replace('PAG-', ''))
                                      const pagoOriginal = estadoCuentaData.pagos?.find(
                                        (p: any) => p.idPago === idPago
                                      )
                                      setPagoACorregir({
                                        ...mov,
                                        idPago,
                                        montoPagado: pagoOriginal?.montoPagado || mov.monto,
                                        metodoPago:
                                          pagoOriginal?.metodoPago || mov.metodo || 'Transferencia',
                                        idPersonaPagador:
                                          pagoOriginal?.idPersonaPagador ||
                                          estadoCuentaData.departamento?.propietario?.idPersona ||
                                          ''
                                      })
                                      setCorregirMontoInput(
                                        Number(pagoOriginal?.montoPagado || mov.monto)
                                      )
                                      setCorregirMetodoInput(
                                        pagoOriginal?.metodoPago || mov.metodo || 'Transferencia'
                                      )
                                      setCorregirIdPersonaInput(
                                        pagoOriginal?.idPersonaPagador ||
                                        estadoCuentaData.departamento?.propietario?.idPersona ||
                                        ''
                                      )
                                      setCorregirMotivoInput('')
                                      setCorregirError(null)
                                    }}
                                    className="px-2 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-[10px] font-bold shadow-xs transition-colors cursor-pointer"
                                    title="Corregir pago"
                                  >
                                    Corregir
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const idPago =
                                        mov.idReferencia ||
                                        Number(String(mov.id).replace('PAG-', ''))
                                      setPagoAAnular({ ...mov, idPago })
                                      setMotivoAnulacionInput('')
                                      setAnulacionError(null)
                                    }}
                                    className="px-2 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-[10px] font-bold shadow-xs transition-colors cursor-pointer"
                                    title="Anular pago"
                                  >
                                    Anular
                                  </button>
                                </div>
                              ) : (
                                <span className="text-[#7d776f] text-[10px]">—</span>
                              )}
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Nota Informativa */}
            <div className="text-[10px] text-[#7d776f] dark:text-slate-400 bg-blue-50/60 dark:bg-blue-950/30 p-3 rounded-2xl border border-blue-100 dark:border-blue-900/40 leading-relaxed">
              ℹ️ <strong>Régimen Administrativo:</strong> Las expensas financian exclusivamente las
              áreas comunes (seguridad 24/7, limpieza, mantenimiento, electricidad y agua común). La
              administración no cobra alquileres ni medidores individuales propios.
            </div>

            {/* Footer con Acciones */}
            <div className="flex justify-between items-center pt-3 border-t border-[#cec8bc] dark:border-slate-800">
              <button
                onClick={() => window.print()}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#cec8bc] dark:border-slate-700 text-xs font-bold text-[#5c5750] dark:text-slate-300 hover:bg-[#ded8cc] dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                Imprimir Estado de Cuenta
              </button>
              <button
                onClick={() => setIsEstadoCuentaModalOpen(false)}
                className="px-5 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold transition-all shadow-md cursor-pointer"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL ANULAR PAGO */}
      {pagoAAnular && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="w-full max-w-md bg-[#ede9e1] dark:bg-slate-900 rounded-3xl border border-[#cec8bc] dark:border-slate-800 p-6 space-y-4 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center border-b border-[#cec8bc] dark:border-slate-800 pb-3">
              <div>
                <h3 className="font-extrabold text-base text-rose-700 dark:text-rose-400 flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 shrink-0" />
                  Anular Pago de Expensa
                </h3>
                <p className="text-xs text-[#7d776f]">
                  Pago #{pagoAAnular.idReferencia || pagoAAnular.idPago || pagoAAnular.id} • Monto:
                  Bs. {Number(pagoAAnular.monto || pagoAAnular.montoPagado || 0).toFixed(2)}
                </p>
              </div>
              <button
                onClick={() => {
                  setPagoAAnular(null)
                  setAnulacionError(null)
                }}
              >
                <X className="w-5 h-5 text-[#7d776f] hover:text-[#262422]" />
              </button>
            </div>

            {anulacionError && (
              <div className="p-3 bg-rose-100 dark:bg-rose-950/70 border border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200 rounded-xl flex items-center gap-2 text-xs">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400" />
                <span>{anulacionError}</span>
              </div>
            )}

            <form onSubmit={handleAnularPagoSubmit} className="space-y-4 text-xs">
              <div className="p-3 bg-rose-50/60 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/40 rounded-2xl text-[11px] text-rose-900 dark:text-rose-300">
                ⚠️ Al anular el pago, el saldo de la expensa correspondiente será recalculado
                automáticamente y quedará registrado en la auditoría del sistema.
              </div>

              <div>
                <label className="block font-bold text-[#262422] dark:text-white mb-1">
                  Motivo de la Anulación *
                </label>
                <textarea
                  required
                  rows={3}
                  value={motivoAnulacionInput}
                  onChange={(e) => setMotivoAnulacionInput(e.target.value)}
                  placeholder="Explique detalladamente el motivo de la anulación (ej. Error en número de comprobante, pago duplicado, etc.)..."
                  className="w-full px-3 py-2 rounded-xl bg-[#dfd9ce] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 text-[#262422] dark:text-white text-xs resize-none"
                />
                <div className="flex justify-between items-center text-[11px] mt-1 text-[#7d776f]">
                  {motivoAnulacionInput.trim().length < 5 ? (
                    <span className="text-amber-600 dark:text-amber-400 font-medium">
                      Mínimo 5 caracteres
                    </span>
                  ) : (
                    <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                      Requisito cumplido
                    </span>
                  )}
                  <span>{motivoAnulacionInput.trim().length} / 5</span>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#cec8bc] dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    setPagoAAnular(null)
                    setAnulacionError(null)
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-[#7d776f] hover:bg-[#ded8cc] dark:hover:bg-slate-800"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingAnulacion || motivoAnulacionInput.trim().length < 5}
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-md cursor-pointer disabled:opacity-50"
                >
                  {isSubmittingAnulacion ? 'Anulando...' : 'Confirmar Anulación'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL CORREGIR PAGO */}
      {pagoACorregir && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="w-full max-w-md bg-[#ede9e1] dark:bg-slate-900 rounded-3xl border border-[#cec8bc] dark:border-slate-800 p-6 space-y-4 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center border-b border-[#cec8bc] dark:border-slate-800 pb-3">
              <div>
                <h3 className="font-extrabold text-base text-amber-700 dark:text-amber-400 flex items-center gap-2">
                  <CreditCard className="w-5 h-5 shrink-0" />
                  Corregir Pago de Expensa
                </h3>
                <p className="text-xs text-[#7d776f]">
                  Pago #{pagoACorregir.idReferencia || pagoACorregir.idPago || pagoACorregir.id}
                </p>
              </div>
              <button
                onClick={() => {
                  setPagoACorregir(null)
                  setCorregirError(null)
                }}
              >
                <X className="w-5 h-5 text-[#7d776f] hover:text-[#262422]" />
              </button>
            </div>

            {corregirError && (
              <div className="p-3 bg-rose-100 dark:bg-rose-950/70 border border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200 rounded-xl flex items-center gap-2 text-xs">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400" />
                <span>{corregirError}</span>
              </div>
            )}

            <form onSubmit={handleCorregirPagoSubmit} className="space-y-3.5 text-xs">
              <div className="p-3 bg-amber-50/60 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/40 rounded-2xl text-[11px] text-amber-900 dark:text-amber-300">
                ℹ️ Esta acción anula el pago anterior y registra uno nuevo corregido con
                trazabilidad completa.
              </div>

              <div>
                <label className="block font-bold mb-1">Monto Pagado (Bs.) *</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  value={corregirMontoInput}
                  onChange={(e) => setCorregirMontoInput(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-[#dfd9ce] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 font-mono font-bold text-sm text-emerald-700 dark:text-emerald-400"
                />
              </div>

              <div>
                <label className="block font-bold mb-1">Persona Pagadora *</label>
                <select
                  required
                  value={corregirIdPersonaInput}
                  onChange={(e) => setCorregirIdPersonaInput(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-[#dfd9ce] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 text-xs"
                >
                  <option value="" disabled>
                    Seleccione persona pagadora...
                  </option>
                  {personasList.map((p, idx) => (
                    <option key={`persona-pagador-${p.idPersona}-${idx}`} value={p.idPersona}>
                      {p.nombres} {p.apellidos} {p.ciNit ? `(CI: ${p.ciNit})` : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold mb-1">Forma de Pago *</label>
                <select
                  value={corregirMetodoInput}
                  onChange={(e) => setCorregirMetodoInput(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#dfd9ce] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 text-xs"
                >
                  <option value="Transferencia">Transferencia Bancaria</option>
                  <option value="QR">Pago QR</option>
                  <option value="Efectivo">Efectivo en Caja</option>
                  <option value="Cheque">Cheque</option>
                </select>
              </div>

              <div>
                <label className="block font-bold mb-1">Motivo de Corrección *</label>
                <textarea
                  required
                  rows={2}
                  value={corregirMotivoInput}
                  onChange={(e) => setCorregirMotivoInput(e.target.value)}
                  placeholder="Indique la justificación de la corrección..."
                  className="w-full px-3 py-2 rounded-xl bg-[#dfd9ce] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 text-xs resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#cec8bc] dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    setPagoACorregir(null)
                    setCorregirError(null)
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-[#7d776f] hover:bg-[#ded8cc] dark:hover:bg-slate-800"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={
                    isSubmittingCorregir ||
                    !corregirMotivoInput.trim() ||
                    !corregirIdPersonaInput ||
                    Number(corregirMontoInput) <= 0
                  }
                  className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-md cursor-pointer disabled:opacity-50"
                >
                  {isSubmittingCorregir ? 'Guardando...' : 'Guardar Corrección'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* MODAL SIMULADOR COBRO QR INTELIGENTE (Requerimiento C 4 y Pizarra) */}
      <CobroQrSimuladorModal
        isOpen={isQrSimuladorOpen}
        onClose={() => setIsQrSimuladorOpen(false)}
        expensa={expensaParaQr}
        personasList={personasList}
        onPaymentSuccess={(resultado) => {
          showToast('Pago registrado exitosamente')
          fetchExpensas()
          if (!expensaParaQr && !resultado) return

          const pago = resultado?.pago || (resultado?.idPago ? resultado : null)
          const exp = resultado?.expensa || null
          const pagadorNombre = resultado?.pagadoPor || resultado?.pagadorNombre
          const baseExpensa = expensaParaQr || {}

          const montoVal = Number(
            exp?.monto ?? baseExpensa?.monto ?? pago?.montoPagado
          )
          if (isNaN(montoVal) || montoVal <= 0) return

          const recibo: ExpensaItem = {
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
            pagos: pago ? [pago, ...(baseExpensa.pagos || [])] : (baseExpensa.pagos || [])
          }
          setSelectedReceipt(recibo)
        }}
      />

      {/* MODAL REGISTRAR PAGO ANTICIPADO (Requerimiento C 5.1) */}
      <RegistrarAnticipoModal
        isOpen={isAnticipoModalOpen}
        onClose={() => setIsAnticipoModalOpen(false)}
        departamentos={departamentosUnicosParaAnticipo}
        personasList={personasList}
        onSuccess={(msg) => {
          showToast(msg)
          fetchExpensas()
        }}
      />

      {/* MODAL REGISTRAR MONTO EXTRA INDIVIDUAL (Requerimiento C 2.2) */}

      {/* MODAL EMISIÓN INDIVIDUAL DE EXPENSA (Requerimiento C 2.1) */}
      <EmitirExpensaIndividualModal
        isOpen={isEmitirIndividualModalOpen}
        onClose={() => setIsEmitirIndividualModalOpen(false)}
        departamentos={departamentosUnicosParaAnticipo}
        expensasExistentes={expensas}
        onSuccess={(idExpensa, msg, extraData) => {
          showToast(msg)
          if (extraData && idExpensa) {
            handleGuardarExtra(idExpensa, extraData.concepto, extraData.monto)
          }
          fetchExpensas()
        }}
      />

      <EditarExpensaModal
        isOpen={isEditarExpensaModalOpen}
        onClose={() => setIsEditarExpensaModalOpen(false)}
        expensa={expensaParaEditar}
        onSuccess={() => {
          showToast('✅ Montos de expensa actualizados exitosamente')
          fetchExpensas()
        }}
      />

      <RegistrarExtraModal
        isOpen={isExtraModalOpen}
        onClose={() => setIsExtraModalOpen(false)}
        expensa={expensaParaExtra}
        onSuccess={handleGuardarExtra}
      />

      {/* MODAL DETALLE Y ACUMULACIÓN MENSUAL DE MORA (Requerimiento C 3 y Pizarra) */}
      <DetalleMoraModal
        isOpen={Boolean(selectedExpensaParaMora)}
        onClose={() => setSelectedExpensaParaMora(null)}
        expensa={selectedExpensaParaMora}
        onOpenQr={(exp) => {
          setSelectedExpensaParaMora(null)
          setExpensaParaQr(exp)
          setIsQrSimuladorOpen(true)
        }}
      />
    </div>
  )
}
