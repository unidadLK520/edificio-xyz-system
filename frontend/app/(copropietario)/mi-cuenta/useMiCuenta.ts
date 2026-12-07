// frontend/app/(copropietario)/mi-cuenta/useMiCuenta.ts
import { useCallback, useEffect, useState } from 'react'
import { apiFetch } from '@/lib/api'
import { ExpensaMiCuentaItem } from './types'

export function useMiCuenta() {
  const [expensas, setExpensas] = useState<ExpensaMiCuentaItem[]>([])
  const [cargando, setCargando] = useState(true)
  const [errorCarga, setErrorCarga] = useState<string | null>(null)
  const [mensajeExito, setMensajeExito] = useState<string | null>(null)

  const cargarExpensas = useCallback(async () => {
    setCargando(true)
    setErrorCarga(null)
    try {
      const res = await apiFetch('/api/v1/mi-cuenta')
      const json = await res.json().catch(() => ({}))
      if (!res.ok) {
        setErrorCarga(json?.message || json?.error || 'No se pudieron cargar las expensas')
        setExpensas([])
        return
      }
      setExpensas(Array.isArray(json?.data) ? json.data : [])
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error de conexión al cargar las expensas'
      setErrorCarga(msg)
      setExpensas([])
    } finally {
      setCargando(false)
    }
  }, [])

  useEffect(() => {
    cargarExpensas()
  }, [cargarExpensas])

  const notificarPagoExitoso = useCallback((mensaje: string) => {
    setMensajeExito(mensaje)
    setTimeout(() => {
      setMensajeExito(null)
    }, 6000)
  }, [])

  return {
    expensas,
    cargando,
    errorCarga,
    mensajeExito,
    setMensajeExito,
    cargarExpensas,
    notificarPagoExitoso,
  }
}
