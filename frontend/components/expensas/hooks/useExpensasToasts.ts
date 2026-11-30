// frontend/components/expensas/hooks/useExpensasToasts.ts
'use client'

import { useCallback, useState } from 'react'

export function useExpensasToasts() {
  const [successToast, setSuccessToast] = useState<string | null>(null)
  const [errorToast, setErrorToast] = useState<string | null>(null)
  const [modalError, setModalError] = useState<string | null>(null)

  const showToast = useCallback((msg: string) => {
    setSuccessToast(msg)
    setTimeout(() => setSuccessToast(null), 4000)
  }, [])

  const showErrorToast = useCallback((msg: string) => {
    setErrorToast(msg)
    setModalError(msg)
    setTimeout(() => setErrorToast(null), 6000)
  }, [])

  return {
    successToast,
    errorToast,
    modalError,
    setModalError,
    showToast,
    showErrorToast
  }
}

export type ExpensasToasts = ReturnType<typeof useExpensasToasts>
