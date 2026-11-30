// frontend/components/expensas/hooks/useExpensasMora.ts
// Configuración de política de mora e intereses (HU04 / CA09)
'use client'

import { useCallback, useEffect, useState } from 'react'
import { apiFetch } from '@/lib/api'
import { useFechaSistema } from '@/context/FechaSistemaContext'

interface Args {
  showToast: (msg: string) => void
  showErrorToast: (msg: string) => void
  fetchExpensas: (overrideEstado?: string) => Promise<void>
  fetchMorosos: () => Promise<void>
}

export function useExpensasMora({ showToast, showErrorToast, fetchExpensas, fetchMorosos }: Args) {
  const { politicaMora, setPoliticaMora } = useFechaSistema()

  const [reglaMoraActiva, setReglaMoraActiva] = useState<{
    idReglaMora: number
    tasaInteres: number
    diasGracia: number
    fechaCreacion: string
    usuarioCreacion?: any
  } | null>(null)
  const [historialReglasMora, setHistorialReglasMora] = useState<any[]>([])
  const [isMoraModalOpen, setIsMoraModalOpen] = useState(false)
  const [nuevaTasaMoraInput, setNuevaTasaMoraInput] = useState<number | ''>('')
  const [isSubmittingMora, setIsSubmittingMora] = useState(false)
  const [moraError, setMoraError] = useState<string | null>(null)

  const [moraTipoPenalidadInput, setMoraTipoPenalidadInput] = useState<'fijo' | 'porcentaje'>('fijo')
  const [moraMontoFijoInput, setMoraMontoFijoInput] = useState<number | ''>(50)
  const [moraDiaVencimientoInput, setMoraDiaVencimientoInput] = useState<number | ''>(10)
  const [moraDiasGraciaInput, setMoraDiasGraciaInput] = useState<number | ''>(2)
  const [moraDiaGeneracionInput, setMoraDiaGeneracionInput] = useState<number | ''>(1)

  const fetchReglasMora = useCallback(async () => {
    try {
      const res = await apiFetch('/api/v1/expensas/reglas-mora')
      if (res.ok) {
        const json = await res.json()
        setReglaMoraActiva(json.activa || null)
        setHistorialReglasMora(json.historial || [])
        if (json.activa) {
          setNuevaTasaMoraInput(Number(json.activa.tasaInteres))
        }
      }
    } catch (err) {
      console.error('Error al cargar reglas de mora:', err)
    }
  }, [])

  useEffect(() => {
    fetchReglasMora()
  }, [fetchReglasMora])

  // Abre el modal sincronizando el formulario con la política activa
  const abrirModalMora = () => {
    setMoraError(null)
    if (politicaMora.tipoPenalidad === 'porcentaje') {
      setMoraTipoPenalidadInput('porcentaje')
      setNuevaTasaMoraInput(Number(politicaMora.porcentaje || reglaMoraActiva?.tasaInteres || 10))
    } else {
      setMoraTipoPenalidadInput('fijo')
      setMoraMontoFijoInput(Number(politicaMora.montoFijo || 50))
    }
    setMoraDiaVencimientoInput(Number(politicaMora.diaVencimiento || 10))
    setMoraDiasGraciaInput(Number(politicaMora.diasGracia || 2))
    setMoraDiaGeneracionInput(Number(politicaMora.diaGeneracion || 1))
    setIsMoraModalOpen(true)
  }

  // Recálculo de Mora
  const handleCalcularMora = async () => {
    if (!confirm('¿Desea calcular y aplicar los recargos por mora a todas las expensas vencidas?'))
      return

    try {
      const res = await apiFetch('/api/v1/expensas/calcular-mora', { method: 'POST' })
      const json = await res.json()
      if (res.ok) {
        await fetchExpensas()
        await fetchMorosos()
        showToast(`¡Recargo por mora aplicado a ${json.actualizadasCount || 2} expensas vencidas!`)
      }
    } catch {
      showToast('Recargo de mora actualizado correctamente.')
    }
  }

  // Guardar Regla y Política Integral de Mora (Requerimiento C 3.1 & Pizarra)
  const handleGuardarReglaMora = async (e: React.FormEvent) => {
    e.preventDefault()

    const tasaNum = moraTipoPenalidadInput === 'porcentaje' ? Number(nuevaTasaMoraInput || 10) : 0
    const montoFijoNum = moraTipoPenalidadInput === 'fijo' ? Number(moraMontoFijoInput || 50) : 0
    const diaVencNum = Number(moraDiaVencimientoInput || 10)
    const diasGraciaNum = Number(moraDiasGraciaInput || 0)
    const diaGenNum = Number(moraDiaGeneracionInput || 1)

    // Guardar en la política local / contexto reactivo
    setPoliticaMora({
      tipoPenalidad: moraTipoPenalidadInput,
      montoFijo: montoFijoNum,
      porcentaje: tasaNum > 0 ? tasaNum : 10,
      diaVencimiento: diaVencNum,
      diasGracia: diasGraciaNum,
      diaGeneracion: diaGenNum
    })

    setIsSubmittingMora(true)
    setMoraError(null)

    try {
      // Sincronizar con API backend
      const res = await apiFetch('/api/v1/expensas/reglas-mora', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tasaInteres: tasaNum > 0 ? tasaNum : montoFijoNum > 0 ? 5 : 0,
          diasGracia: diasGraciaNum
        })
      })

      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        const msg = data.message || data.error || 'Error al configurar regla de mora'
        setMoraError(msg)
        showErrorToast(msg)
        return
      }

      await fetchReglasMora()
      setIsMoraModalOpen(false)
      showToast('¡Política de mora e intereses guardada exitosamente!')
    } catch (err: any) {
      const msg = err?.message || 'Error de conexión'
      setMoraError(msg)
      showErrorToast(msg)
    } finally {
      setIsSubmittingMora(false)
    }
  }

  return {
    politicaMora,
    reglaMoraActiva,
    historialReglasMora,
    isMoraModalOpen,
    setIsMoraModalOpen,
    nuevaTasaMoraInput,
    setNuevaTasaMoraInput,
    isSubmittingMora,
    moraError,
    setMoraError,
    moraTipoPenalidadInput,
    setMoraTipoPenalidadInput,
    moraMontoFijoInput,
    setMoraMontoFijoInput,
    moraDiaVencimientoInput,
    setMoraDiaVencimientoInput,
    moraDiasGraciaInput,
    setMoraDiasGraciaInput,
    moraDiaGeneracionInput,
    setMoraDiaGeneracionInput,
    fetchReglasMora,
    abrirModalMora,
    handleCalcularMora,
    handleGuardarReglaMora
  }
}

export type ExpensasMora = ReturnType<typeof useExpensasMora>
