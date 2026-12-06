// frontend/app/(copropietario)/agenda/hooks/useAgenda.ts
import { useState, useEffect, useCallback, useMemo } from 'react'
import { apiFetch } from '@/lib/api'
import { INITIAL_RESERVATIONS } from '../../reservas/constants'
import { AgendaEvento, CategoriaEventoAgenda, NuevoEventoForm } from '../types'

const STORAGE_KEY_AGENDA = 'edificio_xyz_agenda_manual_v1'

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
    descripcion: '',
    responsable: 'Administración',
  })

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedRole = localStorage.getItem('user_role')
      if (savedRole) setUserRole(savedRole.toUpperCase())

      try {
        const raw = localStorage.getItem(STORAGE_KEY_AGENDA)
        if (raw) {
          const parsed = JSON.parse(raw)
          if (Array.isArray(parsed)) setManualEventos(parsed)
        } else {
          const mm = String(hoy.getMonth() + 1).padStart(2, '0')
          const yyyy = hoy.getFullYear()
          const seed: AgendaEvento[] = [
            {
              id: 'AG-SEED-1',
              titulo: 'Mantenimiento Preventivo de Ascensores',
              fecha: `${yyyy}-${mm}-12`,
              hora: '09:00 - 12:00',
              categoria: 'MANTENIMIENTO',
              descripcion: 'Revisión técnica mensual de cabina, cables y sensores de emergencia.',
              responsable: 'Técnico de Mantenimiento',
              origen: 'MANUAL',
              estado: 'Programado',
            },
            {
              id: 'AG-SEED-2',
              titulo: 'Asamblea Ordinaria de Copropietarios',
              fecha: `${yyyy}-${mm}-18`,
              hora: '19:30',
              categoria: 'ASAMBLEA',
              descripcion: 'Presentación de balance mensual, ejecución de presupuesto y acuerdos.',
              responsable: 'Directorio & Administración',
              origen: 'MANUAL',
              estado: 'Convocada',
            },
          ]
          setManualEventos(seed)
          localStorage.setItem(STORAGE_KEY_AGENDA, JSON.stringify(seed))
        }
      } catch {}
    }
  }, [hoy])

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
      const [resMora, resExp, resCom] = await Promise.allSettled([
        apiFetch('/api/v1/expensas/reglas-mora'),
        apiFetch('/api/v1/expensas?limit=100'),
        apiFetch('/api/v1/comunicados?limit=30'),
      ])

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

  const handleCrearEvento = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.titulo.trim() || !form.fecha) return

    const nuevo: AgendaEvento = {
      id: `AG-${Date.now()}`,
      titulo: form.titulo.trim(),
      fecha: form.fecha,
      hora: form.hora || '09:00',
      categoria: form.categoria,
      descripcion: form.descripcion.trim(),
      responsable: form.responsable.trim() || 'Administración',
      origen: 'MANUAL',
      estado: 'Programado',
    }

    const updated = [nuevo, ...manualEventos]
    setManualEventos(updated)
    try {
      localStorage.setItem(STORAGE_KEY_AGENDA, JSON.stringify(updated))
    } catch {}
    setSelectedDate(nuevo.fecha)
    setIsModalOpen(false)
    setForm((p) => ({ ...p, titulo: '', descripcion: '' }))
    setToastMsg(`Evento "${nuevo.titulo}" agregado al calendario.`)
    setTimeout(() => setToastMsg(null), 4000)
  }

  const handleEliminarEventoManual = (id: string) => {
    const updated = manualEventos.filter((e) => e.id !== id)
    setManualEventos(updated)
    try {
      localStorage.setItem(STORAGE_KEY_AGENDA, JSON.stringify(updated))
    } catch {}
    setToastMsg('Evento eliminado de la agenda.')
    setTimeout(() => setToastMsg(null), 3500)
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
