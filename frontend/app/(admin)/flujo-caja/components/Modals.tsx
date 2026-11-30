// frontend\app\(admin)\flujo-caja\components\Modals.tsx
import React from 'react'
import { Wallet, X, AlertCircle, Landmark, CreditCard, Eye, Loader2 } from 'lucide-react'
import { fechaSolo } from '@/lib/fecha'
import { CuentaBancariaItem, MovimientoBancarioItem } from '@/lib/services/finanzas.service'

interface ModalsProps {
  isModalCajaOpen: boolean
  setIsModalCajaOpen: (v: boolean) => void
  formCajaTipo: 'Ingreso' | 'Egreso'
  setFormCajaTipo: (v: 'Ingreso' | 'Egreso') => void
  formCajaMonto: number | ''
  setFormCajaMonto: (v: number | '') => void
  formCajaConcepto: string
  setFormCajaConcepto: (v: string) => void
  formCajaFecha: string
  setFormCajaFecha: (v: string) => void
  formCajaError: string | null
  isSubmittingCaja: boolean
  handleGuardarCaja: (e: React.FormEvent) => void
  movimientoParaAnular: any
  setMovimientoParaAnular: (v: any) => void
  motivoAnulacion: string
  setMotivoAnulacion: (v: string) => void
  anulandoCaja: boolean
  modalAnulacionError: string | null
  setModalAnulacionError: (v: string | null) => void
  handleConfirmarAnulacionCaja: () => void
  isModalCuentaOpen: boolean
  setIsModalCuentaOpen: (v: boolean) => void
  cuentaEnEdicion: CuentaBancariaItem | null
  formCuentaBanco: string
  setFormCuentaBanco: (v: string) => void
  formCuentaNumero: string
  setFormCuentaNumero: (v: string) => void
  formCuentaTipo: string
  setFormCuentaTipo: (v: string) => void
  formCuentaSaldoInicial: number | ''
  setFormCuentaSaldoInicial: (v: number | '') => void
  formCuentaError: string | null
  isSubmittingCuenta: boolean
  handleGuardarCuenta: (e: React.FormEvent) => void
  isModalMovBancoOpen: boolean
  setIsModalMovBancoOpen: (v: boolean) => void
  movBancoEnEdicion: MovimientoBancarioItem | null
  formMovBancoCuentaId: number | ''
  setFormMovBancoCuentaId: (v: number | '') => void
  formMovBancoTipo: 'Deposito' | 'Retiro'
  setFormMovBancoTipo: (v: 'Deposito' | 'Retiro') => void
  formMovBancoMonto: number | ''
  setFormMovBancoMonto: (v: number | '') => void
  formMovBancoConcepto: string
  setFormMovBancoConcepto: (v: string) => void
  formMovBancoReferencia: string
  setFormMovBancoReferencia: (v: string) => void
  formMovBancoFecha: string
  setFormMovBancoFecha: (v: string) => void
  formMovBancoError: string | null
  isSubmittingMovBanco: boolean
  handleGuardarMovBanco: (e: React.FormEvent) => void
  cuentasBancarias: CuentaBancariaItem[]
  isModalDetalleMovOpen: boolean
  setIsModalDetalleMovOpen: (v: boolean) => void
  movBancoDetalle: MovimientoBancarioItem | null
  loadingDetalleMov: boolean
}

