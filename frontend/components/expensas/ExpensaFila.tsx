// frontend/components/expensas/ExpensaFila.tsx
// Fila de la tabla de escritorio para una expensa
'use client'

import React from 'react'
import { QrCode, Edit2, PlusCircle, FileText, History, TrendingUp } from 'lucide-react'
import { ExpensaItem } from './types'

interface ExpensaFilaProps {
  item: ExpensaItem
  onVerMora: (item: ExpensaItem) => void
  onQr: (item: ExpensaItem) => void
  onEditar: (item: ExpensaItem) => void
  onExtra: (item: ExpensaItem) => void
  onExtracto: (item: ExpensaItem) => void
  onRecibo: (item: ExpensaItem) => void
  onCobrar: (item: ExpensaItem) => void
  onVerEstadoCuenta: (idDepartamento: number) => void
}

export default function ExpensaFila({
  item,
  onVerMora,
  onQr,
  onEditar,
  onExtra,
  onExtracto,
  onRecibo,
  onCobrar,
  onVerEstadoCuenta
}: ExpensaFilaProps) {
  return (
    <tr className="hover:bg-[#dfd9ce]/40 dark:hover:bg-slate-800/40 transition-colors">
      <td className="py-2.5 px-2 whitespace-nowrap">
        <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-extrabold bg-blue-100 text-blue-900 dark:bg-blue-950/80 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
          {item.departamento?.tipologia?.includes('Tipo')
            ? item.departamento.tipologia
            : `Tipo ${item.departamento?.tipologia || 'A'}`}
        </span>
      </td>

      <td className="py-2.5 px-1.5 font-extrabold text-xs sm:text-sm text-[#262422] dark:text-white font-mono whitespace-nowrap">
        {item.departamento?.numero || item.idDepartamento}
      </td>

      <td className="py-2.5 px-2">
        <div
          className="font-bold text-[#262422] dark:text-white leading-tight truncate max-w-[130px] lg:max-w-[170px]"
          title={item.propietarioNombre}
        >
          {item.propietarioNombre || 'Propietario Titular'}
        </div>
        {item.inquilinoNombre && item.inquilinoNombre !== '—' && (
          <div
            className="text-[10px] text-[#7d776f] dark:text-slate-400 truncate max-w-[130px]"
            title={item.inquilinoNombre}
          >
            Ocupante: {item.inquilinoNombre}
          </div>
        )}
        {item.pagadoPor && (
          <div className="text-[9px] text-emerald-700 dark:text-emerald-400 font-semibold truncate max-w-[130px]">
            Pagó: {item.pagadoPor}
          </div>
        )}
      </td>

      <td className="py-2.5 px-2 font-mono text-xs whitespace-nowrap">{item.periodo}</td>

      <td className="py-2.5 px-2 font-mono text-right font-bold text-[#262422] dark:text-white whitespace-nowrap text-xs">
        Bs.&nbsp;{(item.montoBase !== undefined ? item.montoBase : item.monto - (item.montoAgua || 0)).toFixed(2)}
      </td>

      <td className="py-2.5 px-1.5 font-mono text-right font-bold text-blue-700 dark:text-blue-400 whitespace-nowrap text-xs">
        Bs.&nbsp;{(item.montoAgua || 0).toFixed(2)}
      </td>

      <td className="py-2.5 px-1.5 font-mono text-right text-indigo-700 dark:text-indigo-400 whitespace-nowrap text-xs">
        <span className="font-bold">
          {item.montoExtra && Number(item.montoExtra) > 0
            ? `+Bs. ${Number(item.montoExtra).toFixed(2)}`
            : '—'}
        </span>
        {Boolean(item.montoExtra && Number(item.montoExtra) > 0) && (
          <div
            className="text-[9px] text-[#7d776f] dark:text-slate-400 truncate max-w-[80px] ml-auto"
            title={item.extraConcepto}
          >
            {item.extraConcepto || 'Extra'}
          </div>
        )}
      </td>

      <td className="py-2.5 px-2 font-mono text-right whitespace-nowrap">
        <span className="font-extrabold text-emerald-800 dark:text-emerald-300 text-xs">
          Bs.&nbsp;{item.monto.toFixed(2)}
        </span>
      </td>

      <td className="py-2.5 px-2 font-bold font-mono text-right whitespace-nowrap text-xs">
        <span
          className={
            item.saldoPendiente > 0
              ? 'text-red-600 dark:text-red-400'
              : 'text-emerald-700 dark:text-emerald-400'
          }
        >
          Bs.&nbsp;{item.saldoPendiente.toFixed(2)}
        </span>
      </td>

      <td className="py-2.5 px-1.5 text-center whitespace-nowrap">
        <button
          type="button"
          onClick={() => onVerMora(item)}
          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-extrabold cursor-pointer transition-transform hover:scale-105 ${
            item.estado === 'Pagado'
              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-400'
              : item.estado === 'Pendiente'
                ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-400'
                : 'bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-400'
          }`}
          title="Click para ver el cálculo y desglose de mora acumulada"
        >
          {item.estado}
        </button>
      </td>

      <td className="py-2.5 px-2 text-right whitespace-nowrap">
        <div className="flex items-center justify-end gap-1">
          <button
            onClick={() => onVerMora(item)}
            className="p-1 rounded-lg bg-rose-100 text-rose-800 hover:bg-rose-200 dark:bg-rose-950/60 dark:text-rose-300 transition-all cursor-pointer"
            title="Ver cómo se calculó y acumuló la mora mes a mes (Requerimiento C 3)"
          >
            <TrendingUp className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => onQr(item)}
            className="px-1.5 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-[11px] font-bold transition-all cursor-pointer flex items-center gap-0.5 shadow-xs"
            title="Simulador de Cobro QR (Requerimiento C 4.1, 4.2, 4.3)"
          >
            <QrCode className="w-3.5 h-3.5" />
            <span className="text-[10px]">QR</span>
          </button>

          <button
            onClick={() => onEditar(item)}
            className="p-1 rounded-lg bg-amber-100 text-amber-800 hover:bg-amber-200 dark:bg-amber-950/60 dark:text-amber-300 transition-all cursor-pointer"
            title="Editar montos de Expensa Base y Agua (Requerimiento C 2.1, 2.2, 2.3)"
          >
            <Edit2 className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => onExtra(item)}
            className="p-1 rounded-lg bg-indigo-100 text-indigo-800 hover:bg-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 transition-all cursor-pointer"
            title="Registrar monto extra individual (ej. Cuota Extraordinaria, Pintura, etc.)"
          >
            <PlusCircle className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => onExtracto(item)}
            className="p-1 rounded-lg bg-blue-100 text-blue-800 hover:bg-blue-200 dark:bg-blue-950/50 dark:text-blue-300 transition-all cursor-pointer"
            title="Ver extracto y desglose analítico de lo que se cobra"
          >
            <FileText className="w-3.5 h-3.5" />
          </button>

          {item.estado === 'Pagado' ? (
            <button
              onClick={() => onRecibo(item)}
              className="px-2 py-1 rounded-lg bg-emerald-100 text-emerald-800 hover:bg-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 text-[11px] font-bold transition-all cursor-pointer"
              title="Ver Recibo Oficial de Caja"
            >
              Recibo
            </button>
          ) : (
            <button
              onClick={() => onCobrar(item)}
              className="px-2 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-bold cursor-pointer"
              title="Cobrar expensa"
            >
              Cobrar
            </button>
          )}

          <button
            onClick={() => onVerEstadoCuenta(item.idDepartamento)}
            className="p-1 rounded-lg text-[#5c5750] hover:text-[#262422] hover:bg-[#ded8cc] dark:hover:bg-slate-800"
            title="Ver Estado de Cuenta"
          >
            <History className="w-4 h-4" />
          </button>
        </div>
      </td>
    </tr>
  )
}
