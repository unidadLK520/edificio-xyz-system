// frontend/app/(admin)/expensas/components/CobrarExpensaModal.tsx
'use client'

import React, { useCallback, useEffect, useState } from 'react'
import {
  Wallet,
  X,
  Loader2,
  AlertCircle,
  CheckCircle2,
  QrCode,
  CreditCard,
  Banknote,
  Lock,
} from 'lucide-react'
import { apiFetch } from '@/lib/api'
import {
  ExpensaItem,
  PlanCobroRespuesta,
  ReciboExpensa,
  formatPeriodoEspanol,
} from '../types'
import { QrCobroAdminPanel } from './QrCobroAdminPanel'

interface CobrarExpensaModalProps {
  isOpen: boolean
  onClose: () => void
  expensa: ExpensaItem | null
  onAbrirQr: (item: ExpensaItem) => void
  onPagoRegistrado: () => void
}

interface CuentaItem {
  idCuenta: number
  banco: string
  numeroCuenta: string
}

interface PagadorItem {
  idPersona: number
  nombre: string
  rol: 'Propietario' | 'Ocupante' | string
}

const ATAJOS_CUOTAS = [2, 3, 4, 6, 12]

const hoyLaPaz = (): string =>
  new Date().toLocaleDateString('en-CA', { timeZone: 'America/La_Paz' })