export function Modals(props: ModalsProps) {
  const {
    isModalCajaOpen, setIsModalCajaOpen, formCajaTipo, setFormCajaTipo,
    formCajaMonto, setFormCajaMonto, formCajaConcepto, setFormCajaConcepto,
    formCajaFecha, setFormCajaFecha, formCajaError, isSubmittingCaja,
    handleGuardarCaja, movimientoParaAnular, setMovimientoParaAnular,
    motivoAnulacion, setMotivoAnulacion, anulandoCaja, modalAnulacionError, setModalAnulacionError,
    handleConfirmarAnulacionCaja, isModalCuentaOpen, setIsModalCuentaOpen,
    cuentaEnEdicion, formCuentaBanco, setFormCuentaBanco, formCuentaNumero,
    setFormCuentaNumero, formCuentaTipo, setFormCuentaTipo, formCuentaSaldoInicial,
    setFormCuentaSaldoInicial, formCuentaError, isSubmittingCuenta,
    handleGuardarCuenta, isModalMovBancoOpen, setIsModalMovBancoOpen,
    movBancoEnEdicion, formMovBancoCuentaId, setFormMovBancoCuentaId,
    formMovBancoTipo, setFormMovBancoTipo, formMovBancoMonto, setFormMovBancoMonto,
    formMovBancoConcepto, setFormMovBancoConcepto, formMovBancoReferencia,
    setFormMovBancoReferencia, formMovBancoFecha, setFormMovBancoFecha,
    formMovBancoError, isSubmittingMovBanco, handleGuardarMovBanco,
    cuentasBancarias, isModalDetalleMovOpen, setIsModalDetalleMovOpen,
    movBancoDetalle, loadingDetalleMov
  } = props

  return (
    <>
      {isModalCajaOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="w-full max-w-md bg-[#ede9e1] dark:bg-slate-900 rounded-3xl border border-[#cec8bc] dark:border-slate-800 shadow-2xl p-6 sm:p-7 space-y-4">
            <div className="flex items-center justify-between border-b border-[#cec8bc] dark:border-slate-800 pb-3">
              <h3 className="font-extrabold text-base text-[#262422] dark:text-white flex items-center gap-2"><Wallet className="w-4 h-4 text-blue-600" />Registrar Movimiento de Caja Chica</h3>
              <button type="button" onClick={() => setIsModalCajaOpen(false)} className="text-[#7d776f] hover:text-[#262422] cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            {formCajaError && <div className="p-3 rounded-xl bg-rose-100 border border-rose-300 text-rose-900 text-xs flex items-center gap-2"><AlertCircle className="w-4 h-4 shrink-0" /><span>{formCajaError}</span></div>}
            <form onSubmit={handleGuardarCaja} className="space-y-3 text-xs">
              <div><label className="block font-bold text-[#383430] dark:text-slate-300 mb-1">Tipo de Movimiento *</label><div className="grid grid-cols-2 gap-2">
                <button type="button" onClick={() => setFormCajaTipo('Ingreso')} className={`py-2 rounded-xl font-bold border transition-all cursor-pointer ${formCajaTipo === 'Ingreso' ? 'bg-emerald-700 text-white border-emerald-700' : 'bg-[#dfd9ce] text-[#5c5750] border-[#cec8bc]'}`}>Ingreso (Abono)</button>
                <button type="button" onClick={() => setFormCajaTipo('Egreso')} className={`py-2 rounded-xl font-bold border transition-all cursor-pointer ${formCajaTipo === 'Egreso' ? 'bg-rose-700 text-white border-rose-700' : 'bg-[#dfd9ce] text-[#5c5750] border-[#cec8bc]'}`}>Egreso (Gasto)</button>
              </div></div>
              <div><label className="block font-bold text-[#383430] dark:text-slate-300 mb-1">Monto (Bs.) *</label><input type="number" step="0.01" min="0.01" required placeholder="0.00" value={formCajaMonto} onChange={e => setFormCajaMonto(e.target.value === '' ? '' : Number(e.target.value))} className="w-full px-3 py-2 rounded-xl bg-[#dfd9ce] dark:bg-slate-950 border border-[#cec8bc] dark:border-slate-800 font-mono font-bold text-sm" /></div>
              <div><label className="block font-bold text-[#383430] dark:text-slate-300 mb-1">Fecha *</label><input type="date" required value={formCajaFecha} onChange={e => setFormCajaFecha(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-[#dfd9ce] dark:bg-slate-950 border border-[#cec8bc] dark:border-slate-800" /></div>
              <div><label className="block font-bold text-[#383430] dark:text-slate-300 mb-1">Concepto / Detalle *</label><textarea rows={2} required placeholder="Motivo del ingreso o gasto en caja..." value={formCajaConcepto} onChange={e => setFormCajaConcepto(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-[#dfd9ce] dark:bg-slate-950 border border-[#cec8bc] dark:border-slate-800" /></div>
              <div className="flex justify-end gap-2 pt-3 border-t border-[#cec8bc] dark:border-slate-800"><button type="button" onClick={() => setIsModalCajaOpen(false)} className="px-3.5 py-1.5 rounded-xl bg-[#dfd9ce] text-xs font-semibold cursor-pointer">Cancelar</button><button type="submit" disabled={isSubmittingCaja} className="px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-600 text-white text-xs font-bold cursor-pointer">{isSubmittingCaja ? 'Guardando...' : 'Guardar en Caja'}</button></div>
            </form>
          </div>
        </div>
      )}

      {movimientoParaAnular && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm bg-[#ede9e1] dark:bg-slate-900 rounded-3xl border border-[#cec8bc] dark:border-slate-800 shadow-2xl p-6 space-y-4">
            <div className="flex items-center gap-2 text-rose-700"><AlertCircle className="w-5 h-5 shrink-0" /><h3 className="font-extrabold text-base">Anular Movimiento de Caja</h3></div>
            <p className="text-xs text-[#5c5750]">Indique el motivo obligatorio de anulación para el movimiento de Bs. {Number(movimientoParaAnular.monto).toFixed(2)}:</p>
            {modalAnulacionError && <div className="p-2.5 rounded-xl bg-rose-100 border border-rose-300 text-rose-900 text-xs">{modalAnulacionError}</div>}
            <div><textarea rows={2} required placeholder="Motivo obligatorio de anulación..." value={motivoAnulacion} onChange={e => setMotivoAnulacion(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-[#dfd9ce] dark:bg-slate-950 border border-[#cec8bc] text-xs" /></div>
            <div className="flex justify-end gap-2 pt-2 border-t border-[#cec8bc]"><button type="button" onClick={() => { setMovimientoParaAnular(null); setModalAnulacionError(null) }} className="px-3 py-1.5 rounded-xl bg-[#dfd9ce] text-xs font-semibold cursor-pointer">Cancelar</button><button type="button" onClick={handleConfirmarAnulacionCaja} disabled={anulandoCaja || !motivoAnulacion.trim()} className="px-3.5 py-1.5 rounded-xl bg-rose-700 hover:bg-rose-600 text-white text-xs font-bold disabled:opacity-50 cursor-pointer">{anulandoCaja ? 'Anulando...' : 'Confirmar Anulación'}</button></div>
          </div>
        </div>
      )}

      {isModalCuentaOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="w-full max-w-md bg-[#ede9e1] dark:bg-slate-900 rounded-3xl border border-[#cec8bc] dark:border-slate-800 shadow-2xl p-6 sm:p-7 space-y-4">
            <div className="flex items-center justify-between border-b border-[#cec8bc] dark:border-slate-800 pb-3">
              <h3 className="font-extrabold text-base text-[#262422] dark:text-white flex items-center gap-2"><Landmark className="w-4 h-4 text-blue-600" />{cuentaEnEdicion ? 'Editar Cuenta Institucional' : 'Nueva Cuenta Institucional'}</h3>
              <button type="button" onClick={() => setIsModalCuentaOpen(false)} className="text-[#7d776f] hover:text-[#262422] cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            {formCuentaError && <div className="p-3 rounded-xl bg-rose-100 border border-rose-300 text-rose-900 text-xs flex items-center gap-2"><AlertCircle className="w-4 h-4 shrink-0" /><span>{formCuentaError}</span></div>}
            <form onSubmit={handleGuardarCuenta} className="space-y-3 text-xs">
              <div><label className="block font-bold text-[#383430] dark:text-slate-300 mb-1">Entidad / Institución *</label><input type="text" required placeholder="Ej: Institución Financiera, Cooperativa..." value={formCuentaBanco} onChange={e => setFormCuentaBanco(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-[#dfd9ce] dark:bg-slate-950 border border-[#cec8bc]" /></div>
              <div><label className="block font-bold text-[#383430] dark:text-slate-300 mb-1">Número de Cuenta *</label><input type="text" required placeholder="Ej: 100000456789" value={formCuentaNumero} onChange={e => setFormCuentaNumero(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-[#dfd9ce] dark:bg-slate-950 border border-[#cec8bc] font-mono" /></div>
              <div><label className="block font-bold text-[#383430] dark:text-slate-300 mb-1">Tipo de Cuenta</label><select value={formCuentaTipo} onChange={e => setFormCuentaTipo(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-[#dfd9ce] dark:bg-slate-950 border border-[#cec8bc]"><option value="Corriente">Cuenta Corriente</option><option value="Ahorros">Caja de Ahorros</option></select></div>
              <div><label className="block font-bold text-[#383430] dark:text-slate-300 mb-1">Saldo Inicial (Bs.)</label><input type="number" step="0.01" placeholder="0.00" value={formCuentaSaldoInicial} onChange={e => setFormCuentaSaldoInicial(e.target.value === '' ? '' : Number(e.target.value))} className="w-full px-3 py-2 rounded-xl bg-[#dfd9ce] dark:bg-slate-950 border border-[#cec8bc] font-mono font-bold" /></div>
              <div className="flex justify-end gap-2 pt-3 border-t border-[#cec8bc]"><button type="button" onClick={() => setIsModalCuentaOpen(false)} className="px-3.5 py-1.5 rounded-xl bg-[#dfd9ce] text-xs font-semibold cursor-pointer">Cancelar</button><button type="submit" disabled={isSubmittingCuenta} className="px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-600 text-white text-xs font-bold cursor-pointer">{isSubmittingCuenta ? 'Guardando...' : 'Guardar Cuenta'}</button></div>
            </form>
          </div>
        </div>
      )}

      {isModalMovBancoOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="w-full max-w-md bg-[#ede9e1] dark:bg-slate-900 rounded-3xl border border-[#cec8bc] dark:border-slate-800 shadow-2xl p-6 sm:p-7 space-y-4">
            <div className="flex items-center justify-between border-b border-[#cec8bc] dark:border-slate-800 pb-3">
              <h3 className="font-extrabold text-base text-[#262422] dark:text-white flex items-center gap-2"><CreditCard className="w-4 h-4 text-blue-600" />{movBancoEnEdicion ? 'Editar Movimiento de Cuenta' : 'Registrar Movimiento de Cuenta'}</h3>
              <button type="button" onClick={() => setIsModalMovBancoOpen(false)} className="text-[#7d776f] hover:text-[#262422] cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            {formMovBancoError && <div className="p-3 rounded-xl bg-rose-100 border border-rose-300 text-rose-900 text-xs flex items-center gap-2"><AlertCircle className="w-4 h-4 shrink-0" /><span>{formMovBancoError}</span></div>}
            <form onSubmit={handleGuardarMovBanco} className="space-y-3 text-xs">
              <div><label className="block font-bold text-[#383430] dark:text-slate-300 mb-1">Cuenta Institucional *</label><select required disabled={!!movBancoEnEdicion} value={formMovBancoCuentaId} onChange={e => setFormMovBancoCuentaId(Number(e.target.value))} className="w-full px-3 py-2 rounded-xl bg-[#dfd9ce] dark:bg-slate-950 border border-[#cec8bc]"><option value="">Seleccione una cuenta...</option>{cuentasBancarias.map(c => <option key={c.idCuenta} value={c.idCuenta}>{c.banco} - {c.numeroCuenta}</option>)}</select></div>
              {!movBancoEnEdicion && (
                <div><label className="block font-bold text-[#383430] dark:text-slate-300 mb-1">Tipo *</label><div className="grid grid-cols-2 gap-2">
                  <button type="button" onClick={() => setFormMovBancoTipo('Deposito')} className={`py-2 rounded-xl font-bold border transition-all cursor-pointer ${formMovBancoTipo === 'Deposito' ? 'bg-emerald-700 text-white border-emerald-700' : 'bg-[#dfd9ce] text-[#5c5750] border-[#cec8bc]'}`}>Depósito (Abono)</button>
                  <button type="button" onClick={() => setFormMovBancoTipo('Retiro')} className={`py-2 rounded-xl font-bold border transition-all cursor-pointer ${formMovBancoTipo === 'Retiro' ? 'bg-rose-700 text-white border-rose-700' : 'bg-[#dfd9ce] text-[#5c5750] border-[#cec8bc]'}`}>Retiro (Cargo)</button>
                </div></div>
              )}
              <div><label className="block font-bold text-[#383430] dark:text-slate-300 mb-1">Monto (Bs.) *</label><input type="number" step="0.01" min="0.01" required placeholder="0.00" value={formMovBancoMonto} onChange={e => setFormMovBancoMonto(e.target.value === '' ? '' : Number(e.target.value))} className="w-full px-3 py-2 rounded-xl bg-[#dfd9ce] dark:bg-slate-950 border border-[#cec8bc] font-mono font-bold text-sm" /></div>
              <div><label className="block font-bold text-[#383430] dark:text-slate-300 mb-1">Referencia</label><input type="text" placeholder="Ej: TRANSF-8934, CHQ-102" value={formMovBancoReferencia} onChange={e => setFormMovBancoReferencia(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-[#dfd9ce] dark:bg-slate-950 border border-[#cec8bc] font-mono" /></div>
              <div><label className="block font-bold text-[#383430] dark:text-slate-300 mb-1">Fecha *</label><input type="date" required value={formMovBancoFecha} onChange={e => setFormMovBancoFecha(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-[#dfd9ce] dark:bg-slate-950 border border-[#cec8bc]" /></div>
              <div><label className="block font-bold text-[#383430] dark:text-slate-300 mb-1">Concepto / Detalle *</label><textarea rows={2} required placeholder="Descripción del movimiento..." value={formMovBancoConcepto} onChange={e => setFormMovBancoConcepto(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-[#dfd9ce] dark:bg-slate-950 border border-[#cec8bc]" /></div>
              <div className="flex justify-end gap-2 pt-3 border-t border-[#cec8bc]"><button type="button" onClick={() => setIsModalMovBancoOpen(false)} className="px-3.5 py-1.5 rounded-xl bg-[#dfd9ce] text-xs font-semibold cursor-pointer">Cancelar</button><button type="submit" disabled={isSubmittingMovBanco} className="px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-600 text-white text-xs font-bold cursor-pointer">{isSubmittingMovBanco ? 'Guardando...' : 'Guardar Movimiento'}</button></div>
            </form>
          </div>
        </div>
      )}

      {isModalDetalleMovOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="w-full max-w-md bg-[#ede9e1] dark:bg-slate-900 rounded-3xl border border-[#cec8bc] dark:border-slate-800 shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#cec8bc] dark:border-slate-800 pb-3">
              <h3 className="font-extrabold text-base text-[#262422] dark:text-white flex items-center gap-2"><Eye className="w-4 h-4 text-blue-600" />Detalle del Movimiento de Cuenta</h3>
              <button type="button" onClick={() => setIsModalDetalleMovOpen(false)} className="text-[#7d776f] hover:text-[#262422] cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            {loadingDetalleMov ? <div className="py-8 text-center text-[#7d776f]"><Loader2 className="w-6 h-6 animate-spin mx-auto text-blue-700" /><p className="text-xs mt-2">Consultando endpoint oficial...</p></div> : movBancoDetalle ? (
              <div className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-2 p-3 rounded-2xl bg-white/70 dark:bg-slate-950 border border-[#cec8bc] dark:border-slate-800">
                  <div><span className="text-[10px] text-[#7d776f] uppercase font-bold">Tipo:</span><p className="font-bold text-sm text-[#262422] dark:text-white">{movBancoDetalle.tipo}</p></div>
                  <div><span className="text-[10px] text-[#7d776f] uppercase font-bold">Monto:</span><p className="font-bold text-sm font-mono text-blue-700 dark:text-blue-400">Bs. {Number(movBancoDetalle.monto).toFixed(2)}</p></div>
                </div>
                <div className="p-3.5 rounded-2xl bg-white/70 dark:bg-slate-950 border border-[#cec8bc] dark:border-slate-800 space-y-2.5">
                  <div><span className="text-[10px] text-[#7d776f] uppercase font-bold">Concepto:</span><p className="font-medium text-[#262422] dark:text-white mt-0.5">{movBancoDetalle.concepto}</p></div>
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#cec8bc]/40 dark:border-slate-800">
                    <div><span className="text-[10px] text-[#7d776f] uppercase font-bold">Fecha:</span><p className="font-mono">{fechaSolo(movBancoDetalle.fecha)}</p></div>
                    <div><span className="text-[10px] text-[#7d776f] uppercase font-bold">Referencia:</span><p className="font-mono">{movBancoDetalle.referencia || 'Sin referencia'}</p></div>
                  </div>
                  <div className="pt-2 border-t border-[#cec8bc]/40 dark:border-slate-800"><span className="text-[10px] text-[#7d776f] uppercase font-bold">Estado de Conciliación:</span><p className="font-bold mt-0.5 text-blue-800 dark:text-blue-300">{movBancoDetalle.estadoConciliacion}</p>{movBancoDetalle.diferencia !== null && movBancoDetalle.diferencia !== undefined && <p className="text-rose-600 font-semibold text-[11px] mt-0.5">Diferencia con libro interno: Bs. {Number(movBancoDetalle.diferencia).toFixed(2)}</p>}</div>
                </div>
                <div className="flex justify-end pt-2"><button type="button" onClick={() => setIsModalDetalleMovOpen(false)} className="px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-600 text-white text-xs font-bold cursor-pointer">Cerrar</button></div>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </>
  )
}
