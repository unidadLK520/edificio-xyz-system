// frontend/app/(copropietario)/agenda/hooks/useAgenda.ts
import { useState, useEffect, useCallback, useMemo } from 'react'
import { useSession } from 'next-auth/react'
import { apiFetch } from '@/lib/api'
import { normalizeRole } from '@/lib/role-routes'
import { INITIAL_RESERVATIONS } from '../../reservas/constants'
import { AgendaEvento, CategoriaEventoAgenda, NuevoEventoForm } from '../types'

function toYMD(dateInput: Date | string): string {
  if (typeof dateInput === 'string') {
    const clean = dateInput.slice(0, 10)
    if (/^\d{4}-\d{2}-\d{2}$/.test(clean)) return clean
  }
  const d = new Date(dateInput)
  if (isNaN(d.getTime())) return ''
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function useAgenda() {
  const hoy = useMemo(() => new Date(), [])
  const { data: session } = useSession()
  const [currentYear, setCurrentYear] = useState<number>(hoy.getFullYear())
  const [currentMonth, setCurrentMonth] = useState<number>(hoy.getMonth()) // 0-11
  const [selectedDate, setSelectedDate] = useState<string>(toYMD(hoy))
  const [filtroCategoria, setFiltroCategoria] = useState<CategoriaEventoAgenda | 'TODAS'>('TODAS')
  const [loading, setLoading] = useState<boolean>(true)
  const [userRole, setUserRole] = useState<string>('COPROPIETARIO')

  const [sistemaEventos, setSistemaEventos] = useState<AgendaEvento[]>([])
  const [manualEventos, setManualEventos] = useState<AgendaEvento[]>([])
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [toastMsg, setToastMsg] = useState<string | null>(null)

  const [form, setForm] = useState<NuevoEventoForm>({
    titulo: '',
    fecha: toYMD(hoy),
    hora: '09:00',
    categoria: 'MANTENIMIENTO',
    tipoMantenimiento: '',
    descripcion: '',
    responsable: 'Administración',
  })

  useEffect(() => {
    const sessionRole =
      (session as { backendUser?: { rol?: string }; user?: { rol?: string } } | null)?.backendUser?.rol ||
      (session as { user?: { rol?: string } } | null)?.user?.rol
    if (sessionRole) {
      setUserRole(normalizeRole(sessionRole))
      return
    }
    if (typeof window !== 'undefined') {
      try {
        const savedRole = localStorage.getItem('user_role')
        if (savedRole) setUserRole(normalizeRole(savedRole))
      } catch {}
    }
  }, [session])

  const puedeEditarAgenda = userRole === 'ADMINISTRADOR' || userRole === 'DIRECTORIO'

  const cargarEventosSistema = useCallback(async () => {
    setLoading(true)
    const acumulados: AgendaEvento[] = []

    // 1. Reservas activas
    INITIAL_RESERVATIONS.forEach((r) => {
      if (r.estado !== 'CANCELADA') {
        acumulados.push({
          id: `RES-${r.id}`,
          titulo: `Reserva: ${r.targetName}`,
          fecha: r.fecha,
          hora: r.turno,
          categoria: 'RESERVA',
          descripcion: r.motivo || 'Reserva de espacio del edificio',
          responsable: `${r.invitados} invitado(s)`,
          origen: 'SISTEMA',
          estado: r.estado,
        })
      }
    })

    try {
      const mm = String(currentMonth + 1).padStart(2, '0')
      const ultimoDia = String(new Date(currentYear, currentMonth + 1, 0).getDate()).padStart(2, '0')
      const desde = `${currentYear}-${mm}-01`
      const hasta = `${currentYear}-${mm}-${ultimoDia}`

      const [resMora, resExp, resCom, resAgenda] = await Promise.allSettled([
        apiFetch('/api/v1/expensas/reglas-mora'),
        apiFetch('/api/v1/expensas?limit=100'),
        apiFetch('/api/v1/comunicados?limit=30'),
        apiFetch(`/api/v1/agenda?desde=${desde}&hasta=${hasta}`),
      ])

      if (resAgenda.status === 'fulfilled' && resAgenda.value.ok) {
        const jsonA = await resAgenda.value.json().catch(() => ({}))
        setManualEventos(Array.isArray(jsonA.data) ? jsonA.data : [])
      } else {
        setManualEventos([])
      }

      // 2. Regla de mora / ciclo mensual
      if (resMora.status === 'fulfilled' && resMora.value.ok) {
        const jsonM = await resMora.value.json().catch(() => ({}))
        const regla = jsonM.data || jsonM
        const mm = String(currentMonth + 1).padStart(2, '0')
        const diaGen = String(Math.min(28, Number(regla?.diaGeneracion || 1))).padStart(2, '0')
        const diaVen = String(Math.min(28, Number(regla?.diaVencimiento || 10))).padStart(2, '0')

        acumulados.push({
          id: `MORA-GEN-${currentYear}-${mm}`,
          titulo: 'Emisión Mensual de Expensas',
          fecha: `${currentYear}-${mm}-${diaGen}`,
          hora: '08:00',
          categoria: 'EXPENSAS',
          descripcion: 'Generación automática de cargos base, agua y extras del mes.',
          responsable: 'Sistema Financiero',
          origen: 'SISTEMA',
          estado: 'Regla Activa',
        })

        acumulados.push({
          id: `MORA-VEN-${currentYear}-${mm}`,
          titulo: 'Fecha Límite de Pago sin Mora',
          fecha: `${currentYear}-${mm}-${diaVen}`,
          hora: '23:59',
          categoria: 'EXPENSAS',
          descripcion: 'Último día para cancelar expensas mensuales sin recargo por mora.',
          responsable: 'Administración / Cobranzas',
          origen: 'SISTEMA',
          estado: 'Vencimiento',
        })
      }

      // 3. Vencimientos reales agrupados por fecha de expensas pendientes
      if (resExp.status === 'fulfilled' && resExp.value.ok) {
        const jsonE = await resExp.value.json().catch(() => ({}))
        const lista = Array.isArray(jsonE.data) ? jsonE.data : []
        const porFecha = new Map<string, number>()
        lista.forEach((e: any) => {
          if (e.estado !== 'Pagado' && e.fechaVencimiento) {
            const ymd = toYMD(e.fechaVencimiento)
            if (ymd) porFecha.set(ymd, (porFecha.get(ymd) || 0) + 1)
          }
        })
        porFecha.forEach((count, fechaYmd) => {
          acumulados.push({
            id: `EXP-VENC-${fechaYmd}`,
            titulo: `Vencimiento de ${count} expensa(s) pendiente(s)`,
            fecha: fechaYmd,
            hora: 'Todo el día',
            categoria: 'EXPENSAS',
            descripcion: `Existen ${count} unidades con saldo pendiente con vencimiento en esta fecha.`,
            responsable: 'Recaudación',
            origen: 'SISTEMA',
            estado: 'Pendiente',
          })
        })
      }

      // 4. Comunicados publicados
      if (resCom.status === 'fulfilled' && resCom.value.ok) {
        const jsonC = await resCom.value.json().catch(() => ({}))
        const listaC = Array.isArray(jsonC.data) ? jsonC.data : []
        listaC.slice(0, 15).forEach((c: any) => {
          const ymd = toYMD(c.fechaPublicacion)
          if (ymd) {
            acumulados.push({
              id: `COM-${c.idComunicado}`,
              titulo: c.titulo,
              fecha: ymd,
              hora: 'Publicado',
              categoria: 'COMUNICADO',
              descripcion: c.contenido,
              responsable: c.canalEnvio || 'Oficial',
              origen: 'SISTEMA',
              estado: 'Emitido',
            })
          }
        })
      }
    } catch {
      // Silencioso para conservar eventos locales si falla red
    } finally {
      setSistemaEventos(acumulados)
      setLoading(false)
    }
  }, [currentYear, currentMonth])

  useEffect(() => {
    cargarEventosSistema()
  }, [cargarEventosSistema])

  const todosEventos = useMemo(() => {
    const combinados = [...manualEventos, ...sistemaEventos]
    return combinados
      .filter((e) => filtroCategoria === 'TODAS' || e.categoria === filtroCategoria)
      .sort((a, b) => a.fecha.localeCompare(b.fecha))
  }, [manualEventos, sistemaEventos, filtroCategoria])

  const eventosDelMes = useMemo(() => {
    const prefix = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}`
    return todosEventos.filter((e) => e.fecha.startsWith(prefix))
  }, [todosEventos, currentYear, currentMonth])

  const eventosDiaSeleccionado = useMemo(() => {
    return todosEventos.filter((e) => e.fecha === selectedDate)
  }, [todosEventos, selectedDate])

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11)
      setCurrentYear((y) => y - 1)
    } else {
      setCurrentMonth((m) => m - 1)
    }
  }

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0)
      setCurrentYear((y) => y + 1)
    } else {
      setCurrentMonth((m) => m + 1)
    }
  }

  const handleGoToday = () => {
    const now = new Date()
    setCurrentYear(now.getFullYear())
    setCurrentMonth(now.getMonth())
    setSelectedDate(toYMD(now))
  }

  const handleCrearEvento = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault()
    const titulo = form.titulo.trim()
    if (!titulo || !form.fecha) {
      throw new Error('El título y la fecha son obligatorios')
    }

    if (form.categoria === 'MANTENIMIENTO') {
      if (!form.tipoMantenimiento) {
        throw new Error('Debes seleccionar el tipo de mantenimiento (Preventivo o Correctivo)')
      }

      const payload: {
        titulo: string
        tipo: 'PREVENTIVO' | 'CORRECTIVO'
        fechaProgramada: string
        ubicacionTipo: 'AREA_COMUN'
        hora?: string
        descripcion?: string
        responsable?: string
      } = {
        titulo,
        tipo: form.tipoMantenimiento,
        fechaProgramada: form.fecha,
        ubicacionTipo: 'AREA_COMUN',
      }
      if (form.hora.trim()) payload.hora = form.hora.trim()
      if (form.descripcion.trim()) payload.descripcion = form.descripcion.trim()
      if (form.responsable.trim()) payload.responsable = form.responsable.trim()

      const res = await apiFetch('/api/v1/mantenimientos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        throw new Error(data?.message || data?.error || 'No se pudo registrar el mantenimiento')
      }
    } else {
      const payload: {
        titulo: string
        fecha: string
        categoria: 'ASAMBLEA'
        hora?: string
        descripcion?: string
        responsable?: string
      } = {
        titulo,
        fecha: form.fecha,
        categoria: 'ASAMBLEA',
      }
      if (form.hora.trim()) payload.hora = form.hora.trim()
      if (form.descripcion.trim()) payload.descripcion = form.descripcion.trim()
      if (form.responsable.trim()) payload.responsable = form.responsable.trim()

      const res = await apiFetch('/api/v1/agenda', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        throw new Error(data?.message || data?.error || 'No se pudo registrar el evento')
      }
    }

    setSelectedDate(form.fecha)
    setIsModalOpen(false)
    setForm((p) => ({ ...p, titulo: '', descripcion: '', tipoMantenimiento: '' }))
    await cargarEventosSistema()
    setToastMsg(`Evento "${titulo}" agregado al calendario.`)
    setTimeout(() => setToastMsg(null), 4000)
  }

  const handleEliminarEventoManual = async (id: string): Promise<void> => {
    if (!id.startsWith('evento-')) return
    const idEvento = id.replace(/^evento-/, '')
    try {
      const res = await apiFetch(`/api/v1/agenda/${idEvento}`, {
        method: 'DELETE',
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setToastMsg(data?.message || data?.error || 'No se pudo eliminar el evento.')
        setTimeout(() => setToastMsg(null), 4000)
        return
      }
      await cargarEventosSistema()
      setToastMsg('Evento eliminado de la agenda.')
      setTimeout(() => setToastMsg(null), 3500)
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error de conexión al eliminar el evento.'
      setToastMsg(msg)
      setTimeout(() => setToastMsg(null), 4000)
    }
  }

  return {
    currentYear,
    currentMonth,
    selectedDate,
    setSelectedDate,
    filtroCategoria,
    setFiltroCategoria,
    loading,
    puedeEditarAgenda,
    todosEventos,
    eventosDelMes,
    eventosDiaSeleccionado,
    isModalOpen,
    setIsModalOpen,
    toastMsg,
    form,
    setForm,
    handlePrevMonth,
    handleNextMonth,
    handleGoToday,
    handleCrearEvento,
    handleEliminarEventoManual,
    cargarEventosSistema,
  }
}