export const CobrarExpensaModal: React.FC<CobrarExpensaModalProps> = React.memo(
  ({ isOpen, onClose, expensa, onAbrirQr, onPagoRegistrado }) => {
    const [cargando, setCargando] = useState(false)
    const [errorCarga, setErrorCarga] = useState<string | null>(null)
    const [planResp, setPlanResp] = useState<PlanCobroRespuesta | null>(null)
    const [recibo, setRecibo] = useState<ReciboExpensa | null>(null)
    const [cuentas, setCuentas] = useState<CuentaItem[]>([])
    const [pagadores, setPagadores] = useState<PagadorItem[]>([])

    // Estado Paso 1: Tipo de cobro
    const [modalidad, setModalidad] = useState<'TOTAL' | 'CUOTAS'>('TOTAL')
    const [metodo, setMetodo] = useState<'QR' | 'TRANSFERENCIA' | 'EFECTIVO'>('TRANSFERENCIA')
    const [numCuotas, setNumCuotas] = useState<number>(2)
    const [mostrarOtroCuotas, setMostrarOtroCuotas] = useState(false)
    const [otroCuotasInput, setOtroCuotasInput] = useState<string>('')
    const [idCuenta, setIdCuenta] = useState<number | ''>('')
    const [confirmarCambioPlan, setConfirmarCambioPlan] = useState(false)
    const [guardandoPlan, setGuardandoPlan] = useState(false)
    const [errorPlan, setErrorPlan] = useState<string | null>(null)
    const [exitoPlan, setExitoPlan] = useState<string | null>(null)

    // Estado Paso 2: Registrar pago
    const [idPersonaSeleccionada, setIdPersonaSeleccionada] = useState<number | ''>('')
    const [fechaPago, setFechaPago] = useState<string>(hoyLaPaz())
    const [nroComprobante, setNroComprobante] = useState<string>('')
    const [registrandoPago, setRegistrandoPago] = useState(false)
    const [errorPago, setErrorPago] = useState<string | null>(null)
    const [exitoPago, setExitoPago] = useState<string | null>(null)

    const aplicarPlanAFormulario = useCallback((resp: PlanCobroRespuesta | null) => {
      if (resp?.configurado && resp.plan) {
        setModalidad(resp.plan.modalidad)
        setMetodo(resp.plan.metodo)
        if (resp.plan.numCuotas !== null) {
          setNumCuotas(resp.plan.numCuotas)
          const esAtajo = ATAJOS_CUOTAS.includes(resp.plan.numCuotas)
          setMostrarOtroCuotas(!esAtajo)
          setOtroCuotasInput(esAtajo ? '' : String(resp.plan.numCuotas))
        } else {
          setNumCuotas(2)
          setMostrarOtroCuotas(false)
          setOtroCuotasInput('')
        }
        setIdCuenta(resp.plan.idCuenta ?? '')
      } else {
        setModalidad('TOTAL')
        setMetodo('TRANSFERENCIA')
        setNumCuotas(2)
        setMostrarOtroCuotas(false)
        setOtroCuotasInput('')
        setIdCuenta('')
      }
    }, [])

    const recargar = useCallback(async () => {
      if (!expensa?.idExpensa) return
      const [resPlan, resRecibo] = await Promise.all([
        apiFetch(`/api/v1/cobro/plan/${expensa.idExpensa}`),
        apiFetch(`/api/v1/expensas/${expensa.idExpensa}/recibo`),
      ])

      const dataPlan = await resPlan.json().catch(() => ({}))
      if (resPlan.ok) {
        const planTyped = dataPlan as PlanCobroRespuesta
        setPlanResp(planTyped)
        aplicarPlanAFormulario(planTyped)
      }

      const dataRecibo = await resRecibo.json().catch(() => ({}))
      if (resRecibo.ok) {
        setRecibo(dataRecibo as ReciboExpensa)
      }
    }, [expensa?.idExpensa, aplicarPlanAFormulario])

    useEffect(() => {
      if (!isOpen || !expensa?.idExpensa) return

      let cancelado = false
      setCargando(true)
      setErrorCarga(null)
      setPlanResp(null)
      setRecibo(null)
      setCuentas([])
      setPagadores([])
      setConfirmarCambioPlan(false)
      setErrorPlan(null)
      setExitoPlan(null)
      setErrorPago(null)
      setExitoPago(null)
      setFechaPago(hoyLaPaz())
      setNroComprobante('')
      setIdPersonaSeleccionada('')

      ;(async () => {
        try {
          const [resPlan, resRecibo, resCuentas, resPagadores] = await Promise.all([
            apiFetch(`/api/v1/cobro/plan/${expensa.idExpensa}`),
            apiFetch(`/api/v1/expensas/${expensa.idExpensa}/recibo`),
            apiFetch('/api/v1/cuentas-bancarias'),
            expensa.idDepartamento
              ? apiFetch(`/api/v1/cobro/pagadores/${expensa.idDepartamento}`)
              : Promise.resolve(null),
          ])

          if (cancelado) return

          const dataPlan = await resPlan.json().catch(() => ({}))
          if (!resPlan.ok) {
            setErrorCarga(dataPlan?.message || dataPlan?.error || 'Error al cargar el plan de cobro')
            setCargando(false)
            return
          }

          const dataRecibo = await resRecibo.json().catch(() => ({}))
          if (!resRecibo.ok) {
            setErrorCarga(dataRecibo?.message || dataRecibo?.error || 'Error al cargar el recibo')
            setCargando(false)
            return
          }

          const jsonCuentas = await resCuentas.json().catch(() => ({}))
          const listaCuentas: CuentaItem[] = Array.isArray(jsonCuentas?.data)
            ? jsonCuentas.data
            : Array.isArray(jsonCuentas)
              ? jsonCuentas
              : []

          let listaPagadores: PagadorItem[] = []
          if (resPagadores && resPagadores.ok) {
            const dataPag = await resPagadores.json().catch(() => ({ pagadores: [] }))
            listaPagadores = Array.isArray(dataPag?.pagadores) ? dataPag.pagadores : []
          }

          if (cancelado) return

          const planTyped = dataPlan as PlanCobroRespuesta
          setPlanResp(planTyped)
          aplicarPlanAFormulario(planTyped)
          setRecibo(dataRecibo as ReciboExpensa)
          setCuentas(listaCuentas)
          setPagadores(listaPagadores)

          const prop = listaPagadores.find((p) => p.rol?.toLowerCase() === 'propietario')
          if (prop) {
            setIdPersonaSeleccionada(prop.idPersona)
          } else if (listaPagadores.length > 0) {
            setIdPersonaSeleccionada(listaPagadores[0].idPersona)
          }
        } catch {
          if (!cancelado) {
            setErrorCarga('Error de conexión al cargar los datos de cobro')
          }
        } finally {
          if (!cancelado) setCargando(false)
        }
      })()

      return () => {
        cancelado = true
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isOpen, expensa?.idExpensa])

    if (!isOpen || !expensa) return null

    const deptoNum =
      recibo?.departamento.numero ||
      expensa.departamento?.numero ||
      String(expensa.idDepartamento)
    const periodoStr = recibo?.expensa.periodo || expensa.periodo

    const capitalPendiente = recibo?.totales.capitalPendiente ?? 0
    const moraCalculada = recibo?.totales.moraCalculada ?? 0
    const totalAdeudado = recibo?.totales.totalAdeudado ?? 0
    const tienePagosOAnticipos = Boolean(
      recibo && (recibo.pagos.length > 0 || recibo.anticipos.length > 0)
    )
    const esEditable = planResp?.editable !== false

    const metodoLegible = (m: 'QR' | 'TRANSFERENCIA' | 'EFECTIVO') =>
      m === 'TRANSFERENCIA' ? 'Transferencia bancaria' : m === 'QR' ? 'QR' : 'Efectivo'

    const resumenPlan = (
      mod: 'TOTAL' | 'CUOTAS',
      met: 'QR' | 'TRANSFERENCIA' | 'EFECTIVO',
      cuotas: number | null
    ) => `${mod === 'TOTAL' ? 'Pago total' : `${cuotas ?? ''} cuotas`} · ${metodoLegible(met)}`

    // Validación inline para "Otro N°…"
    const cuotasElegidas = mostrarOtroCuotas ? Number(otroCuotasInput) : numCuotas
    const cuotasValidas =
      modalidad === 'TOTAL' ||
      (Number.isInteger(cuotasElegidas) && cuotasElegidas >= 2 && cuotasElegidas <= 24)

    // Vista previa exacta en centavos
    let previewCuota: number | null = null
    let previewUltima: number | null = null
    if (modalidad === 'CUOTAS' && cuotasValidas && capitalPendiente > 0) {
      const centavos = Math.round(capitalPendiente * 100)
      const base = Math.floor(centavos / cuotasElegidas)
      const ultima = centavos - base * (cuotasElegidas - 1)
      previewCuota = base / 100
      previewUltima = ultima / 100
    }

    const motivoDeshabilitadoPlan = (() => {
      if (guardandoPlan) return 'Guardando…'
      if (modalidad === 'CUOTAS' && !cuotasValidas) {
        return 'La cantidad de cuotas debe ser un entero entre 2 y 24'
      }
      if (metodo === 'TRANSFERENCIA' && !idCuenta) {
        return 'Selecciona la cuenta bancaria que recibe la transferencia'
      }
      return null
    })()

    const ejecutarGuardarPlan = async () => {
      setGuardandoPlan(true)
      setErrorPlan(null)
      setExitoPlan(null)
      try {
        const body: {
          modalidad: 'TOTAL' | 'CUOTAS'
          metodo: 'QR' | 'TRANSFERENCIA' | 'EFECTIVO'
          numCuotas?: number
          idCuenta?: number
        } = {
          modalidad,
          metodo,
        }
        if (modalidad === 'CUOTAS') {
          body.numCuotas = cuotasElegidas
        }
        if (metodo === 'TRANSFERENCIA' && idCuenta) {
          body.idCuenta = Number(idCuenta)
        }

        const res = await apiFetch(`/api/v1/cobro/plan/${expensa.idExpensa}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        })
        const data = await res.json().catch(() => ({}))
        if (!res.ok) {
          setErrorPlan(data?.message || data?.error || 'No se pudo guardar el tipo de cobro')
          return
        }

        setConfirmarCambioPlan(false)
        setExitoPlan('Tipo de cobro guardado correctamente')
        await recargar()
      } catch {
        setErrorPlan('Error de conexión al guardar el tipo de cobro')
      } finally {
        setGuardandoPlan(false)
      }
    }

    const handleClickGuardarPlan = () => {
      if (motivoDeshabilitadoPlan) return
      if (planResp?.configurado && !confirmarCambioPlan) {
        setConfirmarCambioPlan(true)
        return
      }
      ejecutarGuardarPlan()
    }

    // Datos del próximo pago desde el backend
    const planGuardado = planResp?.configurado ? planResp.plan : null
    const proximoPago = recibo?.proximoPago ?? null
    const etiquetaCuotaPaso2 =
      proximoPago &&
      proximoPago.cuotaNumero !== null &&
      planGuardado?.modalidad === 'CUOTAS' &&
      planGuardado.numCuotas
        ? `Cuota ${proximoPago.cuotaNumero} de ${planGuardado.numCuotas}`
        : null

    const nroTrim = nroComprobante.trim()
    const comprobanteValido = nroTrim.length === 0 || (nroTrim.length >= 4 && nroTrim.length <= 100)

    const motivoDeshabilitadoPago = (() => {
      if (registrandoPago) return 'Registrando…'
      if (!idPersonaSeleccionada) return 'Selecciona la persona que realiza el pago'
      if (!fechaPago) return 'Indica la fecha de pago'
      if (!comprobanteValido) return 'El N.º de comprobante debe tener entre 4 y 100 caracteres'
      return null
    })()

    const handleRegistrarPago = async (e: React.FormEvent) => {
      e.preventDefault()
      if (!planGuardado || !proximoPago || motivoDeshabilitadoPago) return

      setRegistrandoPago(true)
      setErrorPago(null)
      setExitoPago(null)
      try {
        const payload: {
          idPersonaPagador: number
          montoPagado: number
          interesPagado: number
          metodoPago: 'Efectivo' | 'Transferencia'
          idCuenta?: number
          referenciaQr?: string
          fechaPago: string
        } = {
          idPersonaPagador: Number(idPersonaSeleccionada),
          montoPagado: proximoPago.montoCapital,
          interesPagado: proximoPago.moraAsociada,
          metodoPago: planGuardado.metodo === 'EFECTIVO' ? 'Efectivo' : 'Transferencia',
          fechaPago,
        }

        if (planGuardado.metodo === 'TRANSFERENCIA' && planGuardado.idCuenta) {
          payload.idCuenta = planGuardado.idCuenta
        }
        if (nroTrim.length > 0) {
          payload.referenciaQr = nroTrim
        }

        const res = await apiFetch(`/api/v1/expensas/${expensa.idExpensa}/pagos`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
        const data = await res.json().catch(() => ({}))
        if (!res.ok) {
          setErrorPago(data?.message || data?.error || 'No se pudo registrar el pago')
          return
        }

        setExitoPago('Pago registrado exitosamente')
        setNroComprobante('')
        await recargar()
        onPagoRegistrado()
      } catch {
        setErrorPago('Error de conexión al registrar el pago')
      } finally {
        setRegistrandoPago(false)
      }
    }

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
        <div className="bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 w-full max-w-2xl rounded-2xl shadow-2xl p-5 sm:p-6 space-y-4 max-h-[90vh] overflow-y-auto text-[#262422] dark:text-slate-100">
          {/* Encabezado */}
          <div className="flex items-start justify-between border-b border-[#cec8bc] dark:border-slate-800 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-emerald-700 text-white flex items-center justify-center shadow-md">
                <Wallet className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-base text-[#262422] dark:text-white">
                  Cobrar expensa
                </h3>
                <p className="text-xs text-[#7d776f] dark:text-slate-400">
                  Dpto {deptoNum} · {formatPeriodoEspanol(periodoStr)}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1 rounded-xl text-[#7d776f] hover:text-[#262422] dark:hover:text-white cursor-pointer"
              title="Cerrar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {cargando && (
            <div className="flex items-center justify-center gap-2 py-10 text-xs text-[#5c5750] dark:text-slate-300">
              <Loader2 className="w-5 h-5 animate-spin text-emerald-600" />
              <span>Cargando información de cobro…</span>
            </div>
          )}

          {!cargando && errorCarga && (
            <div className="p-3.5 rounded-xl bg-rose-100 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400" />
              <span>{errorCarga}</span>
            </div>
          )}

          {!cargando && !errorCarga && recibo && (
            <>
              {/* Cifras del recibo */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 font-mono text-xs">
                <div className="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700">
                  <span className="text-[10px] text-[#7d776f] dark:text-slate-400 block uppercase">
                    Capital pendiente
                  </span>
                  <span className="text-sm font-bold text-[#262422] dark:text-white">
                    Bs. {capitalPendiente.toFixed(2)}
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700">
                  <span className="text-[10px] text-[#7d776f] dark:text-slate-400 block uppercase">
                    Mora
                  </span>
                  <span
                    className={`text-sm font-bold ${
                      moraCalculada > 0
                        ? 'text-rose-600 dark:text-rose-400'
                        : 'text-emerald-600 dark:text-emerald-400'
                    }`}
                  >
                    Bs. {moraCalculada.toFixed(2)}
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800">
                  <span className="text-[10px] text-emerald-800 dark:text-emerald-300 block uppercase font-bold">
                    Total adeudado
                  </span>
                  <span className="text-sm font-black text-emerald-700 dark:text-emerald-400">
                    Bs. {totalAdeudado.toFixed(2)}
                  </span>
                </div>
              </div>

              {capitalPendiente <= 0 ? (
                <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 text-xs text-emerald-900 dark:text-emerald-200 flex items-center gap-2 font-semibold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Esta expensa ya está pagada</span>
                </div>
              ) : (
                <>
                  {/* PASO 1 — Tipo de cobro */}
                  <div className="p-4 rounded-2xl bg-[#dfd9ce]/60 dark:bg-slate-800/60 border border-[#cec8bc] dark:border-slate-700 space-y-3 text-xs">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold uppercase tracking-wider text-[11px] text-[#5c5750] dark:text-slate-300">
                          Paso 1 — Tipo de cobro
                        </span>
                        {!esEditable && (
                          <span className="inline-flex items-center gap-1 text-[11px] text-amber-800 dark:text-amber-300 font-semibold">
                            <Lock className="w-3 h-3" />
                            Solo lectura
                          </span>
                        )}
                      </div>
                      {esEditable && (
                        <p className="text-[11px] text-[#7d776f] dark:text-slate-400">
                          Puedes cambiar el tipo de cobro mientras haya saldo pendiente. Los pagos ya registrados no se modifican.
                        </p>
                      )}
                    </div>

                    {esEditable && tienePagosOAnticipos && (
                      <div className="p-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-[11px] text-blue-900 dark:text-blue-200">
                        Ya hay pagos registrados. Si cambias el tipo de cobro, el nuevo plan se calculará solo sobre el saldo pendiente: Bs. {capitalPendiente.toFixed(2)}.
                      </div>
                    )}

                    {planResp?.configurado && planResp.plan && (
                      <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-700 text-[11px] space-y-0.5">
                        <div className="font-semibold text-[#262422] dark:text-white">
                          Plan guardado:{' '}
                          {planResp.plan.modalidad === 'TOTAL'
                            ? 'Pago total (100%)'
                            : `Pago en ${planResp.plan.numCuotas} cuotas`}{' '}
                          · Método {planResp.plan.metodo}
                        </div>
                        {planResp.plan.modalidad === 'CUOTAS' &&
                          planResp.plan.montoCuota !== null &&
                          planResp.plan.montoUltimaCuota !== null && (
                            <div className="font-mono text-[#5c5750] dark:text-slate-300">
                              Cuota regular: Bs. {planResp.plan.montoCuota.toFixed(2)} · Última cuota: Bs.{' '}
                              {planResp.plan.montoUltimaCuota.toFixed(2)}
                            </div>
                          )}
                      </div>
                    )}

                    {!esEditable ? (
                      <p className="text-[11px] text-amber-800 dark:text-amber-300">
                        {planResp?.motivoNoEditable}
                      </p>
                    ) : (
                      <>
                        {/* Modalidad */}
                        <div className="space-y-1.5">
                          <span className="block font-bold text-[#262422] dark:text-white">
                            Modalidad
                          </span>
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setModalidad('TOTAL')
                                setConfirmarCambioPlan(false)
                              }}
                              className={`px-3 py-2 rounded-xl font-bold border transition-all cursor-pointer ${
                                modalidad === 'TOTAL'
                                  ? 'bg-emerald-700 text-white border-emerald-700'
                                  : 'bg-white dark:bg-slate-900 text-[#262422] dark:text-slate-200 border-[#cec8bc] dark:border-slate-700'
                              }`}
                            >
                              Pago total (100%)
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setModalidad('CUOTAS')
                                setConfirmarCambioPlan(false)
                              }}
                              className={`px-3 py-2 rounded-xl font-bold border transition-all cursor-pointer ${
                                modalidad === 'CUOTAS'
                                  ? 'bg-emerald-700 text-white border-emerald-700'
                                  : 'bg-white dark:bg-slate-900 text-[#262422] dark:text-slate-200 border-[#cec8bc] dark:border-slate-700'
                              }`}
                            >
                              Pago en cuotas
                            </button>
                          </div>
                        </div>

                        {/* Cuotas */}
                        {modalidad === 'CUOTAS' && (
                          <div className="space-y-2">
                            <span className="block font-bold text-[#262422] dark:text-white">
                              Cantidad de cuotas
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                              {ATAJOS_CUOTAS.map((n) => (
                                <button
                                  key={`cuota-${n}`}
                                  type="button"
                                  onClick={() => {
                                    setMostrarOtroCuotas(false)
                                    setNumCuotas(n)
                                    setConfirmarCambioPlan(false)
                                  }}
                                  className={`px-3 py-1.5 rounded-lg font-mono font-bold border cursor-pointer ${
                                    !mostrarOtroCuotas && numCuotas === n
                                      ? 'bg-blue-700 text-white border-blue-700'
                                      : 'bg-white dark:bg-slate-900 text-[#262422] dark:text-slate-200 border-[#cec8bc] dark:border-slate-700'
                                  }`}
                                >
                                  {n}
                                </button>
                              ))}
                              <button
                                type="button"
                                onClick={() => {
                                  setMostrarOtroCuotas(true)
                                  setConfirmarCambioPlan(false)
                                }}
                                className={`px-3 py-1.5 rounded-lg font-bold border cursor-pointer ${
                                  mostrarOtroCuotas
                                    ? 'bg-blue-700 text-white border-blue-700'
                                    : 'bg-white dark:bg-slate-900 text-[#262422] dark:text-slate-200 border-[#cec8bc] dark:border-slate-700'
                                }`}
                              >
                                Otro N°…
                              </button>
                            </div>

                            {mostrarOtroCuotas && (
                              <div className="space-y-1">
                                <input
                                  type="number"
                                  min={2}
                                  max={24}
                                  step={1}
                                  value={otroCuotasInput}
                                  onChange={(e) => {
                                    setOtroCuotasInput(e.target.value)
                                    setConfirmarCambioPlan(false)
                                  }}
                                  placeholder="Ingresa entre 2 y 24 cuotas"
                                  className="w-full sm:w-56 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-700 font-mono text-xs"
                                />
                                {!cuotasValidas && (
                                  <p className="text-[11px] text-rose-600 dark:text-rose-400">
                                    Ingresa un número entero entre 2 y 24.
                                  </p>
                                )}
                              </div>
                            )}

                            {previewCuota !== null && previewUltima !== null && (
                              <div className="p-2 rounded-xl bg-white/80 dark:bg-slate-900/70 border border-[#cec8bc] dark:border-slate-700 space-y-0.5">
                                <div className="font-mono font-semibold text-[#262422] dark:text-white">
                                  Cada cuota: Bs. {previewCuota.toFixed(2)} (última cuota: Bs.{' '}
                                  {previewUltima.toFixed(2)})
                                </div>
                                <div className="text-[11px] text-[#7d776f] dark:text-slate-400">
                                  El monto definitivo lo calcula el sistema al guardar
                                </div>
                                <div className="text-[11px] text-[#7d776f] dark:text-slate-400">
                                  Estas cuotas dividen solo el capital. La mora se cobra en cada pago según el capital que cubre esa cuota.
                                </div>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Método */}
                        <div className="space-y-1.5">
                          <span className="block font-bold text-[#262422] dark:text-white">
                            Método de cobro
                          </span>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setMetodo('TRANSFERENCIA')
                                setConfirmarCambioPlan(false)
                              }}
                              className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl font-bold border cursor-pointer ${
                                metodo === 'TRANSFERENCIA'
                                  ? 'bg-emerald-700 text-white border-emerald-700'
                                  : 'bg-white dark:bg-slate-900 text-[#262422] dark:text-slate-200 border-[#cec8bc] dark:border-slate-700'
                              }`}
                            >
                              <CreditCard className="w-3.5 h-3.5" />
                              Transferencia bancaria
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setMetodo('QR')
                                setConfirmarCambioPlan(false)
                              }}
                              className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl font-bold border cursor-pointer ${
                                metodo === 'QR'
                                  ? 'bg-emerald-700 text-white border-emerald-700'
                                  : 'bg-white dark:bg-slate-900 text-[#262422] dark:text-slate-200 border-[#cec8bc] dark:border-slate-700'
                              }`}
                            >
                              <QrCode className="w-3.5 h-3.5" />
                              QR
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setMetodo('EFECTIVO')
                                setConfirmarCambioPlan(false)
                              }}
                              className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl font-bold border cursor-pointer ${
                                metodo === 'EFECTIVO'
                                  ? 'bg-emerald-700 text-white border-emerald-700'
                                  : 'bg-white dark:bg-slate-900 text-[#262422] dark:text-slate-200 border-[#cec8bc] dark:border-slate-700'
                              }`}
                            >
                              <Banknote className="w-3.5 h-3.5" />
                              Efectivo
                            </button>
                          </div>
                        </div>

                        {/* Cuenta bancaria si es Transferencia */}
                        {metodo === 'TRANSFERENCIA' && (
                          <div>
                            <label className="block font-bold text-[#262422] dark:text-white mb-1">
                              Cuenta bancaria destino *
                            </label>
                            <select
                              value={idCuenta}
                              onChange={(e) => {
                                setIdCuenta(e.target.value === '' ? '' : Number(e.target.value))
                                setConfirmarCambioPlan(false)
                              }}
                              className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-700 text-xs"
                            >
                              <option value="">Selecciona una cuenta</option>
                              {cuentas.map((c) => (
                                <option key={`cta-${c.idCuenta}`} value={c.idCuenta}>
                                  {c.banco} — {c.numeroCuenta}
                                </option>
                              ))}
                            </select>
                          </div>
                        )}

                        {errorPlan && (
                          <div className="p-2.5 rounded-xl bg-rose-100 dark:bg-rose-950/70 border border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200 flex items-center gap-1.5">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0 text-rose-600" />
                            <span>{errorPlan}</span>
                          </div>
                        )}

                        {exitoPlan && (
                          <div className="p-2.5 rounded-xl bg-emerald-100 dark:bg-emerald-950/70 border border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-600" />
                            <span>{exitoPlan}</span>
                          </div>
                        )}

                        {confirmarCambioPlan ? (
                          <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 space-y-2">
                            <p className="font-semibold text-amber-900 dark:text-amber-200">
                              ¿Seguro que quieres cambiar el tipo de cobro de esta expensa?
                            </p>
                            {planResp?.plan && (
                              <div className="text-[11px] text-amber-900 dark:text-amber-200 space-y-0.5">
                                <div>
                                  <span className="font-semibold">Actual:</span>{' '}
                                  {resumenPlan(planResp.plan.modalidad, planResp.plan.metodo, planResp.plan.numCuotas)}
                                </div>
                                <div>
                                  <span className="font-semibold">Nuevo:</span>{' '}
                                  {resumenPlan(modalidad, metodo, modalidad === 'CUOTAS' ? cuotasElegidas : null)}
                                </div>
                              </div>
                            )}
                            {tienePagosOAnticipos && (
                              <p className="text-[11px] text-amber-900 dark:text-amber-200">
                                Ya hay pagos registrados. Si cambias el tipo de cobro, el nuevo plan se calculará solo sobre el saldo pendiente: Bs. {capitalPendiente.toFixed(2)}.
                              </p>
                            )}
                            <div className="flex justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => setConfirmarCambioPlan(false)}
                                disabled={guardandoPlan}
                                className="px-3 py-1.5 rounded-xl font-semibold text-[#5c5750] dark:text-slate-300 hover:bg-[#ded8cc] dark:hover:bg-slate-800 cursor-pointer"
                              >
                                Cancelar
                              </button>
                              <button
                                type="button"
                                onClick={ejecutarGuardarPlan}
                                disabled={Boolean(motivoDeshabilitadoPlan)}
                                title={motivoDeshabilitadoPlan || 'Guardar cambios'}
                                className="px-4 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                {guardandoPlan ? 'Guardando…' : 'Guardar cambios'}
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex justify-end">
                            <button
                              type="button"
                              onClick={handleClickGuardarPlan}
                              disabled={Boolean(motivoDeshabilitadoPlan)}
                              title={
                                motivoDeshabilitadoPlan ||
                                (planResp?.configurado
                                  ? 'Guardar cambios'
                                  : 'Seleccionar tipo de cobro')
                              }
                              className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              {guardandoPlan
                                ? 'Guardando…'
                                : planResp?.configurado
                                  ? 'Guardar cambios'
                                  : 'Seleccionar tipo de cobro'}
                            </button>
                          </div>
                        )}
                      </>
                    )}
                  </div>

                  {/* QR DE COBRO */}
                  {metodo === 'QR' && (
                    <div className="p-4 rounded-2xl bg-[#dfd9ce]/60 dark:bg-slate-800/60 border border-[#cec8bc] dark:border-slate-700 space-y-3 text-xs">
                      <span className="font-bold uppercase tracking-wider text-[11px] text-[#5c5750] dark:text-slate-300 block">
                        QR DE COBRO
                      </span>
                      <QrCobroAdminPanel
                        proximoPago={proximoPago}
                        numCuotas={planGuardado?.numCuotas ?? null}
                      />
                    </div>
                  )}

                  {/* TRANSFERENCIA */}
                  {metodo === 'TRANSFERENCIA' && (
                    <div className="p-4 rounded-2xl bg-[#dfd9ce]/60 dark:bg-slate-800/60 border border-[#cec8bc] dark:border-slate-700 space-y-2.5 text-xs">
                      <span className="font-bold uppercase tracking-wider text-[11px] text-[#5c5750] dark:text-slate-300 block">
                        Transferencia — Cuenta de cobro
                      </span>
                      {planGuardado?.metodo === 'TRANSFERENCIA' && planGuardado.cuenta && (
                        <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-700 text-[11px]">
                          <span className="text-[#7d776f] dark:text-slate-400">
                            Cuenta de cobro:{' '}
                          </span>
                          <span className="font-bold">
                            {planGuardado.cuenta.banco} — {planGuardado.cuenta.numeroCuenta}
                          </span>
                        </div>
                      )}
                      <p className="text-[11px] text-[#5c5750] dark:text-slate-300">
                        El copropietario registra su pago desde Mi Cuenta
                      </p>
                    </div>
                  )}

                  {/* PASO 2 — Registrar pago recibido */}
                  {metodo === 'EFECTIVO' && (
                  <div
                    className={`p-4 rounded-2xl border space-y-3 text-xs ${
                      planGuardado
                        ? 'bg-[#dfd9ce]/60 dark:bg-slate-800/60 border-[#cec8bc] dark:border-slate-700'
                        : 'bg-[#dfd9ce]/30 dark:bg-slate-800/30 border-[#cec8bc]/60 dark:border-slate-800 opacity-75'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold uppercase tracking-wider text-[11px] text-[#5c5750] dark:text-slate-300">
                        Paso 2 — Registrar pago recibido
                      </span>
                      {etiquetaCuotaPaso2 && (
                        <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300 font-bold text-[10px]">
                          {etiquetaCuotaPaso2}
                        </span>
                      )}
                    </div>

                    {!planGuardado ? (
                      <p className="text-[#7d776f] dark:text-slate-400 italic">
                        Primero selecciona y guarda el tipo de cobro
                      </p>
                    ) : !proximoPago ? (
                      <p className="text-emerald-700 dark:text-emerald-300 font-semibold">
                        Esta expensa ya está pagada
                      </p>
                    ) : planGuardado.metodo === 'QR' ? (
                      <div className="space-y-3">
                        <p className="text-[#5c5750] dark:text-slate-300">
                          El pago por QR se registra en la ventana del QR de cobro
                        </p>
                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() =>
                              onAbrirQr({
                                ...expensa,
                                capitalPendiente: proximoPago.montoCapital,
                                moraCalculada: proximoPago.moraAsociada,
                                totalAdeudado: proximoPago.total,
                              })
                            }
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold cursor-pointer"
                          >
                            <QrCode className="w-4 h-4" />
                            Abrir QR de cobro
                          </button>
                        </div>
                      </div>
                    ) : (
                      <form onSubmit={handleRegistrarPago} className="space-y-3">
                        {planGuardado.metodo === 'TRANSFERENCIA' && planGuardado.cuenta && (
                          <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-700 text-[11px]">
                            <span className="text-[#7d776f] dark:text-slate-400">
                              Cuenta destino:{' '}
                            </span>
                            <span className="font-bold">
                              {planGuardado.cuenta.banco} — {planGuardado.cuenta.numeroCuenta}
                            </span>
                          </div>
                        )}

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 font-mono">
                          <div className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-700">
                            <span className="text-[10px] text-[#7d776f] block uppercase">
                              Monto a cobrar
                            </span>
                            <span className="font-bold">Bs. {proximoPago.montoCapital.toFixed(2)}</span>
                          </div>
                          <div className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-700">
                            <span className="text-[10px] text-[#7d776f] block uppercase">
                              Mora
                            </span>
                            <span className="font-bold">Bs. {proximoPago.moraAsociada.toFixed(2)}</span>
                          </div>
                          <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800">
                            <span className="text-[10px] text-emerald-800 dark:text-emerald-300 block uppercase font-bold">
                              Total a cobrar
                            </span>
                            <span className="font-black text-emerald-700 dark:text-emerald-400">
                              Bs. {proximoPago.total.toFixed(2)}
                            </span>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block font-bold text-[#262422] dark:text-white mb-1">
                              Persona que paga *
                            </label>
                            <select
                              value={idPersonaSeleccionada}
                              onChange={(e) =>
                                setIdPersonaSeleccionada(
                                  e.target.value === '' ? '' : Number(e.target.value)
                                )
                              }
                              className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-700 text-xs"
                            >
                              <option value="">Selecciona una persona</option>
                              {pagadores.map((p) => (
                                <option key={`pag-${p.idPersona}`} value={p.idPersona}>
                                  {p.nombre} ({p.rol})
                                </option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label className="block font-bold text-[#262422] dark:text-white mb-1">
                              Fecha de pago *
                            </label>
                            <input
                              type="date"
                              value={fechaPago}
                              onChange={(e) => setFechaPago(e.target.value)}
                              className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-700 font-mono text-xs"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block font-bold text-[#262422] dark:text-white mb-1">
                            N.º de comprobante (opcional)
                          </label>
                          <input
                            type="text"
                            maxLength={100}
                            value={nroComprobante}
                            onChange={(e) => setNroComprobante(e.target.value)}
                            placeholder="Número o referencia (4 a 100 caracteres)"
                            className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-700 font-mono text-xs"
                          />
                          {!comprobanteValido && (
                            <p className="text-[11px] text-rose-600 dark:text-rose-400 mt-1">
                              Si ingresas un N.º de comprobante debe tener entre 4 y 100 caracteres.
                            </p>
                          )}
                        </div>

                        {errorPago && (
                          <div className="p-2.5 rounded-xl bg-rose-100 dark:bg-rose-950/70 border border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200 flex items-center gap-1.5">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0 text-rose-600" />
                            <span>{errorPago}</span>
                          </div>
                        )}

                        {exitoPago && (
                          <div className="p-2.5 rounded-xl bg-emerald-100 dark:bg-emerald-950/70 border border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-600" />
                            <span>{exitoPago}</span>
                          </div>
                        )}

                        <div className="flex justify-end">
                          <button
                            type="submit"
                            disabled={Boolean(motivoDeshabilitadoPago)}
                            title={motivoDeshabilitadoPago || 'Registrar pago'}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {registrandoPago ? (
                              <>
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                <span>Registrando…</span>
                              </>
                            ) : (
                              <span>Registrar pago</span>
                            )}
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                  )}
                </>
              )}
            </>
          )}

          {/* Pie */}
          <div className="flex justify-end border-t border-[#cec8bc] dark:border-slate-800 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold text-[#5c5750] dark:text-slate-400 hover:bg-[#ded8cc] dark:hover:bg-slate-800 cursor-pointer"
            >
              Cerrar
            </button>
          </div>
        </div>
      </div>
    )
  }
)

CobrarExpensaModal.displayName = 'CobrarExpensaModal'
