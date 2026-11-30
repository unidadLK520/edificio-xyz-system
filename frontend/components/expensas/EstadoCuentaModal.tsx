// frontend/components/expensas/EstadoCuentaModal.tsx
// Modal de Estado de Cuenta por departamento con filtros financieros
'use client'

import React from 'react'
import { X, FileText, Filter, CreditCard, Printer } from 'lucide-react'
import EstadoCuentaMovimientos from './EstadoCuentaMovimientos'

interface EstadoCuentaModalProps {
  isOpen: boolean
  onClose: () => void
  estadoCuentaData: any
  filtroECEstado: string
  setFiltroECEstado: (v: string) => void
  filtroECPeriodo: string
  setFiltroECPeriodo: (v: string) => void
  filtroECDesde: string
  setFiltroECDesde: (v: string) => void
  filtroECHasta: string
  setFiltroECHasta: (v: string) => void
  isLoadingEC: boolean
  limpiarFiltrosEC: () => void
  aplicarFiltrosEC: () => void
  abrirCorregirPago: (mov: any) => void
  abrirAnularPago: (mov: any) => void
}

export default function EstadoCuentaModal({
  isOpen,
  onClose,
  estadoCuentaData,
  filtroECEstado,
  setFiltroECEstado,
  filtroECPeriodo,
  setFiltroECPeriodo,
  filtroECDesde,
  setFiltroECDesde,
  filtroECHasta,
  setFiltroECHasta,
  isLoadingEC,
  limpiarFiltrosEC,
  aplicarFiltrosEC,
  abrirCorregirPago,
  abrirAnularPago
}: EstadoCuentaModalProps) {
  if (!isOpen || !estadoCuentaData) return null

  const dpto = estadoCuentaData.departamento
  const totalAnticipos = estadoCuentaData.resumen?.totalAnticiposDisponibles || 0

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
      <div className="w-full max-w-4xl bg-[#ede9e1] dark:bg-slate-900 rounded-3xl border border-[#cec8bc] dark:border-slate-800 p-6 sm:p-7 space-y-4 max-h-[92vh] overflow-y-auto shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        <div className="flex justify-between items-start border-b border-[#cec8bc] dark:border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-blue-700 dark:bg-indigo-600 text-white flex items-center justify-center font-black text-lg shadow-md">
              {dpto?.numero}
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 text-[10px] font-black uppercase tracking-wider mb-1">
                <FileText className="w-3 h-3" />
                Estado de Cuenta Oficial
              </div>
              <h3 className="font-black text-lg text-[#262422] dark:text-white">
                Estado de Cuenta — Departamento {dpto?.numero}
              </h3>
              <p className="text-xs text-[#7d776f] dark:text-slate-400">Edificio XYZabamba, Bolivia</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-[#7d776f] hover:text-[#262422] dark:hover:text-white p-1 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 bg-white/70 dark:bg-slate-950/60 rounded-2xl border border-[#cec8bc] dark:border-slate-800 text-xs">
          <div>
            <span className="text-[#7d776f] text-[10px] uppercase font-bold block">Tipología &amp; m²</span>
            <span className="font-extrabold text-[#262422] dark:text-white">
              {dpto?.tipo?.nombre || dpto?.tipologia || '—'}
            </span>
          </div>
          <div>
            <span className="text-[#7d776f] text-[10px] uppercase font-bold block">Superficie</span>
            <span className="font-extrabold font-mono text-blue-700 dark:text-blue-400">
              {dpto?.areaM2 ? `${dpto.areaM2} m²` : '—'}
            </span>
          </div>
          <div>
            <span className="text-[#7d776f] text-[10px] uppercase font-bold block">Propietario</span>
            <span className="font-extrabold text-[#262422] dark:text-white truncate block">
              {dpto?.propietario
                ? `${dpto.propietario.nombres || ''} ${dpto.propietario.apellidos || ''}`.trim()
                : 'Titular'}
            </span>
          </div>
          <div>
            <span className="text-[#7d776f] text-[10px] uppercase font-bold block">Ocupante Actual</span>
            <span className="font-extrabold text-purple-700 dark:text-purple-400 truncate block">
              {dpto?.ocupanteActual?.persona
                ? `${dpto.ocupanteActual.tipoOcupante}: ${dpto.ocupanteActual.persona.nombres || ''} ${dpto.ocupanteActual.persona.apellidos || ''}`.trim()
                : dpto?.inquilino?.nombres || 'Vive el Propietario'}
            </span>
          </div>
        </div>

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
              <label className="text-[10px] font-bold text-[#7d776f] uppercase block mb-1">Estado</label>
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
              <label className="text-[10px] font-bold text-[#7d776f] uppercase block mb-1">Desde</label>
              <input
                type="date"
                value={filtroECDesde}
                onChange={(e) => setFiltroECDesde(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-xl border border-[#cec8bc] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#262422] dark:text-slate-100 font-mono text-xs"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-[#7d776f] uppercase block mb-1">Hasta</label>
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
              onClick={limpiarFiltrosEC}
              className="px-3 py-1 rounded-lg text-xs font-bold text-[#5c5750] dark:text-slate-400 hover:bg-[#ded8cc] dark:hover:bg-slate-800"
            >
              Limpiar Filtros
            </button>
            <button
              type="button"
              onClick={aplicarFiltrosEC}
              className="px-3 py-1 bg-blue-700 hover:bg-blue-800 text-white rounded-lg text-xs font-bold shadow-xs cursor-pointer"
            >
              Aplicar Filtro
            </button>
          </div>
        </div>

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
              {estadoCuentaData.resumen?.estadoGlobal && `(${estadoCuentaData.resumen.estadoGlobal})`}
            </span>
            <span className="text-base sm:text-lg font-black font-mono">
              Bs. {Number(estadoCuentaData.resumen?.saldoPendienteTotal || 0).toFixed(2)}
            </span>
          </div>
        </div>

        {totalAnticipos > 0 && (
          <div className="p-3 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-900/60 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-indigo-700 dark:text-indigo-400" />
              <span className="font-bold text-indigo-900 dark:text-indigo-200">
                Anticipos y Saldo a Favor Disponible:
              </span>
            </div>
            <span className="font-mono font-black text-indigo-700 dark:text-indigo-300 text-sm">
              Bs. {Number(totalAnticipos).toFixed(2)}
            </span>
          </div>
        )}

        <EstadoCuentaMovimientos
          movimientos={estadoCuentaData.movimientos}
          sinMovimientos={estadoCuentaData.sinMovimientos}
          onCorregir={abrirCorregirPago}
          onAnular={abrirAnularPago}
        />

        <div className="text-[10px] text-[#7d776f] dark:text-slate-400 bg-blue-50/60 dark:bg-blue-950/30 p-3 rounded-2xl border border-blue-100 dark:border-blue-900/40 leading-relaxed">
          ℹ️ <strong>Régimen Administrativo:</strong> Las expensas financian exclusivamente las áreas
          comunes (seguridad 24/7, limpieza, mantenimiento, electricidad y agua común). La
          administración no cobra alquileres ni medidores individuales propios.
        </div>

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
    </div>
  )
}
