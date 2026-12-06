// frontend\app\(admin)\flujo-caja\components\FlujoCajaView.tsx
import React from 'react'
import { Wallet, Landmark, Plus, ArrowUpRight, ArrowDownLeft, Search, Download, CreditCard, BarChart3, PieChart, LineChart, Sliders, RefreshCw, TrendingUp, TrendingDown, CheckCircle2, Scale, Calendar, Loader2, Trash2, Edit2, Eye, Layers, X, AlertCircle, AlertTriangle, RotateCcw } from 'lucide-react'
import { fechaSolo } from '@/lib/fecha'
import { useFlujoCaja } from '../hooks/useFlujoCaja'
import { useCalculosFinancieros } from '../hooks/useCalculosFinancieros'
import { Modals } from './Modals'

export function FlujoCajaView() {
  const hook = useFlujoCaja()
  const {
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
  } = hook

  const calculos = useCalculosFinancieros(
    movimientosCaja, movimientosBanco, cuentasBancarias, cuentaSeleccionadaId,
    saldoCuentaSeleccionada, saldoCajaResumen, filtroPeriodoCaja, filtroPeriodoGrafico,
    selectedMesIndex, simulacionMorosidad, simulacionGastoExtra
  )

  const {
    datosFiltradosFlujo, totalIngresosFlujo, totalEgresosFlujo, flujoNetoTotalFlujo,
    saldoFinalPeriodoFlujo, mesSeleccionadoFlujo, ingresosSimulados, egresosSimulados,
    flujoNetoSimulado, maxIngresoEgreso, categoriasGastoReactivo, curvaLiquidezReactiva,
    movimientosCajaFiltrados, movimientosBancoFiltrados, totalesCajaReactivos,
    totalesBancosReactivos, totalesConsolidados
  } = calculos

  const handleExportFlujoCSV = () => {
    if (datosFiltradosFlujo.length === 0) { showNotification('error', 'Sin datos para exportar'); return }
    const headers = 'Mes,Saldo Inicial,Ingresos Ordinarios,Ingresos Extra,Total Ingresos,Egresos Operativos,Mantenimiento,Administrativo,Total Egresos,Flujo Neto,Saldo Final\n'
    const rows = datosFiltradosFlujo.map(d => `"${d.mes}",${d.saldoInicial},${d.ingresosOrdinarios},${d.ingresosExtraordinarios},${d.totalIngresos},${d.egresosOperativos},${d.egresosMantenimiento},${d.egresosAdministrativos},${d.totalEgresos},${d.flujoNeto},${d.saldoFinal}`).join('\n')
    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', `flujo_caja_edificio_xyz_${filtroPeriodoGrafico}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const handleExportCSVCaja = () => {
    if (movimientosCajaFiltrados.length === 0) { showNotification('error', 'No hay movimientos de caja para exportar.'); return }
    const headers = ['Tipo', 'Fecha', 'Concepto', 'Registrado Por', 'Monto (Bs.)', 'Estado']
    const rows = movimientosCajaFiltrados.map(m => [m.tipo, fechaSolo(m.fecha), `"${m.concepto.replace(/"/g, '""')}"`, `"${m.usuarioRegistro?.nombreUsuario || 'Sistema'}"`, Number(m.monto).toFixed(2), m.anulado ? 'Anulado' : 'Vigente'])
    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n')
    const encodedUri = encodeURI(csvContent)
    const link = document.createElement('a')
    link.setAttribute('href', encodedUri)
    link.setAttribute('download', `caja_chica_${filtroPeriodoCaja}_${new Date().toISOString().slice(0, 10)}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    showNotification('success', 'Reporte CSV de Caja Chica descargado correctamente.')
  }

  const handleExportCSVBancos = () => {
    if (movimientosBancoFiltrados.length === 0) { showNotification('error', 'No hay movimientos para exportar.'); return }
    const cuentaActual = cuentasBancarias.find(c => c.idCuenta === cuentaSeleccionadaId)
    const headers = ['Entidad', 'Cuenta', 'Tipo', 'Fecha', 'Referencia', 'Concepto', 'Monto (Bs.)', 'Estado Conciliacion']
    const rows = movimientosBancoFiltrados.map(mb => [`"${cuentaActual?.banco || ''}"`, `"${cuentaActual?.numeroCuenta || ''}"`, mb.tipo, fechaSolo(mb.fecha), `"${mb.referencia || 'S/R'}"`, `"${mb.concepto.replace(/"/g, '""')}"`, Number(mb.monto).toFixed(2), mb.estadoConciliacion])
    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n')
    const encodedUri = encodeURI(csvContent)
    const link = document.createElement('a')
    link.setAttribute('href', encodedUri)
    link.setAttribute('download', `extracto_cuenta_${cuentaSeleccionadaId || 'institucional'}_${new Date().toISOString().slice(0, 10)}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    showNotification('success', 'Extracto de cuenta exportado a CSV exitosamente.')
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 animate-in fade-in duration-300">
      {feedbackMsg && (
        <div className={`p-4 rounded-2xl flex items-center justify-between gap-3 shadow-lg border animate-in slide-in-from-top-2 duration-300 ${feedbackMsg.type === 'success' ? 'bg-emerald-100 border-emerald-300 text-emerald-900 dark:bg-emerald-950/80 dark:border-emerald-800 dark:text-emerald-200' : 'bg-rose-100 border-rose-300 text-rose-900 dark:bg-rose-950/80 dark:border-rose-800 dark:text-rose-200'}`}>
          <div className="flex items-center gap-2.5 text-xs sm:text-sm font-semibold">
            {feedbackMsg.type === 'success' ? <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" /> : <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />}
            <span>{feedbackMsg.text}</span>
          </div>
          <button onClick={() => showNotification('success', '')} className="text-xs p-1 opacity-70 hover:opacity-100 cursor-pointer"><X className="w-4 h-4" /></button>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#cec8bc] dark:border-slate-800">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-800 dark:text-blue-400 text-xs font-semibold mb-2"><Scale className="w-3.5 h-3.5" />Tesorería y Flujo Financiero</div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#262422] dark:text-white">Flujo de Caja y Cuentas</h1>
          <p className="text-xs sm:text-sm text-[#66615b] dark:text-slate-400 mt-1">Gestión de disponibilidad líquida, arqueos de caja chica física y movimientos de cuentas.</p>
        </div>
        <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2 w-full sm:w-auto">
          <button type="button" disabled={loading} onClick={() => fetchData(true)} className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#dfd9ce] hover:bg-[#d5cfc2] dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-bold transition-all cursor-pointer border border-[#cec8bc] dark:border-slate-700 disabled:opacity-60">
            <RefreshCw className={`w-3.5 h-3.5 text-blue-600 ${loading ? 'animate-spin' : ''}`} /><span>{loading ? 'Actualizando...' : 'Sincronizar'}</span>
          </button>
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#dfd9ce] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 overflow-x-auto no-scrollbar">
            {['caja', 'bancos', 'graficos', 'simulador'].map(t => (
              <button key={t} type="button" onClick={() => setTabActiva(t as any)} className={`flex items-center gap-1.5 px-3 py-1.5 sm:py-2 rounded-lg text-xs font-bold transition-all cursor-pointer shrink-0 whitespace-nowrap ${tabActiva === t ? 'bg-blue-700 text-white shadow-xs' : 'text-[#5c5750] dark:text-slate-400 hover:text-[#262422] dark:hover:text-white'}`}>
                {t === 'caja' && <Wallet className="w-3.5 h-3.5" />}{t === 'caja' && 'Caja Chica'}
                {t === 'bancos' && <Landmark className="w-3.5 h-3.5" />}{t === 'bancos' && 'Cuentas'}
                {t === 'graficos' && <BarChart3 className="w-3.5 h-3.5" />}{t === 'graficos' && 'Gráficos'}
                {t === 'simulador' && <Sliders className="w-3.5 h-3.5 text-amber-500" />}{t === 'simulador' && 'Simulador'}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-5 rounded-3xl bg-gradient-to-r from-blue-900/10 via-[#dfd9ce] to-emerald-900/10 dark:from-slate-900 dark:via-slate-900 dark:to-slate-900 border border-[#cec8bc] dark:border-slate-800 shadow-sm">
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs font-bold text-[#66615b] dark:text-slate-400"><span>Ingresos Totales Consolidados</span><span className="p-1.5 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400"><TrendingUp className="w-4 h-4" /></span></div>
          <div className="text-2xl font-black text-emerald-800 dark:text-emerald-400 font-mono">Bs. {totalesConsolidados.totalIngresos.toLocaleString('es-BO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
          <div className="text-[11px] text-[#7d776f]">Caja: Bs. {totalesCajaReactivos.totalIngresos.toFixed(2)} &bull; Cuentas: Bs. {totalesBancosReactivos.totalDepositosConsolidado.toFixed(2)}</div>
        </div>
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs font-bold text-[#66615b] dark:text-slate-400"><span>Egresos Totales Consolidados</span><span className="p-1.5 rounded-lg bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400"><TrendingDown className="w-4 h-4" /></span></div>
          <div className="text-2xl font-black text-rose-800 dark:text-rose-400 font-mono">Bs. {totalesConsolidados.totalEgresos.toLocaleString('es-BO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
          <div className="text-[11px] text-[#7d776f]">Caja: Bs. {totalesCajaReactivos.totalEgresos.toFixed(2)} &bull; Cuentas: Bs. {totalesBancosReactivos.totalRetirosConsolidado.toFixed(2)}</div>
        </div>
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs font-bold text-[#66615b] dark:text-slate-400"><span>Disponible Actual Consolidado</span><span className="p-1.5 rounded-lg bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400"><Wallet className="w-4 h-4" /></span></div>
          <div className="text-2xl font-black text-blue-800 dark:text-blue-400 font-mono">Bs. {totalesConsolidados.disponibleTotal.toLocaleString('es-BO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
          <div className="text-[11px] text-[#7d776f] flex items-center justify-between"><span>Caja Física: Bs. {totalesCajaReactivos.saldoDisponibleActual.toFixed(2)}</span><span>En Cuentas: Bs. {totalesBancosReactivos.saldoConsolidado.toFixed(2)}</span></div>
        </div>
      </div>

      {apiError && !loading && movimientosCaja.length === 0 && cuentasBancarias.length === 0 ? (
        <div className="p-8 sm:p-12 text-center rounded-2xl bg-amber-500/5 dark:bg-amber-950/20 border border-amber-500/20 max-w-xl mx-auto space-y-4 shadow-sm">
          <div className="w-12 h-12 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto"><AlertTriangle className="w-6 h-6" /></div>
          <div><h3 className="text-base font-bold text-slate-900 dark:text-white">Servicio de Caja y Cuentas no disponible</h3><p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{apiError}</p></div>
          <button onClick={() => fetchData(true)} className="inline-flex items-center gap-2 px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-sm font-semibold transition-colors cursor-pointer shadow-md shadow-amber-600/20"><RotateCcw className="w-4 h-4" /><span>Reintentar</span></button>
        </div>
      ) : (
        <>
          {tabActiva === 'caja' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                {[
                  { label: 'Saldo Inicial', value: totalesCajaReactivos.saldoInicial.toFixed(2), sub: 'Apertura de período', icon: Layers, color: 'text-blue-600' },
                  { label: 'Total Ingresos', value: totalesCajaReactivos.totalIngresos.toFixed(2), sub: 'Efectivo ingresado', icon: ArrowDownLeft, color: 'text-emerald-600' },
                  { label: 'Total Egresos', value: totalesCajaReactivos.totalEgresos.toFixed(2), sub: 'Gastos menores en efectivo', icon: ArrowUpRight, color: 'text-rose-600' },
                  { label: 'Disponible Actual', value: totalesCajaReactivos.saldoDisponibleActual.toFixed(2), sub: 'En caja física', icon: Wallet, color: totalesCajaReactivos.saldoDisponibleActual >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400' }
                ].map((kpi, i) => (
                  <div key={i} className="p-5 rounded-2xl bg-white/70 dark:bg-slate-900/70 border border-[#cec8bc] dark:border-slate-800 shadow-sm space-y-1">
                    <div className="flex items-center justify-between text-xs font-semibold text-[#7d776f] dark:text-slate-400"><span>{kpi.label}</span><kpi.icon className={`w-4 h-4 ${kpi.color}`} /></div>
                    <div className={`text-xl sm:text-2xl font-black font-mono ${kpi.color}`}>Bs. {kpi.value}</div>
                    <div className="text-[11px] text-[#7d776f]">{kpi.sub}</div>
                  </div>
                ))}
              </div>
              <div className="p-4 rounded-2xl bg-white/70 dark:bg-slate-900/70 border border-[#cec8bc] dark:border-slate-800 shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <div className="flex items-center gap-1 p-1 rounded-xl bg-[#dfd9ce] dark:bg-slate-950 border border-[#cec8bc] dark:border-slate-800">
                    {(['Todos', 'Ingreso', 'Egreso'] as const).map(t => <button key={t} type="button" onClick={() => setFiltroTipoCaja(t)} className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${filtroTipoCaja === t ? 'bg-blue-700 text-white' : 'text-[#5c5750] dark:text-slate-400'}`}>{t}</button>)}
                  </div>
                  <div className="flex items-center gap-1 text-xs">
                    {(['todos', 'mes_actual', 'mes_anterior'] as const).map(p => <button key={p} type="button" onClick={() => setFiltroPeriodoCaja(p)} className={`px-2.5 py-1 rounded-md text-[11px] font-bold cursor-pointer ${filtroPeriodoCaja === p ? 'bg-blue-100 text-blue-900 dark:bg-blue-950 dark:text-blue-300 border border-blue-300' : 'text-[#7d776f]'}`}>{p === 'todos' ? 'Histórico' : p === 'mes_actual' ? 'Mes Actual' : 'Mes Anterior'}</button>)}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="relative flex-1 sm:w-64"><Search className="w-4 h-4 text-[#7d776f] absolute left-3 top-1/2 -translate-y-1/2" /><input type="text" placeholder="Buscar por concepto o usuario..." value={searchCaja} onChange={e => setSearchCaja(e.target.value)} className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-[#dfd9ce] dark:bg-slate-950 border border-[#cec8bc] dark:border-slate-800 text-xs" /></div>
                  <button type="button" onClick={handleExportCSVCaja} className="px-3 py-2 bg-[#dfd9ce] hover:bg-[#d5cfc2] dark:bg-slate-800 dark:hover:bg-slate-700 text-[#262422] dark:text-white rounded-xl text-xs font-bold flex items-center gap-1.5 border border-[#cec8bc] dark:border-slate-700 shadow-xs cursor-pointer shrink-0"><Download className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" /><span>Descargar CSV</span></button>
                  {puedeEscribirCaja && <button type="button" onClick={() => { setFormCajaError(null); setIsModalCajaOpen(true) }} className="px-3.5 py-2 bg-blue-700 hover:bg-blue-600 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md cursor-pointer shrink-0"><Plus className="w-4 h-4" /><span>Movimiento de Caja</span></button>}
                </div>
              </div>
              <div className="rounded-2xl border border-[#cec8bc] dark:border-slate-800 bg-white/70 dark:bg-slate-900/70 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead><tr className="border-b border-[#cec8bc] dark:border-slate-800 bg-[#e3ded4] dark:bg-slate-950/60 font-bold uppercase text-[11px] text-[#5c5750]"><th className="py-3 px-4">Tipo</th><th className="py-3 px-4">Fecha</th><th className="py-3 px-4">Concepto / Detalle</th><th className="py-3 px-4">Registrado Por</th><th className="py-3 px-4">Monto (Bs.)</th><th className="py-3 px-4">Estado</th>{puedeEscribirCaja && <th className="py-3 px-4 text-right">Acciones</th>}</tr></thead>
                    <tbody className="divide-y divide-[#cec8bc]/60 dark:divide-slate-800">
                      {loading ? <tr><td colSpan={puedeEscribirCaja ? 7 : 6} className="py-8 text-center text-[#7d776f]"><Loader2 className="w-5 h-5 animate-spin mx-auto text-blue-700" /></td></tr> : movimientosCajaFiltrados.length === 0 ? <tr><td colSpan={puedeEscribirCaja ? 7 : 6} className="py-8 text-center text-[#7d776f]">No hay movimientos de caja registrados para este período.</td></tr> : movimientosCajaFiltrados.map(m => {
                        const esIngreso = m.tipo === 'Ingreso'
                        return <tr key={`caja-${m.idMovimientoCaja}`} className={`hover:bg-[#e6e1d6]/50 dark:hover:bg-slate-800/40 transition-colors ${m.anulado ? 'opacity-50 line-through' : ''}`}>
                          <td className="py-3 px-4"><span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-bold text-[10px] ${esIngreso ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-rose-100 text-rose-900 dark:bg-rose-950 dark:text-rose-300'}`}>{esIngreso ? <ArrowDownLeft className="w-3 h-3" /> : <ArrowUpRight className="w-3 h-3" />}{m.tipo}</span></td>
                          <td className="py-3 px-4 font-mono">{fechaSolo(m.fecha)}</td>
                          <td className="py-3 px-4 font-medium max-w-xs" title={m.concepto}><div>{m.concepto}</div>{m.anulado && m.motivoAnulacion && <span className="block text-[10px] text-rose-600 no-underline font-normal mt-0.5">Motivo anulación: {m.motivoAnulacion}</span>}</td>
                          <td className="py-3 px-4 text-[#7d776f]">{m.usuarioRegistro?.nombreUsuario || 'Sistema'}</td>
                          <td className={`py-3 px-4 font-mono font-bold ${esIngreso ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}`}>{esIngreso ? '+' : '-'} Bs. {Number(m.monto).toFixed(2)}</td>
                          <td className="py-3 px-4">{m.anulado ? <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-900 border border-rose-200">Anulado</span> : <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-900 border border-emerald-200">Vigente</span>}</td>
                          {puedeEscribirCaja && <td className="py-3 px-4 text-right">{!m.anulado && <button type="button" onClick={() => { setMovimientoParaAnular(m); setMotivoAnulacion(''); setModalAnulacionError(null) }} className="p-1.5 rounded-lg text-rose-700 hover:bg-rose-100 dark:hover:bg-slate-800 transition-colors cursor-pointer" title="Anular con motivo obligatorio"><Trash2 className="w-4 h-4" /></button>}</td>}
                        </tr>
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {tabActiva === 'bancos' && (
            <div className="space-y-6">
              <div className="p-5 rounded-2xl bg-white/70 dark:bg-slate-900/70 border border-[#cec8bc] dark:border-slate-800 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div><div className="text-xs font-semibold text-[#7d776f]">Saldo de Cuentas Consolidado</div><div className="text-2xl sm:text-3xl font-black text-blue-700 dark:text-blue-400 font-mono mt-1">Bs. {totalesBancosReactivos.saldoConsolidado.toFixed(2)}</div><div className="text-xs text-[#5c5750] mt-0.5">Total en {cuentasBancarias.length} cuenta(s) institucional(es)</div></div>
                {puedeEscribirCuentas && <div className="flex gap-2"><button type="button" onClick={() => { setCuentaEnEdicion(null); setFormCuentaBanco(''); setFormCuentaNumero(''); setFormCuentaTipo('Corriente'); setFormCuentaSaldoInicial(0); setFormCuentaError(null); setIsModalCuentaOpen(true) }} className="px-3.5 py-2 rounded-xl bg-blue-700 hover:bg-blue-600 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm cursor-pointer"><Plus className="w-4 h-4" /><span>Nueva Cuenta</span></button></div>}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {cuentasBancarias.length === 0 ? <div className="col-span-full p-8 text-center rounded-2xl bg-white/50 border border-[#cec8bc] dark:border-slate-800 text-xs text-[#7d776f]">No existen cuentas registradas en el sistema.</div> : cuentasBancarias.map(cuenta => {
                  const isSelected = cuenta.idCuenta === cuentaSeleccionadaId
                  return <div key={`cuenta-${cuenta.idCuenta}`} onClick={() => setCuentaSeleccionadaId(cuenta.idCuenta)} className={`p-5 rounded-2xl border transition-all cursor-pointer space-y-2 ${isSelected ? 'bg-blue-50/50 dark:bg-blue-950/20 border-blue-500 shadow-md ring-2 ring-blue-500/20' : 'bg-white/70 dark:bg-slate-900/70 border-[#cec8bc] dark:border-slate-800 hover:border-blue-300'}`}>
                    <div className="flex items-center justify-between"><span className="font-extrabold text-sm text-[#262422] dark:text-white flex items-center gap-2"><Landmark className="w-4 h-4 text-blue-600" />{cuenta.banco}</span><span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-900 dark:bg-blue-900 dark:text-blue-200">{cuenta.tipoCuenta || 'Corriente'}</span></div>
                    <div className="text-xs font-mono text-[#7d776f]">Nro: {cuenta.numeroCuenta}</div>
                    <div className="flex justify-between items-center pt-2 border-t border-[#cec8bc]/50 text-xs"><span className="font-semibold text-[#5c5750]">Saldo Actual:</span><span className="font-mono font-bold text-base text-emerald-700 dark:text-emerald-400">Bs. {Number(cuenta.saldoActual || 0).toFixed(2)}</span></div>
                    {puedeEscribirCuentas && <div className="flex justify-end pt-1"><button type="button" onClick={e => { e.stopPropagation(); setCuentaEnEdicion(cuenta); setFormCuentaBanco(cuenta.banco); setFormCuentaNumero(cuenta.numeroCuenta); setFormCuentaTipo(cuenta.tipoCuenta || 'Corriente'); setFormCuentaSaldoInicial(cuenta.saldoInicial); setFormCuentaError(null); setIsModalCuentaOpen(true) }} className="text-xs text-blue-700 hover:underline flex items-center gap-1 font-semibold"><Edit2 className="w-3 h-3" /> Editar</button></div>}
                  </div>
                })}
              </div>
              {cuentaSeleccionadaId && (
                <div className="space-y-4 pt-4 border-t border-[#cec8bc] dark:border-slate-800">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-2xl bg-white/70 dark:bg-slate-900/70 border border-[#cec8bc] dark:border-slate-800 text-xs shadow-sm">
                    <div><span className="text-[#7d776f] font-semibold text-[11px] block">Saldo Inicial Período</span><div className="text-base sm:text-lg font-black font-mono text-slate-800 dark:text-slate-200 mt-0.5">Bs. {totalesBancosReactivos.cuentaActiva.saldoInicial.toFixed(2)}</div></div>
                    <div><span className="text-emerald-700 dark:text-emerald-400 font-semibold text-[11px] block">Depósitos (Abonos)</span><div className="text-base sm:text-lg font-black font-mono text-emerald-700 dark:text-emerald-400 mt-0.5">+ Bs. {totalesBancosReactivos.cuentaActiva.totalDepositos.toFixed(2)}</div></div>
                    <div><span className="text-rose-700 dark:text-rose-400 font-semibold text-[11px] block">Retiros (Cargos)</span><div className="text-base sm:text-lg font-black font-mono text-rose-700 dark:text-rose-400 mt-0.5">- Bs. {totalesBancosReactivos.cuentaActiva.totalRetiros.toFixed(2)}</div></div>
                    <div><span className="text-blue-700 dark:text-blue-400 font-semibold text-[11px] block">Disponible Cuenta</span><div className="text-base sm:text-lg font-black font-mono text-blue-700 dark:text-blue-400 mt-0.5">Bs. {totalesBancosReactivos.cuentaActiva.saldoDisponible.toFixed(2)}</div></div>
                  </div>
                  <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
                    <div><h3 className="text-base font-extrabold text-[#262422] dark:text-white flex items-center gap-2"><CreditCard className="w-4 h-4 text-blue-600" />Movimientos del Extracto de Cuenta</h3><p className="text-xs text-[#7d776f]">Cuenta: {cuentasBancarias.find(c => c.idCuenta === cuentaSeleccionadaId)?.banco} - {cuentasBancarias.find(c => c.idCuenta === cuentaSeleccionadaId)?.numeroCuenta}</p></div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <div className="flex items-center gap-1 p-1 rounded-xl bg-[#dfd9ce] dark:bg-slate-950 border border-[#cec8bc] dark:border-slate-800 text-xs">{(['Todos', 'Deposito', 'Retiro'] as const).map(t => <button key={t} type="button" onClick={() => setFiltroTipoBanco(t)} className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer ${filtroTipoBanco === t ? 'bg-blue-700 text-white' : 'text-[#5c5750]'}`}>{t}</button>)}</div>
                      <div className="flex items-center gap-1 p-1 rounded-xl bg-[#dfd9ce] dark:bg-slate-950 border border-[#cec8bc] dark:border-slate-800 text-xs">{(['Todos', 'Pendiente', 'Conciliado', 'Discrepancia'] as const).map(st => <button key={st} type="button" onClick={() => setFiltroEstadoBanco(st)} className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer ${filtroEstadoBanco === st ? 'bg-blue-700 text-white' : 'text-[#5c5750]'}`}>{st}</button>)}</div>
                      <button type="button" onClick={handleExportCSVBancos} className="px-3 py-1.5 bg-[#dfd9ce] hover:bg-[#d5cfc2] dark:bg-slate-800 dark:hover:bg-slate-700 text-[#262422] dark:text-white rounded-xl text-xs font-bold flex items-center gap-1.5 border border-[#cec8bc] dark:border-slate-700 shadow-xs cursor-pointer"><Download className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" /><span>Descargar CSV</span></button>
                      {puedeEscribirMovimientos && <button type="button" onClick={() => { setMovBancoEnEdicion(null); setFormMovBancoCuentaId(cuentaSeleccionadaId); setFormMovBancoTipo('Deposito'); setFormMovBancoMonto(''); setFormMovBancoConcepto(''); setFormMovBancoReferencia(''); setFormMovBancoFecha(fechaSolo(new Date())); setFormMovBancoError(null); setIsModalMovBancoOpen(true) }} className="px-3 py-1.5 rounded-xl bg-blue-700 hover:bg-blue-600 text-white text-xs font-bold flex items-center gap-1 shadow-sm cursor-pointer"><Plus className="w-3.5 h-3.5" /><span>Registrar Movimiento</span></button>}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-[#cec8bc] dark:border-slate-800 bg-white/70 dark:bg-slate-900/70 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead><tr className="border-b border-[#cec8bc] dark:border-slate-800 bg-[#e3ded4] dark:bg-slate-950/60 font-bold uppercase text-[11px] text-[#5c5750]"><th className="py-3 px-4">Tipo</th><th className="py-3 px-4">Fecha</th><th className="py-3 px-4">Referencia</th><th className="py-3 px-4">Concepto</th><th className="py-3 px-4">Monto (Bs.)</th><th className="py-3 px-4">Estado</th><th className="py-3 px-4 text-right">Acciones</th></tr></thead>
                        <tbody className="divide-y divide-[#cec8bc]/60 dark:divide-slate-800">
                          {loadingMovBancos ? <tr><td colSpan={7} className="py-8 text-center text-[#7d776f]"><Loader2 className="w-5 h-5 animate-spin mx-auto text-blue-700" /></td></tr> : movimientosBancoFiltrados.length === 0 ? <tr><td colSpan={7} className="py-8 text-center text-[#7d776f]">No hay movimientos registrados para esta cuenta y filtros.</td></tr> : movimientosBancoFiltrados.map(mb => {
                            const esDeposito = mb.tipo === 'Deposito'
                            const yaConciliado = mb.estadoConciliacion === 'Conciliado'
                            return <tr key={`mov-banco-${mb.idMovBancario}`} className="hover:bg-[#e6e1d6]/50 transition-colors">
                              <td className="py-3 px-4"><span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-bold text-[10px] ${esDeposito ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-rose-100 text-rose-900 dark:bg-rose-950 dark:text-rose-300'}`}>{esDeposito ? <ArrowDownLeft className="w-3 h-3" /> : <ArrowUpRight className="w-3 h-3" />}{mb.tipo}</span></td>
                              <td className="py-3 px-4 font-mono">{fechaSolo(mb.fecha)}</td>
                              <td className="py-3 px-4 font-mono text-[#5c5750]">{mb.referencia || 'S/R'}</td>
                              <td className="py-3 px-4 font-medium max-w-xs truncate" title={mb.concepto}>{mb.concepto}</td>
                              <td className={`py-3 px-4 font-mono font-bold ${esDeposito ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}`}>{esDeposito ? '+' : '-'} Bs. {Number(mb.monto).toFixed(2)}</td>
                              <td className="py-3 px-4"><span className={`px-2 py-0.5 rounded text-[10px] font-bold ${mb.estadoConciliacion === 'Conciliado' ? 'bg-emerald-100 text-emerald-900 border border-emerald-300' : mb.estadoConciliacion === 'Discrepancia' ? 'bg-amber-100 text-amber-900 border border-amber-300' : 'bg-slate-100 text-slate-800 border border-slate-300'}`}>{mb.estadoConciliacion}</span></td>
                              <td className="py-3 px-4 text-right">
                                <div className="inline-flex items-center gap-1">
                                  <button type="button" onClick={() => handleVerDetalleMovBanco(mb.idMovBancario)} className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer" title="Ver detalle del movimiento"><Eye className="w-3.5 h-3.5" /></button>
                                  {puedeEscribirMovimientos && (!yaConciliado ? <button type="button" onClick={() => { setMovBancoEnEdicion(mb); setFormMovBancoCuentaId(mb.idCuenta); setFormMovBancoTipo(mb.tipo); setFormMovBancoMonto(mb.monto); setFormMovBancoConcepto(mb.concepto); setFormMovBancoReferencia(mb.referencia || ''); setFormMovBancoFecha(fechaSolo(mb.fecha)); setFormMovBancoError(null); setIsModalMovBancoOpen(true) }} className="p-1.5 rounded-lg text-blue-700 hover:bg-blue-100 transition-colors cursor-pointer" title="Editar movimiento"><Edit2 className="w-3.5 h-3.5" /></button> : <span className="text-[10px] text-slate-400 italic">Conciliado</span>)}
                                </div>
                              </td>
                            </tr>
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {tabActiva === 'graficos' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-white/70 dark:bg-slate-900/70 border border-[#cec8bc] dark:border-slate-800 shadow-sm">
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => setVistaGraficoSub('graficos')} className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${vistaGraficoSub === 'graficos' ? 'bg-blue-700 text-white shadow-sm' : 'bg-[#dfd9ce] dark:bg-slate-800 text-[#5c5750] dark:text-slate-400'}`}><BarChart3 className="w-4 h-4" /><span>Vista Gráfica Interactiva</span></button>
                  <button type="button" onClick={() => setVistaGraficoSub('tabla')} className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${vistaGraficoSub === 'tabla' ? 'bg-blue-700 text-white shadow-sm' : 'bg-[#dfd9ce] dark:bg-slate-800 text-[#5c5750] dark:text-slate-400'}`}><Layers className="w-4 h-4" /><span>Planilla Mensual Desglosada</span></button>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center gap-1.5 bg-[#dfd9ce] dark:bg-slate-900 px-3 py-1.5 rounded-xl border border-[#cec8bc] dark:border-slate-700 text-xs"><Calendar className="w-3.5 h-3.5 text-[#7d776f]" /><select value={filtroPeriodoGrafico} onChange={e => setFiltroPeriodoGrafico(e.target.value as any)} className="bg-transparent text-[#262422] dark:text-white font-bold focus:outline-none cursor-pointer"><option value="todos">Año Completo (2026)</option><option value="q1">1° Trimestre (Ene - Mar)</option><option value="q2">2° Trimestre (Abr - Jun)</option><option value="q3">3° Trimestre (Jul - Sep)</option><option value="q4">4° Trimestre (Oct - Dic)</option></select></div>
                  <button type="button" onClick={handleExportFlujoCSV} className="inline-flex items-center gap-2 px-3.5 py-2 bg-emerald-700 hover:bg-emerald-600 active:bg-emerald-800 text-white text-xs font-bold rounded-xl shadow-sm transition-all cursor-pointer"><Download className="w-4 h-4" /><span>Descargar CSV</span></button>
                </div>
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                {[
                  { label: 'Ingresos Totales', value: totalIngresosFlujo.toLocaleString('es-BO', { minimumFractionDigits: 2 }), sub: `Expensas + Agua + Extras (${datosFiltradosFlujo.length} meses)`, icon: TrendingUp, color: 'text-emerald-800 dark:text-emerald-400', bg: 'bg-emerald-100 dark:bg-emerald-950/60' },
                  { label: 'Egresos Totales', value: totalEgresosFlujo.toLocaleString('es-BO', { minimumFractionDigits: 2 }), sub: 'Servicios + Mantenimiento + Gastos', icon: TrendingDown, color: 'text-rose-800 dark:text-rose-400', bg: 'bg-rose-100 dark:bg-rose-950/60' },
                  { label: 'Flujo Neto (Superávit)', value: `${flujoNetoTotalFlujo >= 0 ? '+' : ''}Bs. ${flujoNetoTotalFlujo.toLocaleString('es-BO', { minimumFractionDigits: 2 })}`, sub: `Margen operativo: ${totalIngresosFlujo > 0 ? ((flujoNetoTotalFlujo / totalIngresosFlujo) * 100).toFixed(1) : 0}%`, icon: Scale, color: flujoNetoTotalFlujo >= 0 ? 'text-emerald-800 dark:text-emerald-400' : 'text-rose-800 dark:text-rose-400', bg: 'bg-blue-100 dark:bg-blue-950/60' },
                  { label: 'Fondo de Reserva', value: saldoFinalPeriodoFlujo.toLocaleString('es-BO', { minimumFractionDigits: 2 }), sub: 'Disponibilidad Proyectada', icon: Wallet, color: 'text-purple-800 dark:text-purple-300', bg: 'bg-purple-100 dark:bg-purple-950/60' }
                ].map((kpi, i) => (
                  <div key={i} className="p-4 sm:p-5 rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 shadow-xs">
                    <div className="flex items-center justify-between text-xs font-bold text-[#66615b] dark:text-slate-400 mb-1"><span>{kpi.label}</span><span className={`p-1.5 rounded-lg ${kpi.bg} ${kpi.color}`}><kpi.icon className="w-4 h-4" /></span></div>
                    <div className={`text-xl sm:text-2xl font-extrabold font-mono ${kpi.color}`}>Bs. {kpi.value}</div>
                    <div className="text-[11px] text-[#7d776f] dark:text-slate-500 mt-1">{kpi.sub}</div>
                  </div>
                ))}
              </div>
              {vistaGraficoSub === 'graficos' && (
                <div className="space-y-6">
                  <div className="p-5 sm:p-6 rounded-3xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 shadow-sm space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#cec8bc] dark:border-slate-800 pb-3">
                      <div><h2 className="text-base sm:text-lg font-extrabold text-[#262422] dark:text-white flex items-center gap-2"><BarChart3 className="w-5 h-5 text-blue-700 dark:text-blue-400" />Evolución Mensual: Ingresos vs. Egresos (2026)</h2><p className="text-xs text-[#7d776f] dark:text-slate-400">Haga clic en cualquier mes para ver el desglose en el panel inferior.</p></div>
                      <div className="flex items-center gap-4 text-xs font-bold"><div className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400"><span className="w-3 h-3 rounded-md bg-emerald-600 inline-block" /><span>Ingresos</span></div><div className="flex items-center gap-1.5 text-rose-700 dark:text-rose-400"><span className="w-3 h-3 rounded-md bg-rose-600 inline-block" /><span>Egresos</span></div></div>
                    </div>
                    {calculos.dataFlujo.length === 0 ? <div className="py-12 text-center text-xs text-[#7d776f] font-medium">Sin datos</div> : (
                      <div className="grid grid-cols-6 sm:grid-cols-12 gap-2 pt-4 items-end min-h-[260px]">
                        {calculos.dataFlujo.map((mesData, idx) => {
                          const isSelected = selectedMesIndex === idx
                          const heightIngreso = Math.round((mesData.totalIngresos / maxIngresoEgreso) * 180)
                          const heightEgreso = Math.round((mesData.totalEgresos / maxIngresoEgreso) * 180)
                          return <div key={mesData.mes} onClick={() => setSelectedMesIndex(idx)} className={`flex flex-col items-center group cursor-pointer p-1.5 rounded-2xl transition-all ${isSelected ? 'bg-[#dfd9ce] dark:bg-slate-800/90 ring-2 ring-blue-600 shadow-md scale-105' : 'hover:bg-[#dfd9ce]/50 dark:hover:bg-slate-800/40'}`}>
                            <div className="text-[10px] font-mono font-bold text-[#7d776f] dark:text-slate-400 mb-1 text-center">+{Math.round(mesData.flujoNeto / 1000)}k</div>
                            <div className="flex items-end gap-1 h-[180px] w-full justify-center"><div style={{ height: `${heightIngreso}px` }} className="w-2.5 sm:w-3.5 rounded-t-md bg-emerald-600 dark:bg-emerald-500 hover:brightness-110 transition-all shadow-xs" title={`Ingresos: Bs. ${mesData.totalIngresos}`} /><div style={{ height: `${heightEgreso}px` }} className="w-2.5 sm:w-3.5 rounded-t-md bg-rose-600 dark:bg-rose-500 hover:brightness-110 transition-all shadow-xs" title={`Egresos: Bs. ${mesData.totalEgresos}`} /></div>
                            <span className={`text-[11px] font-bold mt-2 truncate ${isSelected ? 'text-blue-700 dark:text-blue-400 font-extrabold' : 'text-[#5c5750] dark:text-slate-400'}`}>{mesData.mesCorto}</span>
                          </div>
                        })}
                      </div>
                    )}
                    {mesSeleccionadoFlujo && (
                      <div className="p-4 rounded-2xl bg-[#dfd9ce]/60 dark:bg-slate-950/60 border border-[#cec8bc] dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
                        <div className="flex items-center gap-3"><span className="w-8 h-8 rounded-xl bg-blue-700 text-white font-bold flex items-center justify-center shrink-0">{mesSeleccionadoFlujo.mesCorto}</span><div><h4 className="font-extrabold text-sm text-[#262422] dark:text-white">Detalle de {mesSeleccionadoFlujo.mes}</h4><span className="text-[11px] text-[#7d776f]">Saldo inicial: Bs. {mesSeleccionadoFlujo.saldoInicial.toLocaleString()} &bull; Saldo final: Bs. {mesSeleccionadoFlujo.saldoFinal.toLocaleString()}</span></div></div>
                        <div className="flex flex-wrap items-center gap-4 font-mono font-bold"><div><span className="block text-[10px] text-[#7d776f] uppercase font-sans">Ingresos</span><span className="text-emerald-700 dark:text-emerald-400">Bs. {mesSeleccionadoFlujo.totalIngresos.toLocaleString()}</span></div><div><span className="block text-[10px] text-[#7d776f] uppercase font-sans">Egresos</span><span className="text-rose-700 dark:text-rose-400">Bs. {mesSeleccionadoFlujo.totalEgresos.toLocaleString()}</span></div><div><span className="block text-[10px] text-[#7d776f] uppercase font-sans">Flujo Neto</span><span className="text-blue-700 dark:text-blue-400">+Bs. {mesSeleccionadoFlujo.flujoNeto.toLocaleString()}</span></div></div>
                      </div>
                    )}
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="p-5 sm:p-6 rounded-3xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 shadow-sm space-y-4 flex flex-col justify-between">
                      <div><h3 className="font-extrabold text-base text-[#262422] dark:text-white flex items-center gap-2"><PieChart className="w-4 h-4 text-amber-500" />Distribución Acumulada de Gastos (Rubros)</h3><p className="text-xs text-[#7d776f] dark:text-slate-400 mt-0.5">Proporción de gastos operativos del Edificio XYZ en Bolivianos (Bs.).</p></div>
                      {categoriasGastoReactivo.total === 0 || categoriasGastoReactivo.rubros.length === 0 ? <div className="py-12 text-center text-xs text-[#7d776f] font-medium">Sin datos</div> : (
                        <div className="flex flex-col sm:flex-row items-center justify-around gap-6 py-2">
                          <div className="relative w-40 h-40 shrink-0">
                            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100"><circle cx="50" cy="50" r="38" fill="transparent" stroke="#cec8bc" strokeWidth="16" className="dark:stroke-slate-800" />{categoriasGastoReactivo.rubros.map(cat => <circle key={cat.nombre} cx="50" cy="50" r="38" fill="transparent" stroke={cat.color} strokeWidth="16" strokeDasharray={cat.strokeDasharray} strokeDashoffset={cat.strokeDashoffset} strokeLinecap="round" />)}</svg>
                            <div className="absolute inset-0 flex flex-col items-center justify-center text-center"><span className="text-[10px] text-[#7d776f] uppercase font-bold">Total Gastos</span><span className="font-extrabold text-sm text-[#262422] dark:text-white font-mono">Bs. {(categoriasGastoReactivo.total / 1000).toFixed(1)}k</span></div>
                          </div>
                          <div className="space-y-3 flex-1">{categoriasGastoReactivo.rubros.map(cat => <div key={cat.nombre} className="text-xs"><div className="flex items-center justify-between font-bold mb-1"><span className="flex items-center gap-1.5 text-[#262422] dark:text-white"><span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: cat.color }} />{cat.nombre}</span><span className="font-mono text-[#7d776f] dark:text-slate-400">{cat.porcentaje}%</span></div><div className="w-full bg-[#dfd9ce] dark:bg-slate-800 h-2 rounded-full overflow-hidden"><div className="h-full rounded-full transition-all duration-500" style={{ width: `${cat.porcentaje}%`, backgroundColor: cat.color }} /></div><div className="text-[11px] text-[#7d776f] text-right font-mono mt-0.5">Bs. {cat.monto.toLocaleString('es-BO')}</div></div>)}</div>
                        </div>
                      )}
                    </div>
                    <div className="p-5 sm:p-6 rounded-3xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 shadow-sm space-y-4 flex flex-col justify-between">
                      <div><h3 className="font-extrabold text-base text-[#262422] dark:text-white flex items-center gap-2"><LineChart className="w-4 h-4 text-purple-600 dark:text-purple-400" />Curva de Proyección de Reserva & Liquidez (2026)</h3><p className="text-xs text-[#7d776f] dark:text-slate-400 mt-0.5">Evolución del saldo en bolivianos mostrando el incremento del fondo de reserva.</p></div>
                      {!curvaLiquidezReactiva ? <div className="py-12 text-center text-xs text-[#7d776f] font-medium">Sin datos</div> : (
                        <>
                          <div className="w-full h-44 relative flex items-end">
                            <svg className="w-full h-full overflow-visible" viewBox="0 0 500 160" preserveAspectRatio="none"><defs><linearGradient id="liquidezGrad" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.35" /><stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.0" /></linearGradient></defs><path d={curvaLiquidezReactiva.pathArea} fill="url(#liquidezGrad)" /><path d={curvaLiquidezReactiva.pathLine} fill="transparent" stroke="#8b5cf6" strokeWidth="3.5" strokeLinecap="round" /><circle cx={curvaLiquidezReactiva.inicio.x} cy={curvaLiquidezReactiva.inicio.y} r="5" fill="#8b5cf6" stroke="#fff" strokeWidth="2" /><circle cx={curvaLiquidezReactiva.medio.x} cy={curvaLiquidezReactiva.medio.y} r="5" fill="#8b5cf6" stroke="#fff" strokeWidth="2" /><circle cx={curvaLiquidezReactiva.fin.x} cy={curvaLiquidezReactiva.fin.y} r="6" fill="#10b981" stroke="#fff" strokeWidth="2" /></svg>
                          </div>
                          <div className="flex items-center justify-between text-xs text-[#7d776f] font-mono pt-2 border-t border-[#cec8bc] dark:border-slate-800">
                            <div><span className="block text-[10px] uppercase font-sans">{curvaLiquidezReactiva.inicio.mesCorto || 'Inicio'} 2026</span><span className="font-bold text-[#262422] dark:text-white">Bs. {curvaLiquidezReactiva.inicio.saldo.toLocaleString('es-BO')}</span></div>
                            <div><span className="block text-[10px] uppercase font-sans">{curvaLiquidezReactiva.medio.mesCorto || 'Medio'} 2026</span><span className="font-bold text-[#262422] dark:text-white">Bs. {curvaLiquidezReactiva.medio.saldo.toLocaleString('es-BO')}</span></div>
                            <div className="text-right"><span className="block text-[10px] uppercase font-sans">{curvaLiquidezReactiva.fin.mesCorto || 'Fin'} 2026</span><span className="font-extrabold text-emerald-700 dark:text-emerald-400">Bs. {curvaLiquidezReactiva.fin.saldo.toLocaleString('es-BO')}</span></div>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              )}
              {vistaGraficoSub === 'tabla' && (
                <div className="rounded-3xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 overflow-hidden shadow-sm">
                  <div className="p-4 bg-[#dfd9ce]/60 dark:bg-slate-950/60 border-b border-[#cec8bc] dark:border-slate-800 flex items-center justify-between">
                    <div><h3 className="font-extrabold text-sm sm:text-base text-[#262422] dark:text-white">Planilla Mensual de Flujo de Efectivo</h3><p className="text-xs text-[#7d776f] dark:text-slate-400">Auditoría detallada mes a mes de ingresos ordinarios, extraordinarios y partidas de egresos.</p></div>
                    <button type="button" onClick={handleExportFlujoCSV} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#cec8bc] dark:border-slate-700 text-xs font-bold text-[#5c5750] dark:text-slate-300 hover:bg-[#ded8cc] transition-colors cursor-pointer"><Download className="w-3.5 h-3.5" /><span>Exportar</span></button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead><tr className="border-b border-[#cec8bc] dark:border-slate-800 bg-[#dfd9ce]/40 dark:bg-slate-950/40 text-[#7d776f] dark:text-slate-400 uppercase text-[10px] font-bold"><th className="py-3 px-3.5">Mes</th><th className="py-3 px-3 text-right">Saldo Inicial</th><th className="py-3 px-3 text-right text-emerald-800 dark:text-emerald-400">Ingr. Expensas</th><th className="py-3 px-3 text-right text-emerald-800 dark:text-emerald-400">Ingr. Extras</th><th className="py-3 px-3.5 text-right font-extrabold text-emerald-900 dark:text-emerald-300 bg-emerald-500/5">Total Ingresos</th><th className="py-3 px-3 text-right text-rose-800 dark:text-rose-400">Servicios</th><th className="py-3 px-3 text-right text-rose-800 dark:text-rose-400">Mantenimiento</th><th className="py-3 px-3 text-right text-rose-800 dark:text-rose-400">Administrativo</th><th className="py-3 px-3.5 text-right font-extrabold text-rose-900 dark:text-rose-300 bg-rose-500/5">Total Egresos</th><th className="py-3 px-3.5 text-right font-extrabold text-blue-900 dark:text-blue-300">Flujo Neto</th><th className="py-3 px-3.5 text-right font-extrabold text-purple-900 dark:text-purple-300">Saldo Final</th></tr></thead>
                      <tbody className="divide-y divide-[#cec8bc] dark:divide-slate-800 font-mono">
                        {datosFiltradosFlujo.length === 0 ? <tr><td colSpan={11} className="py-8 text-center text-xs text-[#7d776f] font-medium font-sans">Sin datos</td></tr> : datosFiltradosFlujo.map(fila => <tr key={fila.mes} className="hover:bg-[#dfd9ce]/40 dark:hover:bg-slate-800/40 transition-colors"><td className="py-3 px-3.5 font-bold font-sans text-[#262422] dark:text-white">{fila.mes}</td><td className="py-3 px-3 text-right text-[#5c5750] dark:text-slate-400">Bs. {fila.saldoInicial.toLocaleString()}</td><td className="py-3 px-3 text-right text-emerald-700 dark:text-emerald-400 font-semibold">+{fila.ingresosOrdinarios.toLocaleString()}</td><td className="py-3 px-3 text-right text-emerald-700 dark:text-emerald-400">+{fila.ingresosExtraordinarios.toLocaleString()}</td><td className="py-3 px-3.5 text-right font-bold text-emerald-800 dark:text-emerald-300 bg-emerald-500/5">Bs. {fila.totalIngresos.toLocaleString()}</td><td className="py-3 px-3 text-right text-rose-700 dark:text-rose-400">-{fila.egresosOperativos.toLocaleString()}</td><td className="py-3 px-3 text-right text-rose-700 dark:text-rose-400">-{fila.egresosMantenimiento.toLocaleString()}</td><td className="py-3 px-3 text-right text-rose-700 dark:text-rose-400">-{fila.egresosAdministrativos.toLocaleString()}</td><td className="py-3 px-3.5 text-right font-bold text-rose-800 dark:text-rose-300 bg-rose-500/5">Bs. {fila.totalEgresos.toLocaleString()}</td><td className={`py-3 px-3.5 text-right font-extrabold ${fila.flujoNeto >= 0 ? 'text-emerald-800 dark:text-emerald-400' : 'text-rose-800 dark:text-rose-400'}`}>{fila.flujoNeto >= 0 ? '+' : ''}Bs. {fila.flujoNeto.toLocaleString()}</td><td className="py-3 px-3.5 text-right font-extrabold text-purple-800 dark:text-purple-300">Bs. {fila.saldoFinal.toLocaleString()}</td></tr>)}
                      </tbody>
                      {datosFiltradosFlujo.length > 0 && (
                        <tfoot>
                          <tr className="border-t-2 border-[#cec8bc] dark:border-slate-700 bg-[#dfd9ce]/80 dark:bg-slate-950/80 font-bold font-mono text-xs">
                            <td className="py-3 px-3.5 font-sans uppercase text-[#262422] dark:text-white">TOTALES ACUMULADOS</td>
                            <td className="py-3 px-3 text-right text-[#7d776f]">-</td>
                            <td className="py-3 px-3 text-right text-emerald-700">+{datosFiltradosFlujo.reduce((a, b) => a + b.ingresosOrdinarios, 0).toLocaleString()}</td>
                            <td className="py-3 px-3 text-right text-emerald-700">+{datosFiltradosFlujo.reduce((a, b) => a + b.ingresosExtraordinarios, 0).toLocaleString()}</td>
                            <td className="py-3 px-3.5 text-right font-extrabold text-emerald-800 bg-emerald-500/10">Bs. {totalIngresosFlujo.toLocaleString()}</td>
                            <td className="py-3 px-3 text-right text-rose-700">-{datosFiltradosFlujo.reduce((a, b) => a + b.egresosOperativos, 0).toLocaleString()}</td>
                            <td className="py-3 px-3 text-right text-rose-700">-{datosFiltradosFlujo.reduce((a, b) => a + b.egresosMantenimiento, 0).toLocaleString()}</td>
                            <td className="py-3 px-3 text-right text-rose-700">-{datosFiltradosFlujo.reduce((a, b) => a + b.egresosAdministrativos, 0).toLocaleString()}</td>
                            <td className="py-3 px-3.5 text-right font-extrabold text-rose-800 bg-rose-500/10">Bs. {totalEgresosFlujo.toLocaleString()}</td>
                            <td className="py-3 px-3.5 text-right font-extrabold text-blue-800">+Bs. {flujoNetoTotalFlujo.toLocaleString()}</td>
                            <td className="py-3 px-3.5 text-right font-extrabold text-purple-800">Bs. {saldoFinalPeriodoFlujo.toLocaleString()}</td>
                          </tr>
                        </tfoot>
                      )}
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {tabActiva === 'simulador' && (
            <div className="p-6 rounded-3xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 shadow-sm space-y-6">
              <div className="border-b border-[#cec8bc] dark:border-slate-800 pb-3"><h3 className="font-extrabold text-lg text-[#262422] dark:text-white flex items-center gap-2"><Sliders className="w-5 h-5 text-amber-500" />Simulador Interactivo de Sensibilidad Financiera</h3><p className="text-xs text-[#7d776f] dark:text-slate-400 mt-1">Ajuste los controles para proyectar cómo impactarían aumentos de morosidad o gastos imprevistos de mantenimiento en la liquidez del edificio.</p></div>
              {totalIngresosFlujo === 0 ? <div className="py-12 text-center text-xs text-[#7d776f] font-medium">Sin datos</div> : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="p-5 rounded-2xl bg-[#dfd9ce]/60 dark:bg-slate-950/60 border border-[#cec8bc] dark:border-slate-800 space-y-3">
                      <div className="flex items-center justify-between"><label className="text-xs font-bold text-[#262422] dark:text-white">Tasa de Morosidad Proyectada</label><span className="font-mono font-extrabold text-sm text-rose-700 dark:text-rose-400">{simulacionMorosidad}%</span></div>
                      <input type="range" min="0" max="40" step="5" value={simulacionMorosidad} onChange={e => setSimulacionMorosidad(Number(e.target.value))} className="w-full accent-rose-600 cursor-pointer" />
                      <p className="text-[11px] text-[#7d776f]">{simulacionMorosidad === 0 ? 'Escenario ideal: 100% de recaudación oportuna.' : `Reducción estimada de ingresos: -Bs. ${((totalIngresosFlujo * simulacionMorosidad) / 100).toLocaleString('es-BO')}`}</p>
                    </div>
                    <div className="p-5 rounded-2xl bg-[#dfd9ce]/60 dark:bg-slate-950/60 border border-[#cec8bc] dark:border-slate-800 space-y-3">
                      <div className="flex items-center justify-between"><label className="text-xs font-bold text-[#262422] dark:text-white">Gasto Extraordinario Mensual Imprevisto</label><span className="font-mono font-extrabold text-sm text-amber-600 dark:text-amber-400">+Bs. {simulacionGastoExtra} / mes</span></div>
                      <input type="range" min="0" max="3000" step="250" value={simulacionGastoExtra} onChange={e => setSimulacionGastoExtra(Number(e.target.value))} className="w-full accent-amber-600 cursor-pointer" />
                      <p className="text-[11px] text-[#7d776f]">{simulacionGastoExtra === 0 ? 'Sin gastos no presupuestados.' : `Impacto anual en caja: -Bs. ${(simulacionGastoExtra * datosFiltradosFlujo.length).toLocaleString('es-BO')}`}</p>
                    </div>
                  </div>
                  <div className="p-5 rounded-2xl bg-[#dfd9ce]/90 dark:bg-slate-950/80 border border-[#cec8bc] dark:border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
                    <div><span className="text-[11px] font-bold text-[#7d776f] uppercase block">Ingresos Simulados</span><span className="text-lg font-mono font-extrabold text-emerald-700 dark:text-emerald-400">Bs. {ingresosSimulados.toLocaleString('es-BO', { maximumFractionDigits: 0 })}</span></div>
                    <div><span className="text-[11px] font-bold text-[#7d776f] uppercase block">Egresos Simulados</span><span className="text-lg font-mono font-extrabold text-rose-700 dark:text-rose-400">Bs. {egresosSimulados.toLocaleString('es-BO', { maximumFractionDigits: 0 })}</span></div>
                    <div><span className="text-[11px] font-bold text-[#7d776f] uppercase block">Flujo Neto Proyectado</span><span className={`text-lg font-mono font-extrabold ${flujoNetoSimulado >= 0 ? 'text-blue-700 dark:text-blue-400' : 'text-red-600 dark:text-red-400'}`}>{flujoNetoSimulado >= 0 ? '+' : ''}Bs. {flujoNetoSimulado.toLocaleString('es-BO', { maximumFractionDigits: 0 })}</span></div>
                  </div>
                  <div className="flex justify-end"><button type="button" onClick={() => { setSimulacionMorosidad(0); setSimulacionGastoExtra(0) }} className="px-4 py-2 rounded-xl border border-[#cec8bc] dark:border-slate-700 text-xs font-bold text-[#5c5750] dark:text-slate-300 hover:bg-[#ded8cc] transition-colors cursor-pointer flex items-center gap-1.5"><RefreshCw className="w-3.5 h-3.5" /><span>Restablecer Simulación</span></button></div>
                </>
              )}
            </div>
          )}
        </>
      )}

      <Modals
        isModalCajaOpen={isModalCajaOpen} setIsModalCajaOpen={setIsModalCajaOpen}
        formCajaTipo={formCajaTipo} setFormCajaTipo={setFormCajaTipo}
        formCajaMonto={formCajaMonto} setFormCajaMonto={setFormCajaMonto}
        formCajaConcepto={formCajaConcepto} setFormCajaConcepto={setFormCajaConcepto}
        formCajaFecha={formCajaFecha} setFormCajaFecha={setFormCajaFecha}
        formCajaError={formCajaError} isSubmittingCaja={isSubmittingCaja}
        handleGuardarCaja={handleGuardarCaja}
        movimientoParaAnular={movimientoParaAnular} setMovimientoParaAnular={setMovimientoParaAnular}
        motivoAnulacion={motivoAnulacion} setMotivoAnulacion={setMotivoAnulacion}
        anulandoCaja={anulandoCaja} modalAnulacionError={modalAnulacionError} setModalAnulacionError={setModalAnulacionError}
        handleConfirmarAnulacionCaja={handleConfirmarAnulacionCaja}
        isModalCuentaOpen={isModalCuentaOpen} setIsModalCuentaOpen={setIsModalCuentaOpen}
        cuentaEnEdicion={cuentaEnEdicion} formCuentaBanco={formCuentaBanco}
        setFormCuentaBanco={setFormCuentaBanco} formCuentaNumero={formCuentaNumero}
        setFormCuentaNumero={setFormCuentaNumero} formCuentaTipo={formCuentaTipo}
        setFormCuentaTipo={setFormCuentaTipo} formCuentaSaldoInicial={formCuentaSaldoInicial}
        setFormCuentaSaldoInicial={setFormCuentaSaldoInicial} formCuentaError={formCuentaError}
        isSubmittingCuenta={isSubmittingCuenta} handleGuardarCuenta={handleGuardarCuenta}
        isModalMovBancoOpen={isModalMovBancoOpen} setIsModalMovBancoOpen={setIsModalMovBancoOpen}
        movBancoEnEdicion={movBancoEnEdicion} formMovBancoCuentaId={formMovBancoCuentaId}
        setFormMovBancoCuentaId={setFormMovBancoCuentaId} formMovBancoTipo={formMovBancoTipo}
        setFormMovBancoTipo={setFormMovBancoTipo} formMovBancoMonto={formMovBancoMonto}
        setFormMovBancoMonto={setFormMovBancoMonto} formMovBancoConcepto={formMovBancoConcepto}
        setFormMovBancoConcepto={setFormMovBancoConcepto} formMovBancoReferencia={formMovBancoReferencia}
        setFormMovBancoReferencia={setFormMovBancoReferencia} formMovBancoFecha={formMovBancoFecha}
        setFormMovBancoFecha={setFormMovBancoFecha} formMovBancoError={formMovBancoError}
        isSubmittingMovBanco={isSubmittingMovBanco} handleGuardarMovBanco={handleGuardarMovBanco}
        cuentasBancarias={cuentasBancarias} isModalDetalleMovOpen={isModalDetalleMovOpen}
        setIsModalDetalleMovOpen={setIsModalDetalleMovOpen} movBancoDetalle={movBancoDetalle}
        loadingDetalleMov={loadingDetalleMov}
      />
    </div>
  )
}
