// frontend/components/expensas/ToastBar.tsx
// Toasts de éxito/error y banner de error de conexión con reintento
'use client'

import React from 'react'
import { CheckCircle2, AlertCircle } from 'lucide-react'

interface ToastBarProps {
  successToast: string | null
  errorToast: string | null
  apiError: string | null
  onRetry: () => void
}

export default function ToastBar({ successToast, errorToast, apiError, onRetry }: ToastBarProps) {
  return (
    <>
      {successToast && (
        <div className="p-4 bg-emerald-100 dark:bg-emerald-950/70 border border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 rounded-2xl flex items-center gap-3 shadow-md animate-in fade-in slide-in-from-top-3 duration-300">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span className="text-xs sm:text-sm font-bold">{successToast}</span>
        </div>
      )}
      {errorToast && (
        <div className="p-4 bg-rose-100 dark:bg-rose-950/70 border border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200 rounded-2xl flex items-center gap-3 shadow-md animate-in fade-in slide-in-from-top-3 duration-300">
          <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
          <span className="text-xs sm:text-sm font-bold">{errorToast}</span>
        </div>
      )}
      {apiError && (
        <div className="p-4 bg-red-100 dark:bg-red-950/70 border border-red-300 dark:border-red-800 text-red-900 dark:text-red-200 rounded-2xl flex items-center justify-between gap-3 shadow-md">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0" />
            <span className="text-xs sm:text-sm font-bold">{apiError}</span>
          </div>
          <button
            onClick={onRetry}
            className="px-3 py-1.5 bg-red-700 hover:bg-red-800 text-white text-xs font-bold rounded-xl transition-all cursor-pointer"
          >
            Reintentar
          </button>
        </div>
      )}
    </>
  )
}
