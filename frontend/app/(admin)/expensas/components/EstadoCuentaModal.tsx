// frontend\app\(admin)\expensas\components\EstadoCuentaModal.tsx
'use client'

import React, { useState } from 'react'
import {
  FileText,
  X,
  Filter,
  CreditCard,
  Printer,
  AlertCircle
} from 'lucide-react'
import { apiFetch } from '@/lib/api'
import { fechaSolo } from '@/lib/fecha'

interface EstadoCuentaModalProps {
  isOpen: boolean
  onClose: () => void
  estadoCuentaData: any
  isLoadingEC: boolean
  filtroECEstado: string
  setFiltroECEstado: (val: string) => void
  filtroECPeriodo: string
  setFiltroECPeriodo: (val: string) => void
  filtroECDesde: string
  setFiltroECDesde: (val: string) => void
  filtroECHasta: string
  setFiltroECHasta: (val: string) => void
  selectedDeptoIdParaEstadoCuenta: number | null
  handleVerEstadoCuenta: (idDepto: number, filtrosOverride?: any) => Promise<void>
  personasList: Array<{ idPersona: number; nombres: string; apellidos: string; ciNit?: string }>
  onDataChanged: () => Promise<void>
  showToast: (msg: string) => void
}

export const EstadoCuentaModal: React.FC<EstadoCuentaModalProps> = React.memo(
  ({
    isOpen,
    onClose,
    estadoCuentaData,
    isLoadingEC,
    filtroECEstado,
    setFiltroECEstado,
    filtroECPeriodo,
    setFiltroECPeriodo,
    filtroECDesde,
    setFiltroECDesde,
    filtroECHasta,
    setFiltroECHasta,
    selectedDeptoIdParaEstadoCuenta,
    handleVerEstadoCuenta,
    personasList,
    onDataChanged,
    showToast
  }) => {
    // Estado local para Anulación de Pago
    const [pagoAAnular, setPagoAAnular] = useState<any | null>(null)
    const [motivoAnulacionInput, setMotivoAnulacionInput] = useState<string>('')
    const [isSubmittingAnulacion, setIsSubmittingAnulacion] = useState<boolean>(false)
    const [anulacionError, setAnulacionError] = useState<string | null>(null)

    // Estado local para Corrección de Pago
    const [pagoACorregir, setPagoACorregir] = useState<any | null>(null)
    const [corregirMontoInput, setCorregirMontoInput] = useState<number>(0)
    const [corregirMetodoInput, setCorregirMetodoInput] = useState<string>('Transferencia')
    const [corregirIdPersonaInput, setCorregirIdPersonaInput] = useState<number | ''>('')
    const [corregirMotivoInput, setCorregirMotivoInput] = useState<string>('')
    const [isSubmittingCorregir, setIsSubmittingCorregir] = useState<boolean>(false)
    const [corregirError, setCorregirError] = useState<string | null>(null)

    if (!isOpen || !estadoCuentaData) return null

    // Handler para anular pago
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
          body: JSON.stringify({ motivo })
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

        if (selectedDeptoIdParaEstadoCuenta) {
          await handleVerEstadoCuenta(selectedDeptoIdParaEstadoCuenta)
        }
        await onDataChanged()
      } catch (err: any) {
        setAnulacionError(err?.message || 'Error de conexión al anular el pago')
      } finally {
        setIsSubmittingAnulacion(false)
      }
    }

    // Handler para corregir pago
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

        if (selectedDeptoIdParaEstadoCuenta) {
          await handleVerEstadoCuenta(selectedDeptoIdParaEstadoCuenta)
        }
        await onDataChanged()
      } catch (err: any) {
        setCorregirError(err?.message || 'Error de conexión al corregir el pago')
      } finally {
        setIsSubmittingCorregir(false)
      }
    }

    return (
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
              onClick={onClose}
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
              className={`p-3.5 rounded-2xl text-center border ${
                (estadoCuentaData.resumen?.saldoPendienteTotal || 0) > 0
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
                              className={`inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-extrabold ${
                                esObligacion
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
                              className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                                mov.estado === 'Pagado'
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
              onClick={onClose}
              className="px-5 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold transition-all shadow-md cursor-pointer"
            >
              Cerrar
            </button>
          </div>
        </div>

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
      </div>
    )
  }
)

EstadoCuentaModal.displayName = 'EstadoCuentaModal'
