// frontend\app\(admin)\personal\components\PersonalView.tsx
import React from 'react'
import {
  Users2, Shield, Search, Plus, Filter, CheckCircle2, XCircle, Eye, BadgeCheck,
  Wrench, Sparkles, DollarSign, CreditCard, FileText, AlertCircle, RotateCcw,
  Edit2, Receipt, UserCheck, RefreshCw, X
} from 'lucide-react'
import { fechaSolo, fechaHoraBolivia } from '@/lib/fecha'
import { usePersonal } from '../hooks/usePersonal'
import { useCalculosPersonal } from '../hooks/useCalculosPersonal'
import { PersonalModals } from './PersonalModals'

// ── Sub-componentes de fila ──────────────────────────────────────────────

function CargoIcon({ cargo }: { cargo?: string }) {
  const c = cargo?.toLowerCase() || ''
  if (c.includes('seguridad')) return <Shield className="w-3.5 h-3.5 text-purple-700 dark:text-purple-400" />
  if (c.includes('conserje')) return <BadgeCheck className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />
  if (c.includes('limpieza')) return <Sparkles className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
  if (c.includes('mantenimiento')) return <Wrench className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
  return null
}

function EstadoBadge({ activo }: { activo: boolean }) {
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
      activo
        ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-500/20 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-500/30'
        : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-400 border border-slate-300 dark:border-slate-700'
    }`}>
      <span className={`w-1.5 h-1.5 rounded-full ${activo ? 'bg-emerald-600 animate-pulse' : 'bg-slate-400'}`} />
      {activo ? 'Activo' : 'Inactivo'}
    </span>
  )
}

// ── KPI Card reutilizable ────────────────────────────────────────────────

function KpiCard({ label, value, sub, icon: Icon, color }: {
  label: string; value: React.ReactNode; sub: string
  icon: React.ElementType; color: string
}) {
  return (
    <div className="p-4 rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 shadow-sm">
      <div className="flex items-center justify-between text-xs font-semibold text-[#66615b] dark:text-slate-400 mb-1">
        <span>{label}</span>
        <Icon className={`w-4 h-4 ${color}`} />
      </div>
      <div className="text-2xl font-bold text-[#262422] dark:text-white">{value}</div>
      <span className="text-[11px] text-[#7d776f] dark:text-slate-500">{sub}</span>
    </div>
  )
}

// ── Componente principal ─────────────────────────────────────────────────

export function PersonalView() {
  const hook = usePersonal()
  const {
    activeTab, setActiveTab, empleados, historialPagos, totalPagosMeta,
    isHistorialPagosTruncado, isLoading, isLoadingPagos, apiError, toastMessage,
    searchTerm, setSearchTerm, filtroCargo, setFiltroCargo, filtroEstado,
    setFiltroEstado, filtroAnioPago, setFiltroAnioPago, filtroEmpleadoPago,
    setFiltroEmpleadoPago, searchPago, setSearchPago, filtroPeriodoPago,
    setFiltroPeriodoPago,
    isCreateModalOpen, setIsCreateModalOpen, isEditModalOpen, setIsEditModalOpen,
    isPagoModalOpen, setIsPagoModalOpen, selectedEmpleadoDetalle,
    setSelectedEmpleadoDetalle, empleadoParaEditar, empleadoParaPagar,
    selectedBoletaPago, setSelectedBoletaPago, isSalarioModalOpen,
    setIsSalarioModalOpen, empleadoParaSalario, isConceptosModalOpen,
    setIsConceptosModalOpen, empleadoParaConceptos, isLoadingKardex,
    totalKardexPagos,
    createModalError, setCreateModalError, editModalError, setEditModalError,
    pagoModalError, setPagoModalError, isSubmitting, setIsSubmitting,
    nuevoNombres, setNuevoNombres, nuevoApellidos, setNuevoApellidos,
    nuevoCi, setNuevoCi, nuevoCargo, setNuevoCargo, nuevoSalarioBase,
    setNuevoSalarioBase, nuevoFechaIngreso, setNuevoFechaIngreso,
    editNombres, setEditNombres, editApellidos, setEditApellidos,
    editCi, setEditCi, editCargo, setEditCargo, editFechaIngreso,
    setEditFechaIngreso, editActivo, setEditActivo,
    pagoPeriodoMes, setPagoPeriodoMes, pagoSalario, setPagoSalario,
    pagoAnticipos, setPagoAnticipos, pagoBonificaciones, setPagoBonificaciones,
    pagoDescuentos, setPagoDescuentos,
    sugerenciasCargando, sugerenciasBono, sugerenciasAnticipo,
    sugerenciasDescuento,
    showToast, fetchEmpleados, fetchHistorialPagos, handleOpenPagoModal,
    handleRegistrarPagoSubmit, handleVerDetalleEmpleado, handleOpenSalarioModal,
    handleSalarioSuccess, handleOpenConceptosModal, handleOpenEditModal,
    handleEditarEmpleadoSubmit, handleCrearEmpleadoSubmit
  } = hook

  const calculos = useCalculosPersonal(
    empleados, searchTerm, filtroCargo, filtroEstado,
    historialPagos, searchPago, filtroEmpleadoPago, filtroPeriodoPago,
    pagoSalario, pagoBonificaciones, pagoAnticipos, pagoDescuentos
  )
  const {
    personalFiltrado, pagosFiltrados, totalStaff, empleadosActivos,
    masaSalarialBase, totalPagosRealizados, totalDesembolsadoPagos,
    liquidoPagableCalculado
  } = calculos

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* ── Toast ─────────────────────────────────────────── */}
      {toastMessage && (
        <div className={`p-3.5 rounded-2xl flex items-center justify-between text-xs font-bold shadow-lg transition-all animate-in fade-in slide-in-from-top duration-200 ${
          toastMessage.type === 'success'
            ? 'bg-emerald-100 text-emerald-900 border border-emerald-300 dark:bg-emerald-950/80 dark:border-emerald-800 dark:text-emerald-200'
            : 'bg-rose-100 text-rose-900 border border-rose-300 dark:bg-rose-950/80 dark:border-rose-800 dark:text-rose-200'
        }`}>
          <div className="flex items-center gap-2">
            {toastMessage.type === 'success'
              ? <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              : <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400" />}
            <span>{toastMessage.text}</span>
          </div>
        </div>
      )}

      {/* ── Encabezado ────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#cec8bc] dark:border-slate-800">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-800 dark:text-blue-400 text-xs font-semibold mb-2">
            <Users2 className="w-3.5 h-3.5" />
            Recursos Humanos &amp; Administración de Sueldos
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#262422] dark:text-white">
            Planilla de Personal y Sueldos
          </h1>
          <p className="text-xs sm:text-sm text-[#66615b] dark:text-slate-400 mt-1">
            Gestión oficial de colaboradores, planilla salarial mensual y registro de pagos de sueldos con boleta digital.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => handleOpenPagoModal()}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-700 hover:bg-emerald-600 active:bg-emerald-800 text-white text-xs sm:text-sm font-bold rounded-xl shadow-md transition-all cursor-pointer"
          >
            <CreditCard className="w-4 h-4" />Registrar Pago de Sueldo
          </button>
          <button
            onClick={() => { setCreateModalError(null); setIsCreateModalOpen(true) }}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-700 hover:bg-blue-600 active:bg-blue-800 text-white text-xs sm:text-sm font-bold rounded-xl shadow-md transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />Registrar Colaborador
          </button>
        </div>
      </div>

      {/* ── Tabs ──────────────────────────────────────────── */}
      <div className="flex items-center gap-2 border-b border-[#cec8bc] dark:border-slate-800 pb-2 overflow-x-auto no-scrollbar">
        <button
          type="button"
          onClick={() => setActiveTab('planilla')}
          className={`inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer shrink-0 whitespace-nowrap ${
            activeTab === 'planilla'
              ? 'bg-blue-700 text-white shadow-md shadow-blue-900/20'
              : 'bg-[#ede9e1] dark:bg-slate-900 text-[#66615b] dark:text-slate-400 hover:text-[#262422] dark:hover:text-white border border-[#cec8bc] dark:border-slate-800'
          }`}
        >
          <Users2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          <span>Planilla de Personal</span>
          <span className="ml-1 px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-white/20 dark:bg-white/10">{empleados.length}</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('pagos')}
          className={`inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer shrink-0 whitespace-nowrap ${
            activeTab === 'pagos'
              ? 'bg-blue-700 text-white shadow-md shadow-blue-900/20'
              : 'bg-[#ede9e1] dark:bg-slate-900 text-[#66615b] dark:text-slate-400 hover:text-[#262422] dark:hover:text-white border border-[#cec8bc] dark:border-slate-800'
          }`}
        >
          <CreditCard className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          <span>Historial Pagos</span>
          <span className="ml-1 px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-white/20 dark:bg-white/10">{totalPagosRealizados}</span>
        </button>
      </div>

      {/* ── Error de API ──────────────────────────────────── */}
      {apiError && (
        <div className="p-4 rounded-2xl bg-rose-100 dark:bg-rose-950/70 border border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 shrink-0 text-rose-600 dark:text-rose-400" />
            <div>
              <p className="font-bold">Error de sincronización con el servidor</p>
              <p className="text-[11px] opacity-90">{apiError}</p>
            </div>
          </div>
          <button
            onClick={() => { fetchEmpleados(); fetchHistorialPagos(filtroAnioPago) }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-700 hover:bg-rose-800 text-white font-bold transition-colors cursor-pointer shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />Reintentar
          </button>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════
          TAB: PLANILLA DE PERSONAL
         ══════════════════════════════════════════════════════ */}
      {activeTab === 'planilla' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* KPIs */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <KpiCard label="Total Colaboradores" value={totalStaff} sub="Padrón general registrado" icon={Users2} color="text-blue-700 dark:text-blue-400" />
            <KpiCard label="Personal Activo" value={<span className="text-emerald-800 dark:text-emerald-400">{empleadosActivos}</span>} sub="En servicio vigente" icon={CheckCircle2} color="text-emerald-700 dark:text-emerald-400" />
            <KpiCard
              label="Masa Salarial Base"
              value={<span className="font-mono text-amber-900 dark:text-amber-400">Bs. {masaSalarialBase.toLocaleString('es-BO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>}
              sub="Costo mensual base en personal"
              icon={DollarSign} color="text-amber-700 dark:text-amber-400"
            />
            <KpiCard label="Pagos Registrados" value={<span className="text-purple-900 dark:text-purple-400">{totalPagosRealizados}</span>} sub="Boletas y liquidaciones" icon={CreditCard} color="text-purple-700 dark:text-purple-400" />
          </div>

          {/* Filtros de planilla */}
          <div className="p-4 rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between shadow-sm">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#7d776f] dark:text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Buscar por nombre, apellido, CI o cargo..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-[#dfd9ce] dark:bg-slate-950 border border-[#cec8bc] dark:border-slate-700 rounded-xl text-xs sm:text-sm text-[#1c1917] dark:text-white placeholder-[#857f76] dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600 transition-all"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5 bg-[#dfd9ce] dark:bg-slate-950 px-3 py-2 rounded-xl border border-[#cec8bc] dark:border-slate-700 text-xs">
                <Filter className="w-3.5 h-3.5 text-[#7d776f]" />
                <select value={filtroCargo} onChange={e => setFiltroCargo(e.target.value)} className="bg-transparent text-[#262422] dark:text-white focus:outline-none cursor-pointer font-medium">
                  <option value="Todos">Cargo: Todos</option>
                  <option value="Conserje">Conserje</option>
                  <option value="Seguridad">Seguridad</option>
                  <option value="Limpieza">Limpieza</option>
                  <option value="Técnico de Mantenimiento">Técnico de Mantenimiento</option>
                  <option value="Administración">Administración</option>
                </select>
              </div>
              <div className="flex items-center gap-1.5 bg-[#dfd9ce] dark:bg-slate-950 px-3 py-2 rounded-xl border border-[#cec8bc] dark:border-slate-700 text-xs">
                <select value={filtroEstado} onChange={e => setFiltroEstado(e.target.value)} className="bg-transparent text-[#262422] dark:text-white focus:outline-none cursor-pointer font-medium">
                  <option value="Todos">Estado: Todos</option>
                  <option value="Activo">Activos</option>
                  <option value="Inactivo">Inactivos</option>
                </select>
              </div>
            </div>
          </div>

          {/* Tabla de planilla */}
          <div className="rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 overflow-hidden shadow-sm">
            {/* Tarjetas Móvil Planilla */}
            <div className="block md:hidden divide-y divide-[#cec8bc]/60 dark:divide-slate-800 text-xs">
              {isLoading ? (
                <div className="py-10 text-center text-[#7d776f]">Cargando planilla...</div>
              ) : personalFiltrado.length === 0 ? (
                <div className="py-10 text-center text-[#7d776f]">No se encontraron colaboradores.</div>
              ) : (
                personalFiltrado.map(p => (
                  <div key={`mob-emp-${p.idEmpleado}`} className="p-3.5 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-bold text-sm text-[#262422] dark:text-white truncate">{p.nombres} {p.apellidos}</div>
                        <div className="text-[11px] font-mono text-[#7d776f]">CI: {p.ci} · {p.cargo || 'General'}</div>
                      </div>
                      <EstadoBadge activo={p.activo} />
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#7d776f]">Salario Base:</span>
                      <span className="font-mono font-bold text-emerald-800 dark:text-emerald-400">Bs. {Number(p.salarioBase).toFixed(2)}</span>
                    </div>
                    <div className="flex flex-wrap items-center justify-end gap-1.5 pt-1.5 border-t border-[#cec8bc]/40 dark:border-slate-800">
                      <button onClick={() => handleOpenPagoModal(p)} className="px-2.5 py-1 bg-emerald-700 text-white rounded-lg text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer">
                        <CreditCard className="w-3 h-3" />Pagar
                      </button>
                      <button onClick={() => handleOpenConceptosModal(p)} className="px-2 py-1 bg-purple-700 text-white rounded-lg text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer">
                        <Sparkles className="w-3 h-3" />Conceptos
                      </button>
                      <button onClick={() => handleVerDetalleEmpleado(p)} className="p-1.5 rounded-lg bg-[#dfd9ce] dark:bg-slate-800 text-[#262422] dark:text-white cursor-pointer" title="Ver Ficha">
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => handleOpenEditModal(p)} className="p-1.5 rounded-lg text-blue-700 dark:text-blue-400 cursor-pointer" title="Editar">
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#cec8bc] dark:border-slate-800 bg-[#e3ded4] dark:bg-slate-950/60 text-[11px] font-bold uppercase tracking-wider text-[#5c5750] dark:text-slate-400">
                    <th className="py-3 px-4">Colaborador</th>
                    <th className="py-3 px-4">Cargo</th>
                    <th className="py-3 px-4 text-right">Salario Base</th>
                    <th className="py-3 px-4">Fecha Ingreso</th>
                    <th className="py-3 px-4 text-center">Estado</th>
                    <th className="py-3 px-4 text-center">Pagos Reg.</th>
                    <th className="py-3 px-4 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#cec8bc]/60 dark:divide-slate-800 text-xs">
                  {isLoading ? (
                    <tr>
                      <td colSpan={7} className="py-10 text-center text-[#7d776f] dark:text-slate-400">
                        Cargando planilla de personal desde el servidor...
                      </td>
                    </tr>
                  ) : personalFiltrado.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-10 text-center text-[#7d776f] dark:text-slate-500">
                        No se encontraron colaboradores registrados en la planilla.
                      </td>
                    </tr>
                  ) : (
                    personalFiltrado.map(p => (
                      <tr key={p.idEmpleado} className="hover:bg-[#e6e1d6]/50 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="py-3 px-4">
                          <div className="font-bold text-[#262422] dark:text-white">{p.nombres} {p.apellidos}</div>
                          <div className="text-[11px] font-mono text-[#7d776f] dark:text-slate-400">CI: {p.ci}</div>
                        </td>
                        <td className="py-3 px-4">
                          <span className="inline-flex items-center gap-1.5 font-semibold text-[#4a4641] dark:text-slate-200">
                            <CargoIcon cargo={p.cargo ?? undefined} />
                            {p.cargo || 'General'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-bold text-emerald-800 dark:text-emerald-400 text-sm">
                          Bs. {Number(p.salarioBase).toFixed(2)}
                        </td>
                        <td className="py-3 px-4 text-[#5c5750] dark:text-slate-400 font-mono text-[11px]">
                          {p.fechaIngreso}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <EstadoBadge activo={p.activo} />
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 font-bold font-mono text-[11px]">
                            {p._count?.pagos || 0}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1.5">
                            <button onClick={() => handleOpenPagoModal(p)} className="px-2.5 py-1 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-[11px] font-bold shadow-xs cursor-pointer flex items-center gap-1" title="Registrar Pago de Sueldo">
                              <CreditCard className="w-3.5 h-3.5" /><span>Pagar</span>
                            </button>
                            <button onClick={() => handleOpenConceptosModal(p)} className="px-2 py-1 bg-purple-700 hover:bg-purple-800 text-white rounded-lg text-[11px] font-bold shadow-xs cursor-pointer flex items-center gap-1" title="Conceptos (Anticipos, Bonificaciones, Descuentos)">
                              <Sparkles className="w-3.5 h-3.5" /><span>Conceptos</span>
                            </button>
                            <button onClick={() => handleOpenSalarioModal(p)} className="p-1.5 rounded-lg text-amber-700 hover:bg-amber-100 dark:text-amber-400 dark:hover:bg-slate-800 transition-colors cursor-pointer" title="Ajustar Salario Base (auditoría obligatoria)">
                              <DollarSign className="w-4 h-4" />
                            </button>
                            <button onClick={() => handleVerDetalleEmpleado(p)} className="p-1.5 rounded-lg text-[#5c5750] hover:text-[#262422] hover:bg-[#ded8cc] dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800 transition-colors cursor-pointer" title="Ver Ficha e Historial">
                              <Eye className="w-4 h-4" />
                            </button>
                            <button onClick={() => handleOpenEditModal(p)} className="p-1.5 rounded-lg text-blue-700 hover:bg-blue-100 dark:text-blue-400 dark:hover:bg-slate-800 transition-colors cursor-pointer" title="Editar Datos Generales">
                              <Edit2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════
          TAB: HISTORIAL DE PAGOS
         ══════════════════════════════════════════════════════ */}
      {activeTab === 'pagos' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          {isHistorialPagosTruncado && (
            <div className="p-3 bg-amber-100 dark:bg-amber-950/70 border border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200 rounded-xl flex items-center gap-2 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
              <span>Aviso: Se están mostrando los primeros 200 pagos de un total de {totalPagosMeta} registrados para el año {filtroAnioPago}. Use los filtros para acotar la búsqueda.</span>
            </div>
          )}

          {/* KPIs de pagos */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <KpiCard label="Total Boletas Emitidas" value={totalPagosMeta || historialPagos.length} sub={`Histórico del año ${filtroAnioPago}`} icon={Receipt} color="text-blue-700 dark:text-blue-400" />
            <KpiCard
              label="Total Desembolsado"
              value={<span className="font-mono text-emerald-800 dark:text-emerald-400">Bs. {totalDesembolsadoPagos.toLocaleString('es-BO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>}
              sub="Líquido pagable acumulado"
              icon={DollarSign} color="text-emerald-700 dark:text-emerald-400"
            />
            <KpiCard label="Empleados con Pago" value={<span className="text-purple-900 dark:text-purple-400">{new Set(historialPagos.map(p => p.idEmpleado)).size}</span>} sub="Beneficiarios de sueldo" icon={UserCheck} color="text-purple-700 dark:text-purple-400" />
            <KpiCard
              label="Último Desembolso"
              value={<span className="text-sm font-mono truncate">{historialPagos[0] ? historialPagos[0].periodo : 'Sin registros'}</span>}
              sub="Período más reciente"
              icon={RefreshCw} color="text-amber-700 dark:text-amber-400"
            />
          </div>

          {/* Filtros de pagos */}
          <div className="p-4 rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between shadow-sm">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#7d776f] dark:text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Buscar por colaborador, CI o período..."
                value={searchPago}
                onChange={e => setSearchPago(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-[#dfd9ce] dark:bg-slate-950 border border-[#cec8bc] dark:border-slate-700 rounded-xl text-xs sm:text-sm text-[#1c1917] dark:text-white placeholder-[#857f76] dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600 transition-all"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5 bg-[#dfd9ce] dark:bg-slate-950 px-3 py-1.5 rounded-xl border border-[#cec8bc] dark:border-slate-700 text-xs">
                <span className="text-[10px] uppercase font-bold text-[#7d776f]">Año:</span>
                <select value={filtroAnioPago} onChange={e => setFiltroAnioPago(e.target.value)} className="bg-transparent text-[#262422] dark:text-white focus:outline-none font-mono text-xs cursor-pointer font-bold">
                  <option value="2026">2026</option>
                  <option value="2025">2025</option>
                  <option value="2024">2024</option>
                  <option value="2023">2023</option>
                </select>
              </div>
              <div className="flex items-center gap-1.5 bg-[#dfd9ce] dark:bg-slate-950 px-3 py-2 rounded-xl border border-[#cec8bc] dark:border-slate-700 text-xs">
                <Filter className="w-3.5 h-3.5 text-[#7d776f]" />
                <select value={filtroEmpleadoPago} onChange={e => setFiltroEmpleadoPago(e.target.value)} className="bg-transparent text-[#262422] dark:text-white focus:outline-none cursor-pointer font-medium">
                  <option value="Todos">Colaborador: Todos</option>
                  {empleados.map(emp => (
                    <option key={emp.idEmpleado} value={String(emp.idEmpleado)}>
                      {emp.nombres} {emp.apellidos}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-center gap-1.5 bg-[#dfd9ce] dark:bg-slate-950 px-3 py-1.5 rounded-xl border border-[#cec8bc] dark:border-slate-700 text-xs">
                <span className="text-[10px] uppercase font-bold text-[#7d776f]">Mes:</span>
                <input
                  type="month"
                  value={filtroPeriodoPago}
                  onChange={e => setFiltroPeriodoPago(e.target.value)}
                  className="bg-transparent text-[#262422] dark:text-white focus:outline-none font-mono text-xs cursor-pointer"
                />
                {filtroPeriodoPago && (
                  <button onClick={() => setFiltroPeriodoPago('')} className="p-0.5 text-[#7d776f] hover:text-[#262422] cursor-pointer">
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Tabla de pagos */}
          <div className="rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 overflow-hidden shadow-sm">
            {/* Tarjetas Móvil Pagos */}
            <div className="block md:hidden divide-y divide-[#cec8bc]/60 dark:divide-slate-800 text-xs">
              {isLoadingPagos ? (
                <div className="py-10 text-center text-[#7d776f]">Cargando historial de pagos...</div>
              ) : pagosFiltrados.length === 0 ? (
                <div className="py-10 text-center text-[#7d776f]">No se encontraron pagos registrados.</div>
              ) : (
                pagosFiltrados.map(p => {
                  const liquido = p.salarioPagado + p.bonificaciones - p.anticipos - p.descuentos
                  return (
                    <div key={`mob-pago-${p.idPagoEmpleado}`} className="p-3.5 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono font-bold text-[#262422] dark:text-white">{p.periodo}</span>
                        <span className="font-mono font-black text-sm text-emerald-800 dark:text-emerald-400">Bs. {liquido.toFixed(2)}</span>
                      </div>
                      <div className="font-bold text-[#262422] dark:text-white">
                        {p.empleado ? `${p.empleado.nombres} ${p.empleado.apellidos}` : `Empleado #${p.idEmpleado}`}
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-[#7d776f]">
                        <span>Base: Bs. {p.salarioPagado.toFixed(2)}</span>
                        <button
                          onClick={() => setSelectedBoletaPago(p)}
                          className="px-2.5 py-1 bg-blue-700 text-white rounded-lg text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <FileText className="w-3 h-3" />Boleta
                        </button>
                      </div>
                    </div>
                  )
                })
              )}
            </div>

            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#cec8bc] dark:border-slate-800 bg-[#e3ded4] dark:bg-slate-950/60 text-[11px] font-bold uppercase tracking-wider text-[#5c5750] dark:text-slate-400">
                    <th className="py-3 px-4">Período</th>
                    <th className="py-3 px-4">Colaborador Beneficiario</th>
                    <th className="py-3 px-4 text-right">Salario Pagado</th>
                    <th className="py-3 px-4 text-right">Bonos (+)</th>
                    <th className="py-3 px-4 text-right">Anticipos (-)</th>
                    <th className="py-3 px-4 text-right">Descuentos (-)</th>
                    <th className="py-3 px-4 text-right font-mono font-bold">Líquido Pagable</th>
                    <th className="py-3 px-4 text-center">Fecha Pago</th>
                    <th className="py-3 px-4 text-right">Boleta</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#cec8bc]/60 dark:divide-slate-800">
                  {isLoadingPagos ? (
                    <tr>
                      <td colSpan={9} className="py-10 text-center text-[#7d776f]">
                        Cargando historial de pagos desde el servidor...
                      </td>
                    </tr>
                  ) : pagosFiltrados.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="py-10 text-center text-[#7d776f] dark:text-slate-500">
                        No se encontraron registros de pagos de sueldos con los filtros actuales.
                      </td>
                    </tr>
                  ) : (
                    pagosFiltrados.map(p => {
                      const liquido = p.salarioPagado + p.bonificaciones - p.anticipos - p.descuentos
                      return (
                        <tr key={p.idPagoEmpleado} className="hover:bg-[#e6e1d6]/50 dark:hover:bg-slate-800/40 transition-colors">
                          <td className="py-3 px-4 font-mono font-bold text-[#262422] dark:text-white whitespace-nowrap">{p.periodo}</td>
                          <td className="py-3 px-4">
                            <div className="font-bold text-[#262422] dark:text-white">
                              {p.empleado ? `${p.empleado.nombres} ${p.empleado.apellidos}` : `Empleado #${p.idEmpleado}`}
                            </div>
                            <div className="text-[10px] text-[#7d776f] dark:text-slate-400">{p.empleado?.cargo || 'General'}</div>
                          </td>
                          <td className="py-3 px-4 text-right font-mono font-bold text-[#262422] dark:text-white">Bs. {p.salarioPagado.toFixed(2)}</td>
                          <td className="py-3 px-4 text-right font-mono text-emerald-700 dark:text-emerald-400">{p.bonificaciones > 0 ? `+ Bs. ${p.bonificaciones.toFixed(2)}` : '—'}</td>
                          <td className="py-3 px-4 text-right font-mono text-purple-700 dark:text-purple-400">{p.anticipos > 0 ? `- Bs. ${p.anticipos.toFixed(2)}` : '—'}</td>
                          <td className="py-3 px-4 text-right font-mono text-rose-700 dark:text-rose-400">{p.descuentos > 0 ? `- Bs. ${p.descuentos.toFixed(2)}` : '—'}</td>
                          <td className="py-3 px-4 text-right font-mono font-black text-sm text-emerald-800 dark:text-emerald-400">Bs. {liquido.toFixed(2)}</td>
                          <td className="py-3 px-4 text-center font-mono text-[10px] text-[#7d776f] dark:text-slate-400 whitespace-nowrap">{fechaHoraBolivia(p.fechaPago)}</td>
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            <button
                              onClick={() => setSelectedBoletaPago(p)}
                              className="px-2.5 py-1 bg-blue-700 hover:bg-blue-800 text-white rounded-lg text-[11px] font-bold shadow-xs cursor-pointer inline-flex items-center gap-1"
                              title="Ver Boleta de Pago Oficial"
                            >
                              <FileText className="w-3.5 h-3.5" /><span>Boleta</span>
                            </button>
                          </td>
                        </tr>
                      )
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ── Modales ───────────────────────────────────────── */}
      <PersonalModals
        isCreateModalOpen={isCreateModalOpen} setIsCreateModalOpen={setIsCreateModalOpen} createModalError={createModalError} setCreateModalError={setCreateModalError} isSubmitting={isSubmitting} nuevoNombres={nuevoNombres} setNuevoNombres={setNuevoNombres} nuevoApellidos={nuevoApellidos} setNuevoApellidos={setNuevoApellidos} nuevoCi={nuevoCi} setNuevoCi={setNuevoCi} nuevoCargo={nuevoCargo} setNuevoCargo={setNuevoCargo} nuevoSalarioBase={nuevoSalarioBase} setNuevoSalarioBase={setNuevoSalarioBase} nuevoFechaIngreso={nuevoFechaIngreso} setNuevoFechaIngreso={setNuevoFechaIngreso} handleCrearEmpleadoSubmit={handleCrearEmpleadoSubmit}
        isEditModalOpen={isEditModalOpen} setIsEditModalOpen={setIsEditModalOpen} empleadoParaEditar={empleadoParaEditar} editModalError={editModalError} setEditModalError={setEditModalError} editNombres={editNombres} setEditNombres={setEditNombres} editApellidos={editApellidos} setEditApellidos={setEditApellidos} editCi={editCi} setEditCi={setEditCi} editCargo={editCargo} setEditCargo={setEditCargo} editFechaIngreso={editFechaIngreso} setEditFechaIngreso={setEditFechaIngreso} editActivo={editActivo} setEditActivo={setEditActivo} handleEditarEmpleadoSubmit={handleEditarEmpleadoSubmit}
        isPagoModalOpen={isPagoModalOpen} setIsPagoModalOpen={setIsPagoModalOpen} empleadoParaPagar={empleadoParaPagar} pagoModalError={pagoModalError} setPagoModalError={setPagoModalError} pagoPeriodoMes={pagoPeriodoMes} setPagoPeriodoMes={setPagoPeriodoMes} pagoSalario={pagoSalario} setPagoSalario={setPagoSalario} pagoAnticipos={pagoAnticipos} setPagoAnticipos={setPagoAnticipos} pagoBonificaciones={pagoBonificaciones} setPagoBonificaciones={setPagoBonificaciones} pagoDescuentos={pagoDescuentos} setPagoDescuentos={setPagoDescuentos} sugerenciasCargando={sugerenciasCargando} sugerenciasBono={sugerenciasBono} sugerenciasAnticipo={sugerenciasAnticipo} sugerenciasDescuento={sugerenciasDescuento} liquidoPagableCalculado={liquidoPagableCalculado} empleados={empleados} handleRegistrarPagoSubmit={handleRegistrarPagoSubmit} cargarSugerenciasPago={hook.cargarSugerenciasPago} showToast={showToast}
        selectedEmpleadoDetalle={selectedEmpleadoDetalle} setSelectedEmpleadoDetalle={setSelectedEmpleadoDetalle} isLoadingKardex={isLoadingKardex} totalKardexPagos={totalKardexPagos} handleOpenSalarioModal={handleOpenSalarioModal} handleOpenConceptosModal={handleOpenConceptosModal} handleOpenPagoModal={handleOpenPagoModal}
        selectedBoletaPago={selectedBoletaPago} setSelectedBoletaPago={setSelectedBoletaPago}
        isSalarioModalOpen={isSalarioModalOpen} setIsSalarioModalOpen={setIsSalarioModalOpen} empleadoParaSalario={empleadoParaSalario} handleSalarioSuccess={handleSalarioSuccess}
        isConceptosModalOpen={isConceptosModalOpen} setIsConceptosModalOpen={setIsConceptosModalOpen} empleadoParaConceptos={empleadoParaConceptos}
      />
    </div>
  )
}
