// frontend/app/(admin)/expensas/page.tsx
// HU04: Módulo de Gestión, Emisión Masiva, Recaudación de Expensas y Control de Morosidad
// Reglas Edificio XYZ: La expensa cubre áreas comunes y se genera para todos los departamentos.

'use client'

import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react'
import CobroQrSimuladorModal from '@/components/CobroQrSimuladorModal'
import RegistrarAnticipoModal from '@/components/RegistrarAnticipoModal'
import RegistrarExtraModal from '@/components/RegistrarExtraModal'
import EditarExpensaModal from '@/components/EditarExpensaModal'
import EmitirExpensaIndividualModal from '@/components/EmitirExpensaIndividualModal'
import DetalleMoraModal from '@/components/DetalleMoraModal'
import { useFechaSistema } from '@/context/FechaSistemaContext'
import { apiFetch } from '@/lib/api'
import { fechaSolo } from '@/lib/fecha'

import { ExpensaItem } from './types'
export type { ExpensaItem } from './types'
import { ExpensasHeader } from './components/ExpensasHeader'
import { ExpensasKpis } from './components/ExpensasKpis'
import { ExpensasTableTab } from './components/ExpensasTableTab'
import { TarifarioTab } from './components/TarifarioTab'
import { MorososTab } from './components/MorososTab'
import { SimuladorTab } from './components/SimuladorTab'
import { GenerarMasivoModal } from './components/GenerarMasivoModal'
import { ConfigurarMoraModal } from './components/ConfigurarMoraModal'
import { PagarExpensaModal } from './components/PagarExpensaModal'
import { ReciboImprimibleModal } from './components/ReciboImprimibleModal'
import { ExtractoGastosComunesModal } from './components/ExtractoGastosComunesModal'
import { EstadoCuentaModal } from './components/EstadoCuentaModal'

