// frontend\app\(admin)\flujo-caja\hooks\useFlujoCaja.ts
import { useState, useEffect, useMemo, useCallback } from 'react'
import { fechaSolo } from '@/lib/fecha'
import {
  cajaService,
  cuentasBancariasService,
  movimientosBancariosService,
  puedeEscribirFinanzas,
  extractErrorMessage,
  CajaSaldoResumen,
  MovimientoCajaItem,
  CuentaBancariaItem,
  MovimientoBancarioItem
} from '@/lib/services/finanzas.service'

export function useFlujoCaja() {
  const [tabActiva, setTabActiva] = useState<'caja' | 'bancos' | 'graficos' | 'simulador'>('caja')
  const [loading, setLoading] = useState<boolean>(true)
  const [apiError, setApiError] = useState<string | null>(null)
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [rolUsuario, setRolUsuario] = useState<string>('Administrador')

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const rol = localStorage.getItem('user_role') || 'Administrador'
      setRolUsuario(rol)
    }
  }, [])

  const puedeEscribirCaja = useMemo(() => puedeEscribirFinanzas('caja', rolUsuario), [rolUsuario])
  const puedeEscribirCuentas = useMemo(() => puedeEscribirFinanzas('cuentas_bancarias', rolUsuario), [rolUsuario])
  const puedeEscribirMovimientos = useMemo(() => puedeEscribirFinanzas('movimientos_bancarios', rolUsuario), [rolUsuario])

  const [movimientosCaja, setMovimientosCaja] = useState<MovimientoCajaItem[]>([])
  const [saldoCajaResumen, setSaldoCajaResumen] = useState<CajaSaldoResumen | null>(null)
  const [filtroTipoCaja, setFiltroTipoCaja] = useState<'Todos' | 'Ingreso' | 'Egreso'>('Todos')
  const [filtroPeriodoCaja, setFiltroPeriodoCaja] = useState<'todos' | 'mes_actual' | 'mes_anterior'>('mes_actual')
  const [searchCaja, setSearchCaja] = useState('')

  const [isModalCajaOpen, setIsModalCajaOpen] = useState(false)
  const [formCajaTipo, setFormCajaTipo] = useState<'Ingreso' | 'Egreso'>('Egreso')
  const [formCajaMonto, setFormCajaMonto] = useState<number | ''>('')
  const [formCajaConcepto, setFormCajaConcepto] = useState('')
  const [formCajaFecha, setFormCajaFecha] = useState(fechaSolo(new Date()))
  const [formCajaError, setFormCajaError] = useState<string | null>(null)
  const [isSubmittingCaja, setIsSubmittingCaja] = useState(false)

  const [movimientoParaAnular, setMovimientoParaAnular] = useState<MovimientoCajaItem | null>(null)
  const [motivoAnulacion, setMotivoAnulacion] = useState('')
  const [anulandoCaja, setAnulandoCaja] = useState(false)
  const [modalAnulacionError, setModalAnulacionError] = useState<string | null>(null)

  const [cuentasBancarias, setCuentasBancarias] = useState<CuentaBancariaItem[]>([])
  const [cuentaSeleccionadaId, setCuentaSeleccionadaId] = useState<number | null>(null)
  const [saldoCuentaSeleccionada, setSaldoCuentaSeleccionada] = useState<any>(null)
  const [loadingSaldoCuenta, setLoadingSaldoCuenta] = useState(false)

  const [movimientosBanco, setMovimientosBanco] = useState<MovimientoBancarioItem[]>([])
  const [filtroTipoBanco, setFiltroTipoBanco] = useState<'Todos' | 'Deposito' | 'Retiro'>('Todos')
  const [filtroEstadoBanco, setFiltroEstadoBanco] = useState<'Todos' | 'Pendiente' | 'Conciliado' | 'Discrepancia'>('Todos')
  const [searchBanco, setSearchBanco] = useState('')
  const [loadingMovBancos, setLoadingMovBancos] = useState(false)

  const [isModalDetalleMovOpen, setIsModalDetalleMovOpen] = useState(false)
  const [movBancoDetalle, setMovBancoDetalle] = useState<MovimientoBancarioItem | null>(null)
  const [loadingDetalleMov, setLoadingDetalleMov] = useState(false)

  const [isModalCuentaOpen, setIsModalCuentaOpen] = useState(false)
  const [cuentaEnEdicion, setCuentaEnEdicion] = useState<CuentaBancariaItem | null>(null)
  const [formCuentaBanco, setFormCuentaBanco] = useState('')
  const [formCuentaNumero, setFormCuentaNumero] = useState('')
  const [formCuentaTipo, setFormCuentaTipo] = useState('Corriente')
  const [formCuentaSaldoInicial, setFormCuentaSaldoInicial] = useState<number | ''>(0)
  const [formCuentaError, setFormCuentaError] = useState<string | null>(null)
  const [isSubmittingCuenta, setIsSubmittingCuenta] = useState(false)

  const [isModalMovBancoOpen, setIsModalMovBancoOpen] = useState(false)
  const [movBancoEnEdicion, setMovBancoEnEdicion] = useState<MovimientoBancarioItem | null>(null)
  const [formMovBancoCuentaId, setFormMovBancoCuentaId] = useState<number | ''>('')
  const [formMovBancoTipo, setFormMovBancoTipo] = useState<'Deposito' | 'Retiro'>('Deposito')
  const [formMovBancoMonto, setFormMovBancoMonto] = useState<number | ''>('')
  const [formMovBancoConcepto, setFormMovBancoConcepto] = useState('')
  const [formMovBancoReferencia, setFormMovBancoReferencia] = useState('')
  const [formMovBancoFecha, setFormMovBancoFecha] = useState(fechaSolo(new Date()))
  const [formMovBancoError, setFormMovBancoError] = useState<string | null>(null)
  const [isSubmittingMovBanco, setIsSubmittingMovBanco] = useState(false)

  const [selectedMesIndex, setSelectedMesIndex] = useState<number>(0)
  const [filtroPeriodoGrafico, setFiltroPeriodoGrafico] = useState<'todos' | 'q1' | 'q2' | 'q3' | 'q4'>('todos')
  const [vistaGraficoSub, setVistaGraficoSub] = useState<'graficos' | 'tabla'>('graficos')
  const [simulacionMorosidad, setSimulacionMorosidad] = useState<number>(0)
  const [simulacionGastoExtra, setSimulacionGastoExtra] = useState<number>(0)

  const showNotification = useCallback((type: 'success' | 'error', text: string) => {
    setFeedbackMsg({ type, text })
    setTimeout(() => setFeedbackMsg(null), 5000)
  }, [])

  const fetchData = useCallback(async (isManual = false) => {
    setLoading(true)
    setApiError(null)
    try {
      const hoy = new Date()
      let saldoParams: { desde?: string; hasta?: string } | undefined
      if (filtroPeriodoCaja === 'mes_actual') {
        const desde = new Date(hoy.getFullYear(), hoy.getMonth(), 1).toISOString()
        const hasta = new Date(hoy.getFullYear(), hoy.getMonth() + 1, 0, 23, 59, 59).toISOString()
        saldoParams = { desde, hasta }
      } else if (filtroPeriodoCaja === 'mes_anterior') {
        const desde = new Date(hoy.getFullYear(), hoy.getMonth() - 1, 1).toISOString()
        const hasta = new Date(hoy.getFullYear(), hoy.getMonth(), 0, 23, 59, 59).toISOString()
        saldoParams = { desde, hasta }
      }

      const [resSaldo, resMovimientos, resCuentas] = await Promise.allSettled([
        cajaService.getSaldo(saldoParams),
        cajaService.getMovimientos({ limit: 200 }),
        cuentasBancariasService.getCuentas()
      ])

      const errores: string[] = []
      if (resSaldo.status === 'fulfilled') setSaldoCajaResumen(resSaldo.value)
      else errores.push(`Saldo de caja: ${extractErrorMessage(resSaldo.reason)}`)

      if (resMovimientos.status === 'fulfilled') setMovimientosCaja(resMovimientos.value.items)
      else errores.push(`Movimientos de caja: ${extractErrorMessage(resMovimientos.reason)}`)

      if (resCuentas.status === 'fulfilled') {
        setCuentasBancarias(resCuentas.value)
        if (resCuentas.value.length > 0 && cuentaSeleccionadaId === null) {
          setCuentaSeleccionadaId(resCuentas.value[0].idCuenta)
        }
      } else errores.push(`Cuentas: ${extractErrorMessage(resCuentas.reason)}`)

      if (errores.length > 0 && resMovimientos.status === 'rejected' && resCuentas.status === 'rejected') {
        setApiError(errores.join(' | '))
      } else if (isManual) {
        showNotification('success', 'Saldos y movimientos actualizados exitosamente.')
      }
    } catch (err: unknown) {
      setApiError(extractErrorMessage(err, 'Error al conectar con la API financiera.'))
    } finally {
      setLoading(false)
    }
  }, [cuentaSeleccionadaId, filtroPeriodoCaja, showNotification])

  useEffect(() => { fetchData() }, [fetchData])

  const fetchMovimientosBancarios = useCallback(async () => {
    if (!cuentaSeleccionadaId) {
      setMovimientosBanco([])
      setSaldoCuentaSeleccionada(null)
      return
    }
    setLoadingMovBancos(true)
    setLoadingSaldoCuenta(true)
    try {
      const [resMovs, resSaldo] = await Promise.allSettled([
        movimientosBancariosService.getMovimientos({
          idCuenta: cuentaSeleccionadaId,
          tipo: filtroTipoBanco === 'Todos' ? undefined : filtroTipoBanco,
          estado: filtroEstadoBanco === 'Todos' ? undefined : filtroEstadoBanco,
          limit: 100
        }),
        cuentasBancariasService.getSaldo(cuentaSeleccionadaId)
      ])

      if (resMovs.status === 'fulfilled') setMovimientosBanco(resMovs.value.items)
      else showNotification('error', `Error al cargar movimientos: ${extractErrorMessage(resMovs.reason)}`)

      if (resSaldo.status === 'fulfilled') setSaldoCuentaSeleccionada(resSaldo.value)
    } catch (err: unknown) {
      showNotification('error', `Error en la cuenta: ${extractErrorMessage(err)}`)
    } finally {
      setLoadingMovBancos(false)
      setLoadingSaldoCuenta(false)
    }
  }, [cuentaSeleccionadaId, filtroTipoBanco, filtroEstadoBanco, showNotification])

  useEffect(() => {
    if (tabActiva === 'bancos') fetchMovimientosBancarios()
  }, [tabActiva, fetchMovimientosBancarios])

  const handleVerDetalleMovBanco = async (idMov: number) => {
    setLoadingDetalleMov(true)
    setIsModalDetalleMovOpen(true)
    try {
      const detalle = await movimientosBancariosService.getDetalle(idMov)
      setMovBancoDetalle(detalle)
    } catch (err: unknown) {
      showNotification('error', extractErrorMessage(err, 'Error al consultar detalle del movimiento'))
      setIsModalDetalleMovOpen(false)
    } finally {
      setLoadingDetalleMov(false)
    }
  }

  const handleGuardarCaja = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormCajaError(null)
    const montoNum = Number(formCajaMonto)
    if (!montoNum || montoNum <= 0) { setFormCajaError('El monto debe ser un número mayor a cero.'); return }
    if (!formCajaConcepto.trim()) { setFormCajaError('El concepto es obligatorio.'); return }
    if (!formCajaFecha) { setFormCajaError('La fecha es obligatoria.'); return }

    setIsSubmittingCaja(true)
    try {
      await cajaService.registrar({ tipo: formCajaTipo, monto: montoNum, concepto: formCajaConcepto.trim(), fecha: new Date(formCajaFecha).toISOString() })
      showNotification('success', 'Movimiento de caja registrado exitosamente.')
      setIsModalCajaOpen(false)
      setFormCajaConcepto('')
      setFormCajaMonto('')
      await fetchData()
    } catch (err: unknown) {
      const msg = extractErrorMessage(err, 'Error al registrar movimiento en caja.')
      setFormCajaError(msg)
      showNotification('error', msg)
    } finally {
      setIsSubmittingCaja(false)
    }
  }

  const handleConfirmarAnulacionCaja = async () => {
    if (!movimientoParaAnular) return
    setModalAnulacionError(null)
    if (!motivoAnulacion.trim()) { setModalAnulacionError('El motivo de anulación es obligatorio.'); return }

    setAnulandoCaja(true)
    try {
      await cajaService.anular(movimientoParaAnular.idMovimientoCaja, motivoAnulacion.trim())
      showNotification('success', 'Movimiento de caja anulado correctamente.')
      setMovimientoParaAnular(null)
      setMotivoAnulacion('')
      await fetchData()
    } catch (err: unknown) {
      const msg = extractErrorMessage(err, 'Error al anular movimiento de caja.')
      setModalAnulacionError(msg)
      showNotification('error', msg)
    } finally {
      setAnulandoCaja(false)
    }
  }

  const handleGuardarCuenta = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormCuentaError(null)
    if (!formCuentaBanco.trim()) { setFormCuentaError('El nombre del banco es obligatorio.'); return }
    if (!formCuentaNumero.trim()) { setFormCuentaError('El número de cuenta es obligatorio.'); return }

    setIsSubmittingCuenta(true)
    try {
      if (cuentaEnEdicion) {
        await cuentasBancariasService.actualizar(cuentaEnEdicion.idCuenta, {
          banco: formCuentaBanco.trim(), numeroCuenta: formCuentaNumero.trim(),
          tipoCuenta: formCuentaTipo.trim(), saldoInicial: Number(formCuentaSaldoInicial) || 0
        })
        showNotification('success', 'Cuenta bancaria actualizada correctamente.')
      } else {
        await cuentasBancariasService.crear({
          banco: formCuentaBanco.trim(), numeroCuenta: formCuentaNumero.trim(),
          tipoCuenta: formCuentaTipo.trim(), saldoInicial: Number(formCuentaSaldoInicial) || 0
        })
        showNotification('success', 'Cuenta bancaria registrada correctamente.')
      }
      setIsModalCuentaOpen(false)
      setCuentaEnEdicion(null)
      setFormCuentaBanco('')
      setFormCuentaNumero('')
      setFormCuentaSaldoInicial(0)
      await fetchData()
    } catch (err: unknown) {
      const msg = extractErrorMessage(err, 'Error al guardar la cuenta bancaria.')
      setFormCuentaError(msg)
      showNotification('error', msg)
    } finally {
      setIsSubmittingCuenta(false)
    }
  }

  const handleGuardarMovBanco = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormMovBancoError(null)
    const cuentaId = Number(formMovBancoCuentaId) || cuentaSeleccionadaId
    if (!cuentaId) { setFormMovBancoError('Debe seleccionar una cuenta bancaria.'); return }
    const montoNum = Number(formMovBancoMonto)
    if (!montoNum || montoNum <= 0) { setFormMovBancoError('El monto debe ser mayor a cero.'); return }
    if (!formMovBancoConcepto.trim()) { setFormMovBancoError('El concepto es obligatorio.'); return }

    setIsSubmittingMovBanco(true)
    try {
      if (movBancoEnEdicion) {
        await movimientosBancariosService.actualizar(movBancoEnEdicion.idMovBancario, {
          monto: montoNum, concepto: formMovBancoConcepto.trim(),
          referencia: formMovBancoReferencia.trim() || undefined, fecha: new Date(formMovBancoFecha).toISOString()
        })
        showNotification('success', 'Movimiento bancario actualizado correctamente.')
      } else {
        await movimientosBancariosService.registrar({
          idCuenta: cuentaId, tipo: formMovBancoTipo, monto: montoNum,
          concepto: formMovBancoConcepto.trim(), referencia: formMovBancoReferencia.trim() || undefined,
          fecha: new Date(formMovBancoFecha).toISOString()
        })
        showNotification('success', 'Movimiento bancario registrado correctamente.')
      }
      setIsModalMovBancoOpen(false)
      setMovBancoEnEdicion(null)
      setFormMovBancoMonto('')
      setFormMovBancoConcepto('')
      setFormMovBancoReferencia('')
      await fetchMovimientosBancarios()
      await fetchData()
    } catch (err: unknown) {
      const msg = extractErrorMessage(err, 'Error al guardar movimiento bancario.')
      setFormMovBancoError(msg)
      showNotification('error', msg)
    } finally {
      setIsSubmittingMovBanco(false)
    }
  }

  return {
    tabActiva, setTabActiva, loading, apiError, feedbackMsg, rolUsuario,
    puedeEscribirCaja, puedeEscribirCuentas, puedeEscribirMovimientos,
    movimientosCaja, saldoCajaResumen, filtroTipoCaja, filtroPeriodoCaja, searchCaja,
    setFiltroTipoCaja, setFiltroPeriodoCaja, setSearchCaja,
    isModalCajaOpen, setIsModalCajaOpen, formCajaTipo, setFormCajaTipo,
    formCajaMonto, setFormCajaMonto, formCajaConcepto, setFormCajaConcepto,
    formCajaFecha, setFormCajaFecha, formCajaError, setFormCajaError, isSubmittingCaja,
    movimientoParaAnular, setMovimientoParaAnular, motivoAnulacion, setMotivoAnulacion,
    anulandoCaja, modalAnulacionError, setModalAnulacionError, handleGuardarCaja, handleConfirmarAnulacionCaja,
    cuentasBancarias, cuentaSeleccionadaId, setCuentaSeleccionadaId, saldoCuentaSeleccionada,
    loadingSaldoCuenta, movimientosBanco, filtroTipoBanco, filtroEstadoBanco, searchBanco,
    setFiltroTipoBanco, setFiltroEstadoBanco, setSearchBanco, loadingMovBancos,
    isModalDetalleMovOpen, setIsModalDetalleMovOpen, movBancoDetalle, loadingDetalleMov,
    handleVerDetalleMovBanco, isModalCuentaOpen, setIsModalCuentaOpen, cuentaEnEdicion,
    setCuentaEnEdicion, formCuentaBanco, setFormCuentaBanco, formCuentaNumero, setFormCuentaNumero,
    formCuentaTipo, setFormCuentaTipo, formCuentaSaldoInicial, setFormCuentaSaldoInicial,
    formCuentaError, setFormCuentaError, isSubmittingCuenta, handleGuardarCuenta,
    isModalMovBancoOpen, setIsModalMovBancoOpen, movBancoEnEdicion, setMovBancoEnEdicion,
    formMovBancoCuentaId, setFormMovBancoCuentaId, formMovBancoTipo, setFormMovBancoTipo,
    formMovBancoMonto, setFormMovBancoMonto, formMovBancoConcepto, setFormMovBancoConcepto,
    formMovBancoReferencia, setFormMovBancoReferencia, formMovBancoFecha, setFormMovBancoFecha,
    formMovBancoError, setFormMovBancoError, isSubmittingMovBanco, handleGuardarMovBanco,
    selectedMesIndex, setSelectedMesIndex, filtroPeriodoGrafico, setFiltroPeriodoGrafico,
    vistaGraficoSub, setVistaGraficoSub, simulacionMorosidad, setSimulacionMorosidad,
    simulacionGastoExtra, setSimulacionGastoExtra, showNotification, fetchData
  }
}
