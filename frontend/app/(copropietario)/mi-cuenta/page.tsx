// frontend/app/(copropietario)/mi-cuenta/page.tsx
'use client'

import React, { useState } from 'react'
import {
  CheckCircle2,
  AlertCircle,
  Loader2,
  Receipt,
  CreditCard,
  RefreshCw,
  FileText,
} from 'lucide-react'
import { fechaSolo, formatearPeriodoMesAnio } from '@/lib/fecha'
import { useMiCuenta } from './useMiCuenta'
import { ExpensaMiCuentaItem } from './types'
import { PagarMiCuentaModal } from './modals/PagarMiCuentaModal'
import { ReciboMiCuentaModal } from './modals/ReciboMiCuentaModal'

export default function MiCuentaPage() {
  const { expensas, cargando, errorCarga, mensajeExito, cargarExpensas, notificarPagoExitoso } =
    useMiCuenta()

  const [expensaParaPagar, setExpensaParaPagar] = useState<ExpensaMiCuentaItem | null>(null)
  const [idExpensaRecibo, setIdExpensaRecibo] = useState<number | null>(null)

  const estadoBadgeClass = (estado: string) => {
    const e = estado.toLowerCase()
    if (e === 'pagado') {
      return 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800'
    }
    if (e === 'moroso') {
      return 'bg-rose-100 text-rose-800 border-rose-300 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800'
    }
    if (e === 'parcial') {
      return 'bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800'
    }
    return 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800'
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 text-[#262422] dark:text-slate-100">
      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#262422] dark:text-white">
            Mi Cuenta — Expensas
          </h1>
          <p className="text-xs sm:text-sm text-[#7d776f] dark:text-slate-400">
            Consulta tus expensas, su próxima cuota y registra tus pagos por QR de cobro o transferencia.
          </p>
        </div>
        <button
          type="button"
          onClick={cargarExpensas}
          disabled={cargando}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-700 text-xs font-bold text-[#262422] dark:text-slate-200 hover:bg-[#ede9e1] dark:hover:bg-slate-800 cursor-pointer disabled:opacity-50 self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${cargando ? 'animate-spin' : ''}`} />
          <span>Actualizar</span>
        </button>
      </div>

      {/* Mensaje de éxito inline */}
      {mensajeExito && (
        <div className="p-4 bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 rounded-2xl flex items-center gap-3 shadow-sm">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span className="text-xs sm:text-sm font-semibold">{mensajeExito}</span>
        </div>
      )}

      {/* Error inline */}
      {!cargando && errorCarga && (
        <div className="p-4 bg-rose-100 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200 rounded-2xl flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
          <span className="text-xs sm:text-sm font-semibold">{errorCarga}</span>
        </div>
      )}

      {/* Estado de carga */}
      {cargando && (
        <div className="p-10 rounded-2xl bg-white dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 flex items-center justify-center gap-2 text-sm text-[#5c5750] dark:text-slate-300">
          <Loader2 className="w-5 h-5 animate-spin text-emerald-600" />
          <span>Cargando expensas…</span>
        </div>
      )}

      {/* Estado vacío */}
      {!cargando && !errorCarga && expensas.length === 0 && (
        <div className="p-10 rounded-2xl bg-white dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 text-center space-y-2">
          <FileText className="w-8 h-8 mx-auto text-[#7d776f] dark:text-slate-500" />
          <p className="text-sm font-bold text-[#262422] dark:text-white">
            No tienes expensas registradas
          </p>
        </div>
      )}

      {/* Listado de expensas */}
      {!cargando && !errorCarga && expensas.length > 0 && (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#ede9e1]/80 dark:bg-slate-800/80 border-b border-[#cec8bc] dark:border-slate-800 text-[11px] uppercase tracking-wider text-[#5c5750] dark:text-slate-300">
                  <th className="py-3 px-4">Unidad</th>
                  <th className="py-3 px-4">Período</th>
                  <th className="py-3 px-4">Vencimiento</th>
                  <th className="py-3 px-4 text-right">Monto</th>
                  <th className="py-3 px-4 text-right">Capital pend.</th>
                  <th className="py-3 px-4 text-right">Mora</th>
                  <th className="py-3 px-4 text-right">Total adeudado</th>
                  <th className="py-3 px-4">Estado</th>
                  <th className="py-3 px-4">Próxima cuota</th>
                  <th className="py-3 px-4 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#cec8bc]/60 dark:divide-slate-800">
                {expensas.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-[#ede9e1]/40 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3 px-4 font-bold whitespace-nowrap">
                      Dpto {item.departamento.numero}
                    </td>
                    <td className="py-3 px-4 font-semibold whitespace-nowrap">
                      {formatearPeriodoMesAnio(item.periodo)}
                    </td>
                    <td className="py-3 px-4 font-mono whitespace-nowrap">
                      {fechaSolo(item.vencimiento)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono whitespace-nowrap">
                      Bs. {item.monto.toFixed(2)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono whitespace-nowrap">
                      Bs. {item.capitalPendiente.toFixed(2)}
                    </td>
                    <td
                      className={`py-3 px-4 text-right font-mono whitespace-nowrap ${
                        item.mora > 0
                          ? 'text-rose-600 dark:text-rose-400 font-bold'
                          : 'text-[#5c5750] dark:text-slate-400'
                      }`}
                    >
                      Bs. {item.mora.toFixed(2)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold whitespace-nowrap">
                      Bs. {item.totalAdeudado.toFixed(2)}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${estadoBadgeClass(
                          item.estado
                        )}`}
                      >
                        {item.estado}
                      </span>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      {item.proximoPago ? (
                        <div className="font-mono">
                          <span className="font-bold text-emerald-700 dark:text-emerald-400">
                            Cuota {item.proximoPago.numeroCuota}: Bs.{' '}
                            {item.proximoPago.total.toFixed(2)}
                          </span>
                        </div>
                      ) : (
                        <span className="text-[#7d776f] dark:text-slate-500">—</span>
                      )}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setIdExpensaRecibo(item.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#ede9e1] dark:bg-slate-800 hover:bg-[#dfd9ce] dark:hover:bg-slate-700 text-[#262422] dark:text-slate-200 font-bold cursor-pointer"
                          title="Ver recibo"
                        >
                          <Receipt className="w-3.5 h-3.5" />
                          <span>Recibo</span>
                        </button>
                        {item.proximoPago && (
                          <button
                            type="button"
                            onClick={() => setExpensaParaPagar(item)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold cursor-pointer"
                            title="Pagar próxima cuota"
                          >
                            <CreditCard className="w-3.5 h-3.5" />
                            <span>Pagar</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal de pago */}
      <PagarMiCuentaModal
        isOpen={Boolean(expensaParaPagar)}
        expensa={expensaParaPagar}
        onClose={() => setExpensaParaPagar(null)}
        onPagoExitoso={(mensaje) => {
          notificarPagoExitoso(mensaje)
          cargarExpensas()
        }}
      />

      {/* Modal de recibo */}
      <ReciboMiCuentaModal
        idExpensa={idExpensaRecibo}
        onClose={() => setIdExpensaRecibo(null)}
      />
    </div>
  )
}
