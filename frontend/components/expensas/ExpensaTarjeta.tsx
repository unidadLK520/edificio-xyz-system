// frontend/components/expensas/ExpensaTarjeta.tsx
// Tarjeta individual de expensa para vista móvil
'use client'

import React from 'react'
import { QrCode, PlusCircle, FileText, History, TrendingUp } from 'lucide-react'
import { ExpensaItem } from './types'

interface ExpensaTarjetaProps {
  item: ExpensaItem
  onVerMora: (item: ExpensaItem) => void
  onQr: (item: ExpensaItem) => void
  onExtra: (item: ExpensaItem) => void
  onExtracto: (item: ExpensaItem) => void
  onRecibo: (item: ExpensaItem) => void
  onCobrar: (item: ExpensaItem) => void
  onVerEstadoCuenta: (idDepartamento: number) => void
}

export default function ExpensaTarjeta({
  item,
  onVerMora,
  onQr,
  onExtra,
  onExtracto,
  onRecibo,
  onCobrar,
  onVerEstadoCuenta
}: ExpensaTarjetaProps) {
  return (
    <div className="p-3.5 rounded-xl bg-[#f5f1e8] dark:bg-slate-950 border border-[#cec8bc] dark:border-slate-800 shadow-xs space-y-3">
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
          onClick={() => onVerMora(item)}
          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
            item.estado === 'Pagado'
              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-400'
              : item.estado === 'Pendiente'
                ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-400'
                : 'bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-400'
          }`}
        >
          {item.estado}
        </button>
      </div>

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

      <div className="grid grid-cols-3 gap-2 bg-[#dfd9ce]/40 dark:bg-slate-900/50 p-2.5 rounded-lg text-xs font-mono">
        <div>
          <div className="text-[10px] text-[#7d776f] dark:text-slate-400 font-sans">Base</div>
          <div className="font-bold text-[#262422] dark:text-white whitespace-nowrap">
            Bs.&nbsp;
            {(item.montoBase !== undefined ? item.montoBase : item.monto - (item.montoAgua || 0)).toFixed(2)}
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
            {item.montoExtra && Number(item.montoExtra) > 0
              ? `+Bs.&nbsp;${Number(item.montoExtra).toFixed(2)}`
              : '—'}
          </div>
        </div>
        <div className="col-span-3 pt-1.5 mt-0.5 border-t border-[#cec8bc]/50 dark:border-slate-800 flex justify-between items-center text-xs">
          <div>
            <span className="text-[10px] text-[#7d776f] dark:text-slate-400 font-sans">Total: </span>
            <span className="font-black text-emerald-800 dark:text-emerald-300 whitespace-nowrap">
              Bs.&nbsp;{item.monto.toFixed(2)}
            </span>
          </div>
          <div>
            <span className="text-[10px] text-[#7d776f] dark:text-slate-400 font-sans">Saldo: </span>
            <span
              className={`font-black whitespace-nowrap ${
                item.saldoPendiente > 0 ? 'text-red-600 dark:text-red-400' : 'text-emerald-700 dark:text-emerald-400'
              }`}
            >
              Bs.&nbsp;{item.saldoPendiente.toFixed(2)}
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-1.5 pt-1">
        <button
          onClick={() => onVerMora(item)}
          className="p-1.5 rounded-lg bg-rose-100 text-rose-800 hover:bg-rose-200 dark:bg-rose-950/60 dark:text-rose-300"
          title="Ver desglose de mora"
        >
          <TrendingUp className="w-4 h-4" />
        </button>
        <button
          onClick={() => onQr(item)}
          className="px-2.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold flex items-center gap-1 shadow-xs"
        >
          <QrCode className="w-3.5 h-3.5" />
          <span>QR</span>
        </button>
        <button
          onClick={() => onExtra(item)}
          className="p-1.5 rounded-lg bg-indigo-100 text-indigo-800 hover:bg-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300"
          title="Registrar extra"
        >
          <PlusCircle className="w-4 h-4" />
        </button>
        <button
          onClick={() => onExtracto(item)}
          className="px-2 py-1.5 rounded-lg bg-blue-100 text-blue-800 hover:bg-blue-200 dark:bg-blue-950/50 dark:text-blue-300 text-xs font-bold flex items-center gap-1"
        >
          <FileText className="w-3.5 h-3.5" />
          <span>Extracto</span>
        </button>
        {item.estado === 'Pagado' ? (
          <button
            onClick={() => onRecibo(item)}
            className="px-2.5 py-1.5 rounded-lg bg-emerald-100 text-emerald-800 hover:bg-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 text-xs font-bold"
          >
            Recibo
          </button>
        ) : (
          <button
            onClick={() => onCobrar(item)}
            className="px-2.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold"
          >
            Cobrar
          </button>
        )}
        <button
          onClick={() => onVerEstadoCuenta(item.idDepartamento)}
          className="p-1.5 rounded-lg text-[#5c5750] hover:text-[#262422] hover:bg-[#ded8cc] dark:hover:bg-slate-800"
        >
          <History className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}