export default function ExpensasPage() {
  const { fechaSistema, politicaMora, setPoliticaMora } = useFechaSistema()
  const [filtroTipoDpto, setFiltroTipoDpto] = useState<string>('Todos')
  const [isAnticipoModalOpen, setIsAnticipoModalOpen] = useState(false)
  const [isQrSimuladorOpen, setIsQrSimuladorOpen] = useState(false)
  const [expensaParaQr, setExpensaParaQr] = useState<any | null>(null)
  const [isExtraModalOpen, setIsExtraModalOpen] = useState(false)
  const [isEditarExpensaModalOpen, setIsEditarExpensaModalOpen] = useState(false)
  const [expensaParaEditar, setExpensaParaEditar] = useState<any>(null)
  const [expensaParaExtra, setExpensaParaExtra] = useState<any | null>(null)

  const [moraTipoPenalidadInput, setMoraTipoPenalidadInput] = useState<'fijo' | 'porcentaje'>('fijo')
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
  const [, setIsLoading] = useState<boolean>(false)
  const [personasList, setPersonasList] = useState<Array<{ idPersona: number; nombres: string; apellidos: string; ciNit?: string }>>([])
  const [departamentosList, setDepartamentosList] = useState<Array<{ idDepartamento: number; numero: string; areaM2?: number; tipologia?: string }>>([])
  const [tiposDepartamento, setTiposDepartamento] = useState<Array<{ idTipo: number; nombre: string; montoExpensa: number; areaM2: number | null; activo: boolean; departamentosAsignados?: number }>>([])
  const tiposDepartamentoRef = useRef(tiposDepartamento)
  tiposDepartamentoRef.current = tiposDepartamento

  // Filtros interactivos del Estado de Cuenta
  const [selectedDeptoIdParaEstadoCuenta, setSelectedDeptoIdParaEstadoCuenta] = useState<number | null>(null)
  const [filtroECPeriodo, setFiltroECPeriodo] = useState<string>('')
  const [filtroECEstado, setFiltroECEstado] = useState<string>('Todos')
  const [filtroECDesde, setFiltroECDesde] = useState<string>('')
  const [filtroECHasta, setFiltroECHasta] = useState<string>('')
  const [isLoadingEC, setIsLoadingEC] = useState<boolean>(false)

  // Formulario Pago
  const [montoPagoInput, setMontoPagoInput] = useState<number>(0)
  const [metodoPagoInput, setMetodoPagoInput] = useState<string>('Transferencia')
  const [idPersonaPagadorInput, setIdPersonaPagadorInput] = useState<number | ''>('')
  const [comprobanteUrlInput, setComprobanteUrlInput] = useState<string>('')
  const [isSubmittingPago, setIsSubmittingPago] = useState<boolean>(false)

  // Formulario Emisión Masiva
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

  // Reglas de Mora
  const [, setReglaMoraActiva] = useState<any | null>(null)
  const [historialReglasMora, setHistorialReglasMora] = useState<any[]>([])
  const [isMoraModalOpen, setIsMoraModalOpen] = useState(false)
  const [nuevaTasaMoraInput, setNuevaTasaMoraInput] = useState<number | ''>('')
  const [isSubmittingMora, setIsSubmittingMora] = useState(false)
  const [moraError, setMoraError] = useState<string | null>(null)

  const showToast = useCallback((msg: string) => {
    setSuccessToast(msg)
    setTimeout(() => setSuccessToast(null), 4000)
  }, [])

  const showErrorToast = useCallback((msg: string) => {
    setErrorToast(msg)
    setModalError(msg)
    setTimeout(() => setErrorToast(null), 6000)
  }, [])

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
              item.departamento?.tipologia || item.departamento?.tipo?.nombre || 'General'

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
            const totalCalculado = Number(item.monto ?? montoBase + montoAgua + montoExtra)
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
              moraCalculada: Number(
                item.moraCalculada ??
                  item.montoMora ??
                  (saldoCalc > totalCalculado ? saldoCalc - totalCalculado : 0)
              ),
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
        return
      }
      const json = await res.json()
      if (json.data && Array.isArray(json.data)) {
        const mapped: ExpensaItem[] = json.data.map((item: any) => {
          const tipologiaDepto = item.departamento?.tipologia || item.departamento?.tipo?.nombre || 'General'
          const tipoItem = tiposDepartamentoRef.current.find(t => t.nombre.toLowerCase() === tipologiaDepto.toLowerCase())
          const baseDefault = tipoItem ? Number(tipoItem.montoExpensa) : 0
          const montoBase = item.montoBase !== undefined && item.montoBase !== null && item.montoBase > 0 ? Number(item.montoBase) : baseDefault
          const montoExtra = Number(item.montoExtras ?? item.montoExtra ?? 0)
          const extraConcepto = item.extras && item.extras.length > 0 ? item.extras.map((x: any) => x.concepto).join(', ') : item.extraConcepto || (montoExtra > 0 ? 'Cargo Extra' : '')
          const montoAgua = Number(item.montoAgua || 0)
          const totalCalculado = Number(item.monto ?? montoBase + montoAgua + montoExtra)
          const saldoCalc = item.estado === 'Pagado' ? 0 : Number(item.saldoPendiente ?? totalCalculado)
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
            departamento: item.departamento ? { ...item.departamento, tipologia: tipologiaDepto } : undefined,
            propietarioNombre: item.departamento?.propietario ? `${item.departamento.propietario.nombres || ''} ${item.departamento.propietario.apellidos || ''}`.trim() : item.propietarioNombre || '—',
            inquilinoNombre: item.departamento?.inquilino ? `${item.departamento.inquilino.nombres || ''} ${item.departamento.inquilino.apellidos || ''}`.trim() : item.inquilinoNombre || '—',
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
  }, [filtroEstado])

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
    } catch {}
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
  const totalFacturado = useMemo(() => expensas.reduce((acc, curr) => acc + curr.monto, 0), [expensas])
  const totalPendiente = useMemo(() => expensas.reduce((acc, curr) => acc + curr.saldoPendiente, 0), [expensas])
  const totalCobrado = Math.max(0, totalFacturado - totalPendiente)
  const tasaCumplimiento = totalFacturado > 0 ? Math.round((totalCobrado / totalFacturado) * 100) : 0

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
        body: JSON.stringify({ periodo: nuevoPeriodo, fechaVencimiento: nuevaFechaVencimiento })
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

  const handleGuardarExtra = async () => {
    await fetchExpensas()
    showToast('¡Cargo extra registrado exitosamente!')
  }

  // Guardar Regla y Política Integral de Mora
  const handleGuardarReglaMora = async (e: React.FormEvent) => {
    e.preventDefault()
    const tasaNum = moraTipoPenalidadInput === 'porcentaje' ? Number(nuevaTasaMoraInput || 10) : 0
    const montoFijoNum = moraTipoPenalidadInput === 'fijo' ? Number(moraMontoFijoInput || 50) : 0
    const diaVencNum = Number(moraDiaVencimientoInput || 10)
    const diasGraciaNum = Number(moraDiasGraciaInput || 0)
    const diaGenNum = Number(moraDiaGeneracionInput || 1)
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
          esAnticipado: false,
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
      const pagadorPersona = personasList.find(p => p.idPersona === Number(idPersonaPagadorInput))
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
          pagos: pago ? [pago, ...(baseExpensa.pagos || [])] : baseExpensa.pagos || []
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

  // Ver Estado de Cuenta con filtros opcionales
  const handleVerEstadoCuenta = useCallback(async (idDepartamento: number, filtrosOverrides?: { periodo?: string; estado?: string; desde?: string; hasta?: string }) => {
    setSelectedDeptoIdParaEstadoCuenta(idDepartamento)
    setIsLoadingEC(true)
    const pPeriodo = filtrosOverrides?.periodo !== undefined ? filtrosOverrides.periodo : filtroECPeriodo
    const pEstado = filtrosOverrides?.estado !== undefined ? filtrosOverrides.estado : filtroECEstado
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
  }, [filtroECPeriodo, filtroECEstado, filtroECDesde, filtroECHasta, showErrorToast])

  const departamentosUnicosParaAnticipo = useMemo(() => {
    if (departamentosList.length > 0) {
      return [...departamentosList].sort((a, b) => a.numero.localeCompare(b.numero, undefined, { numeric: true }))
    }
    const map = new Map<number, { idDepartamento: number; numero: string; tipologia?: string }>()
    expensas.forEach(e => {
      if (e.departamento && !map.has(e.idDepartamento)) {
        map.set(e.idDepartamento, { idDepartamento: e.idDepartamento, numero: e.departamento.numero, tipologia: e.departamento.tipologia })
      }
    })
    return Array.from(map.values()).sort((a, b) => a.numero.localeCompare(b.numero, undefined, { numeric: true }))
  }, [departamentosList, expensas])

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
      .filter(e => e.periodo && e.periodo.startsWith(periodoExtracto))
      .reduce((acc, curr) => acc + (Number(curr.monto) || 0), 0)
  }, [expensas, periodoExtracto])

  // Filtrado y ordenamiento jerárquico de expensas
  const expensasFiltradas = useMemo(() => {
    return expensas
      .filter(item => {
        const searchLower = searchTerm.toLowerCase()
        const matchSearch =
          (item.departamento?.numero || '').toLowerCase().includes(searchLower) ||
          (item.propietarioNombre || '').toLowerCase().includes(searchLower) ||
          (item.inquilinoNombre || '').toLowerCase().includes(searchLower)
        const matchEstado =
          filtroEstado === 'Todos' ||
          item.estado === filtroEstado ||
          (filtroEstado === 'Moroso' && (item.estado === 'Moroso' || item.estado === 'Vencido'))
        const tipoNombre = (item.departamento?.tipologia || '').toLowerCase()
        const matchTipo =
          filtroTipoDpto === 'Todos' || tipoNombre.includes(filtroTipoDpto.toLowerCase())
        const matchPeriodo =
          filtroPeriodo === 'Todos' || (item.periodo && item.periodo.startsWith(filtroPeriodo))
        return matchSearch && matchEstado && matchPeriodo && matchTipo
      })
      .sort((a, b) => {
        const pA = a.periodo || ''
        const pB = b.periodo || ''
        if (pA !== pB) {
          return pB.localeCompare(pA)
        }
        const tA = (a.departamento?.tipologia || 'Tipo A').toUpperCase()
        const tB = (b.departamento?.tipologia || 'Tipo A').toUpperCase()
        if (tA !== tB) {
          return tA.localeCompare(tB)
        }
        const numA = a.departamento?.numero || String(a.idDepartamento || '')
        const numB = b.departamento?.numero || String(b.idDepartamento || '')
        return numA.localeCompare(numB, undefined, { numeric: true })
      })
  }, [expensas, searchTerm, filtroEstado, filtroPeriodo, filtroTipoDpto])

  const isPrintable = !selectedReceipt && !selectedExtracto && !isExtractoGeneralOpen && !isEstadoCuentaModalOpen

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Encabezado y Navegación de Pestañas */}
      <ExpensasHeader
        successToast={successToast}
        errorToast={errorToast}
        apiError={apiError}
        onRetry={() => fetchExpensas()}
        totalExpensasCount={expensas.length}
        morososCount={totalMorososCount}
        politicaMora={politicaMora}
        onOpenExtractoGeneral={() => setIsExtractoGeneralOpen(true)}
        onOpenConfigMora={() => setIsMoraModalOpen(true)}
        onOpenAnticipo={() => setIsAnticipoModalOpen(true)}
        onOpenEmitirIndividual={() => setIsEmitirIndividualModalOpen(true)}
        onOpenEmitirMasivo={() => setIsEmitirModalOpen(true)}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* Tarjetas KPI Financieras */}
      <ExpensasKpis
        totalDeptosCount={departamentosList.length}
        totalFacturado={totalFacturado}
        totalCobrado={totalCobrado}
        totalPendiente={totalPendiente}
        tasaCumplimiento={tasaCumplimiento}
      />

      {/* Contenido según Pestaña Activa */}
      {activeTab === 'todas' && (
        <ExpensasTableTab
          expensasFiltradas={expensasFiltradas}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          filtroTipoDpto={filtroTipoDpto}
          setFiltroTipoDpto={setFiltroTipoDpto}
          filtroPeriodo={filtroPeriodo}
          setFiltroPeriodo={setFiltroPeriodo}
          filtroEstado={filtroEstado}
          setFiltroEstado={setFiltroEstado}
          tiposDepartamento={tiposDepartamento}
          periodosDisponibles={periodosDisponibles}
          onSelectExpensaParaMora={setSelectedExpensaParaMora}
          onOpenQrSimulador={exp => { setExpensaParaQr(exp); setIsQrSimuladorOpen(true); }}
          onOpenEditarExpensa={exp => { setExpensaParaEditar(exp); setIsEditarExpensaModalOpen(true); }}
          onOpenExtraModal={exp => { setExpensaParaExtra(exp); setIsExtraModalOpen(true); }}
          onSelectExtracto={setSelectedExtracto}
          onSelectReceipt={setSelectedReceipt}
          onOpenCobro={exp => {
            setExpensaAPagar(exp)
            const montoSugerido = Number(exp.saldoPendiente > 0 ? exp.saldoPendiente : exp.monto)
            setMontoPagoInput(montoSugerido)
            setIdPersonaPagadorInput(exp.departamento?.propietario?.idPersona || '')
            setMetodoPagoInput('Transferencia')
            setComprobanteUrlInput('')
            setModalError(null)
            setIsPagarModalOpen(true)
          }}
          onVerEstadoCuenta={handleVerEstadoCuenta}
        />
      )}

      {activeTab === 'cuotas' && (
        <TarifarioTab
          tiposDepartamento={tiposDepartamento}
          expensas={expensas}
          totalFacturado={totalFacturado}
          hasActiveModal={Boolean(selectedReceipt || selectedExtracto || isExtractoGeneralOpen)}
          onSelectExtracto={setSelectedExtracto}
        />
      )}

      {activeTab === 'morosos' && (
        <MorososTab
          listadoMorosos={listadoMorosos}
          totalDeudaMorosos={totalDeudaMorosos}
          onVerEstadoCuenta={handleVerEstadoCuenta}
        />
      )}

      {activeTab === 'simulador' && (
        <SimuladorTab
          simDptoSeleccionado={simDptoSeleccionado}
          setSimDptoSeleccionado={setSimDptoSeleccionado}
          departamentosList={departamentosList}
          fechaSistema={fechaSistema}
        />
      )}

      {/* Modales del Módulo de Expensas */}
      <GenerarMasivoModal
        isOpen={isEmitirModalOpen}
        onClose={() => setIsEmitirModalOpen(false)}
        onOpenEmitirIndividual={() => { setIsEmitirModalOpen(false); setIsEmitirIndividualModalOpen(true); }}
        nuevoPeriodo={nuevoPeriodo}
        setNuevoPeriodo={setNuevoPeriodo}
        nuevaFechaVencimiento={nuevaFechaVencimiento}
        setNuevaFechaVencimiento={setNuevaFechaVencimiento}
        isSubmittingEmision={isSubmittingEmision}
        emisionError={emisionError}
        resultadoEmision={resultadoEmision}
        onSubmit={handleEmisionMasiva}
      />

      <ConfigurarMoraModal
        isOpen={isMoraModalOpen}
        onClose={() => setIsMoraModalOpen(false)}
        politicaMora={politicaMora}
        moraTipoPenalidadInput={moraTipoPenalidadInput}
        setMoraTipoPenalidadInput={setMoraTipoPenalidadInput}
        moraMontoFijoInput={moraMontoFijoInput}
        setMoraMontoFijoInput={setMoraMontoFijoInput}
        nuevaTasaMoraInput={nuevaTasaMoraInput}
        setNuevaTasaMoraInput={setNuevaTasaMoraInput}
        moraDiaVencimientoInput={moraDiaVencimientoInput}
        setMoraDiaVencimientoInput={setMoraDiaVencimientoInput}
        moraDiasGraciaInput={moraDiasGraciaInput}
        setMoraDiasGraciaInput={setMoraDiasGraciaInput}
        moraDiaGeneracionInput={moraDiaGeneracionInput}
        setMoraDiaGeneracionInput={setMoraDiaGeneracionInput}
        historialReglasMora={historialReglasMora}
        isSubmittingMora={isSubmittingMora}
        moraError={moraError}
        onSubmit={handleGuardarReglaMora}
      />

      <PagarExpensaModal
        isOpen={isPagarModalOpen}
        onClose={() => setIsPagarModalOpen(false)}
        expensa={expensaAPagar}
        modalError={modalError}
        montoPagoInput={montoPagoInput}
        setMontoPagoInput={setMontoPagoInput}
        idPersonaPagadorInput={idPersonaPagadorInput}
        setIdPersonaPagadorInput={setIdPersonaPagadorInput}
        metodoPagoInput={metodoPagoInput}
        setMetodoPagoInput={setMetodoPagoInput}
        comprobanteUrlInput={comprobanteUrlInput}
        setComprobanteUrlInput={setComprobanteUrlInput}
        isSubmittingPago={isSubmittingPago}
        personasList={personasList}
        onSubmit={handleRegistrarPagoSubmit}
      />

      <ReciboImprimibleModal
        selectedReceipt={selectedReceipt}
        onClose={() => setSelectedReceipt(null)}
      />

      <ExtractoGastosComunesModal
        selectedExtracto={selectedExtracto}
        isExtractoGeneralOpen={isExtractoGeneralOpen}
        onClose={() => { setSelectedExtracto(null); setIsExtractoGeneralOpen(false); }}
        periodoExtracto={periodoExtracto}
        gastosTotalesEdificioPeriodo={gastosTotalesEdificioPeriodo}
        tiposDepartamento={tiposDepartamento}
        departamentosList={departamentosList}
      />

      <EstadoCuentaModal
        isOpen={isEstadoCuentaModalOpen}
        onClose={() => setIsEstadoCuentaModalOpen(false)}
        estadoCuentaData={estadoCuentaData}
        isLoadingEC={isLoadingEC}
        filtroECEstado={filtroECEstado}
        setFiltroECEstado={setFiltroECEstado}
        filtroECPeriodo={filtroECPeriodo}
        setFiltroECPeriodo={setFiltroECPeriodo}
        filtroECDesde={filtroECDesde}
        setFiltroECDesde={setFiltroECDesde}
        filtroECHasta={filtroECHasta}
        setFiltroECHasta={setFiltroECHasta}
        selectedDeptoIdParaEstadoCuenta={selectedDeptoIdParaEstadoCuenta}
        handleVerEstadoCuenta={handleVerEstadoCuenta}
        personasList={personasList}
        onDataChanged={async () => {
          await Promise.all([fetchExpensas(), fetchMorosos()])
        }}
        showToast={showToast}
      />

      {/* Simulador QR Inteligente */}
      <CobroQrSimuladorModal
        isOpen={isQrSimuladorOpen}
        onClose={() => setIsQrSimuladorOpen(false)}
        expensa={expensaParaQr}
        personasList={personasList}
        onPaymentSuccess={resultado => {
          showToast('Pago registrado exitosamente')
          fetchExpensas()
          if (!expensaParaQr && !resultado) return
          const pago = resultado?.pago || (resultado?.idPago ? resultado : null)
          const exp = resultado?.expensa || null
          const pagadorNombre = resultado?.pagadoPor || resultado?.pagadorNombre
          const baseExpensa = expensaParaQr || {}
          const montoVal = Number(exp?.monto ?? baseExpensa?.monto ?? pago?.montoPagado)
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
            pagadoPor: pagadorNombre || baseExpensa.pagadoPor || baseExpensa.inquilinoNombre || baseExpensa.propietarioNombre,
            montoPagado: pago ? Number(pago.montoPagado) : undefined,
            interesPagado: pago ? Number(pago.interesPagado || 0) : undefined,
            metodoPago: pago?.metodoPago,
            referenciaQr: pago?.referenciaQr,
            fechaPago: pago?.fechaPago,
            pago: pago || undefined,
            pagos: pago ? [pago, ...(baseExpensa.pagos || [])] : baseExpensa.pagos || []
          }
          setSelectedReceipt(recibo)
        }}
      />

      {/* Registrar Pago Anticipado */}
      <RegistrarAnticipoModal
        isOpen={isAnticipoModalOpen}
        onClose={() => setIsAnticipoModalOpen(false)}
        departamentos={departamentosUnicosParaAnticipo}
        personasList={personasList}
        onSuccess={msg => { showToast(msg); fetchExpensas() }}
      />

      {/* Emisión Individual */}
      <EmitirExpensaIndividualModal
        isOpen={isEmitirIndividualModalOpen}
        onClose={() => setIsEmitirIndividualModalOpen(false)}
        departamentos={departamentosUnicosParaAnticipo}
        expensasExistentes={expensas}
        onSuccess={(idExpensa, msg, extraData) => {
          showToast(msg)
          if (extraData && idExpensa) {
            handleGuardarExtra()
          }
          fetchExpensas()
        }}
      />

      <EditarExpensaModal
        isOpen={isEditarExpensaModalOpen}
        onClose={() => setIsEditarExpensaModalOpen(false)}
        expensa={expensaParaEditar}
        onSuccess={() => { showToast('✅ Montos de expensa actualizados exitosamente'); fetchExpensas() }}
      />

      <RegistrarExtraModal
        isOpen={isExtraModalOpen}
        onClose={() => setIsExtraModalOpen(false)}
        expensa={expensaParaExtra}
        onSuccess={handleGuardarExtra}
      />

      {/* Detalle y Acumulación de Mora */}
      <DetalleMoraModal
        isOpen={Boolean(selectedExpensaParaMora)}
        onClose={() => setSelectedExpensaParaMora(null)}
        expensa={selectedExpensaParaMora}
        onOpenQr={exp => { setSelectedExpensaParaMora(null); setExpensaParaQr(exp); setIsQrSimuladorOpen(true); }}
      />
    </div>
  )
}
