// frontend/app/(copropietario)/reservas/page.tsx
// Módulo de Gestión y Disponibilidad de Habitaciones/Departamentos y Áreas Comunes
// Requerimiento: Consulta de disponibilidad de espacio y solicitud de reservas para residentes

'use client'

import React, { useState, useEffect, useMemo, useCallback } from 'react'
import {
  CalendarCheck,
  Calendar,
  Clock,
  Users,
  Plus,
  CheckCircle2,
  AlertCircle,
  X,
  Flame,
  PartyPopper,
  Waves,
  Briefcase,
  ShieldAlert,
  Trash2,
  BedDouble,
  Search,
  Filter,
  Check,
  DoorOpen,
  Building2,
  Home,
  Layers,
  KeyRound,
  Sparkles,
  Smartphone
} from 'lucide-react'
import { apiFetch } from '@/lib/api'

interface CommonArea {
  id: string
  name: string
  category: 'Quincho / Terraza' | 'Eventos Sociales' | 'Recreación' | 'Trabajo y Reuniones'
  capacity: number
  costoGarantia: number
  costoLimpieza: number
  horario: string
  icon: React.ComponentType<{ className?: string }>
  description: string
  equipamiento: string[]
  badgeColor?: string
}

interface DepartamentoUnidad {
  idDepartamento: number
  numero: string
  piso?: number
  areaM2?: number
  estado: string // 'Disponible' | 'Ocupado' | 'Desocupado' | 'EnVenta' | 'EnAlquiler'
  tipologia?: string
  tipo?: { idTipo: number; nombre: string; montoExpensa: number }
  propietario?: { idPersona: number; nombres: string; apellidos: string }
  ocupanteActual?: { idPersona: number; nombres: string; apellidos: string }
  parqueos?: any[]
  bauleras?: any[]
}

interface Reservation {
  id: string
  targetType: 'HABITACION' | 'AREA_COMUN'
  targetId: string | number
  targetName: string
  fecha: string
  turno: string
  invitados: number
  estado: 'CONFIRMADA' | 'PENDIENTE' | 'CANCELADA'
  montoGarantia: number
  montoLimpieza: number
  fechaSolicitud: string
  motivo?: string
}

const COMMON_AREAS: CommonArea[] = [
  {
    id: 'parrillero',
    name: 'Churrasquera & Parrillero VIP',
    category: 'Quincho / Terraza',
    capacity: 25,
    costoGarantia: 200,
    costoLimpieza: 80,
    horario: '11:00 a 23:00 (Turnos Almuerzo y Cena)',
    icon: Flame,
    description:
      'Parrilla de acero inoxidable con mesones de granito, juego de comedor y congeladora para eventos familiares.',
    equipamiento: [
      'Parrilla a carbón y chimenea con extractor',
      'Mesas y sillas para 25 personas',
      'Visicooler / Congeladora cervecera',
      'Lavaplatos y mesón de apoyo'
    ],
    badgeColor:
      'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-800'
  },
  {
    id: 'salon',
    name: 'Salón de Eventos & Multiuso',
    category: 'Eventos Sociales',
    capacity: 60,
    costoGarantia: 500,
    costoLimpieza: 150,
    horario: '14:00 a 01:00',
    icon: PartyPopper,
    description:
      'Espacio climatizado ideal para cumpleaños, aniversarios, graduaciones y reuniones familiares o de asamblea.',
    equipamiento: [
      'Aire Acondicionado central',
      'Sistema de sonido Bluetooth integrado',
      'Cocineta equipada con microondas',
      'Batería de baños privados H/M'
    ],
    badgeColor:
      'bg-purple-100 dark:bg-purple-950/60 text-purple-800 dark:text-purple-300 border-purple-300 dark:border-purple-800'
  },
  {
    id: 'piscina',
    name: 'Piscina Climatizada & Deck',
    category: 'Recreación',
    capacity: 15,
    costoGarantia: 100,
    costoLimpieza: 0,
    horario: '09:00 a 19:00',
    icon: Waves,
    description:
      'Piscina temperada con deck de descanso, sombrillas y vestidores con duchas higiénicas.',
    equipamiento: [
      'Reposeras de descanso anatómicas',
      'Duchas solares de desinfección',
      'Vestidores H/M y lockers',
      'Salvavidas reglamentarios'
    ],
    badgeColor:
      'bg-cyan-100 dark:bg-cyan-950/60 text-cyan-800 dark:text-cyan-300 border-cyan-300 dark:border-cyan-800'
  },
  {
    id: 'cowork',
    name: 'Sala de Co-Work & Directorio',
    category: 'Trabajo y Reuniones',
    capacity: 10,
    costoGarantia: 0,
    costoLimpieza: 0,
    horario: '07:00 a 22:00',
    icon: Briefcase,
    description:
      'Ambiente silencioso con conexión de fibra óptica de alta velocidad, ideal para teletrabajo o juntas de comité.',
    equipamiento: [
      'WiFi de alta velocidad 500 Mbps',
      'Pantalla 65" para presentaciones',
      'Pizarra acrílica de trabajo',
      'Tomas eléctricas y USB dedicadas'
    ],
    badgeColor:
      'bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border-blue-300 dark:border-blue-800'
  }
]

// Unidades por defecto si no hay conexión o carga inicial
const DEFAULT_DEPARTAMENTOS: DepartamentoUnidad[] = [
  {
    idDepartamento: 101,
    numero: '101',
    piso: 1,
    areaM2: 75,
    estado: 'Disponible',
    tipologia: 'Tipo A'
  },
  {
    idDepartamento: 102,
    numero: '102',
    piso: 1,
    areaM2: 85,
    estado: 'Ocupado',
    tipologia: 'Tipo B'
  },
  {
    idDepartamento: 103,
    numero: '103',
    piso: 1,
    areaM2: 95,
    estado: 'Disponible',
    tipologia: 'Tipo C'
  },
  {
    idDepartamento: 201,
    numero: '201',
    piso: 2,
    areaM2: 75,
    estado: 'Disponible',
    tipologia: 'Tipo A'
  },
  {
    idDepartamento: 202,
    numero: '202',
    piso: 2,
    areaM2: 85,
    estado: 'Ocupado',
    tipologia: 'Tipo B'
  },
  {
    idDepartamento: 301,
    numero: '301',
    piso: 3,
    areaM2: 120,
    estado: 'Disponible',
    tipologia: 'Tipo C'
  },
  {
    idDepartamento: 302,
    numero: '302',
    piso: 3,
    areaM2: 85,
    estado: 'Ocupado',
    tipologia: 'Tipo B'
  },
  {
    idDepartamento: 401,
    numero: '401',
    piso: 4,
    areaM2: 130,
    estado: 'Disponible',
    tipologia: 'Tipo C'
  }
]

const INITIAL_RESERVATIONS: Reservation[] = [
  {
    id: 'RES-2026-0901',
    targetType: 'AREA_COMUN',
    targetId: 'parrillero',
    targetName: 'Churrasquera & Parrillero VIP',
    fecha: '2026-12-05',
    turno: 'Turno Noche (18:00 - 23:00)',
    invitados: 18,
    estado: 'CONFIRMADA',
    montoGarantia: 200,
    montoLimpieza: 80,
    fechaSolicitud: '2026-11-20',
    motivo: 'Cena de cumpleaños familiar'
  },
  {
    id: 'RES-2026-0902',
    targetType: 'HABITACION',
    targetId: 101,
    targetName: 'Habitación / Dpto 101 (Piso 1 • Tipo A)',
    fecha: '2026-12-10',
    turno: 'Estadía Temporal (Check-in 14:00 - Check-out 11:00)',
    invitados: 2,
    estado: 'CONFIRMADA',
    montoGarantia: 150,
    montoLimpieza: 50,
    fechaSolicitud: '2026-11-24',
    motivo: 'Alojamiento para visitas familiares'
  }
]

export default function ReservasPage() {
  const [departamentos, setDepartamentos] = useState<DepartamentoUnidad[]>(DEFAULT_DEPARTAMENTOS)
  const [isLoadingDeptos, setIsLoadingDeptos] = useState<boolean>(true)
  const [reservations, setReservations] = useState<Reservation[]>(INITIAL_RESERVATIONS)
  const [isNewModalOpen, setIsNewModalOpen] = useState(false)
  const [activeTab, setActiveTab] = useState<'HABITACIONES' | 'AREAS' | 'MIS_RESERVAS'>(
    'HABITACIONES'
  )
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  // Filtros de Habitaciones
  const [filtroEspacio, setFiltroEspacio] = useState<'TODAS' | 'DISPONIBLES' | 'OCUPADAS'>('TODAS')
  const [filtroPiso, setFiltroPiso] = useState<string>('TODOS')
  const [searchTermDepto, setSearchTermDepto] = useState('')

  // Formulario modal
  const [formTargetType, setFormTargetType] = useState<'HABITACION' | 'AREA_COMUN'>('HABITACION')
  const [formTargetId, setFormTargetId] = useState<string>('101')
  const [formFecha, setFormFecha] = useState('2026-12-15')
  const [formTurno, setFormTurno] = useState('Estadía Temporal (Check-in 14:00 - Check-out 11:00)')
  const [formInvitados, setFormInvitados] = useState(2)
  const [formMotivo, setFormMotivo] = useState('')
  const [formAceptaReglamento, setFormAceptaReglamento] = useState(false)

  // Cargar departamentos reales desde la API
  const fetchDepartamentos = useCallback(async () => {
    setIsLoadingDeptos(true)
    try {
      const res = await apiFetch('/api/v1/departamentos?limit=100')
      if (res.ok) {
        const json = await res.json()
        if (json.data && Array.isArray(json.data) && json.data.length > 0) {
          const mapped: DepartamentoUnidad[] = json.data.map((d: any) => ({
            idDepartamento: d.idDepartamento,
            numero: d.numero,
            piso: d.piso ? Number(d.piso) : 1,
            areaM2: d.areaM2 ? Number(d.areaM2) : 80,
            estado: d.estado || 'Disponible',
            tipologia: d.tipo?.nombre || d.tipologia || 'General',
            tipo: d.tipo,
            propietario: d.propietario,
            ocupanteActual: d.ocupanteActual
          }))
          setDepartamentos(mapped)
        }
      }
    } catch (err) {
      console.warn('Usando departamentos locales por defecto:', err)
    } finally {
      setIsLoadingDeptos(false)
    }
  }, [])

  useEffect(() => {
    fetchDepartamentos()
  }, [fetchDepartamentos])

  // Cálculos de disponibilidad en tiempo real
  const habitacionesDisponibles = useMemo(() => {
    return departamentos.filter(
      (d) => d.estado?.toLowerCase() === 'disponible' || d.estado?.toLowerCase() === 'desocupado'
    )
  }, [departamentos])

  const habitacionesOcupadas = useMemo(() => {
    return departamentos.filter(
      (d) => d.estado?.toLowerCase() !== 'disponible' && d.estado?.toLowerCase() !== 'desocupado'
    )
  }, [departamentos])

  const pisosDisponibles = useMemo(() => {
    const setPisos = new Set<number>()
    departamentos.forEach((d) => {
      if (d.piso) setPisos.add(d.piso)
    })
    return Array.from(setPisos).sort((a, b) => a - b)
  }, [departamentos])

  const departamentosFiltrados = useMemo(() => {
    return departamentos.filter((d) => {
      const esLibre =
        d.estado?.toLowerCase() === 'disponible' || d.estado?.toLowerCase() === 'desocupado'
      const matchEspacio =
        filtroEspacio === 'TODAS' ||
        (filtroEspacio === 'DISPONIBLES' && esLibre) ||
        (filtroEspacio === 'OCUPADAS' && !esLibre)

      const matchPiso = filtroPiso === 'TODOS' || String(d.piso) === filtroPiso

      const term = searchTermDepto.trim().toLowerCase()
      const matchSearch =
        !term ||
        d.numero.toLowerCase().includes(term) ||
        (d.tipologia && d.tipologia.toLowerCase().includes(term))

      return matchEspacio && matchPiso && matchSearch
    })
  }, [departamentos, filtroEspacio, filtroPiso, searchTermDepto])

  // Abrir modal pre-seleccionando una habitación
  const handleReservarHabitacion = (depto: DepartamentoUnidad) => {
    setFormTargetType('HABITACION')
    setFormTargetId(String(depto.idDepartamento))
    setFormTurno('Estadía Temporal (Check-in 14:00 - Check-out 11:00)')
    setFormInvitados(2)
    setFormMotivo(`Reserva de unidad habitacional #${depto.numero}`)
    setFormAceptaReglamento(false)
    setIsNewModalOpen(true)
  }

  // Abrir modal pre-seleccionando un área común
  const handleReservarArea = (area: CommonArea) => {
    setFormTargetType('AREA_COMUN')
    setFormTargetId(area.id)
    setFormTurno('Turno Noche (18:00 - 23:00)')
    setFormInvitados(10)
    setFormMotivo(`Reserva de ${area.name}`)
    setFormAceptaReglamento(false)
    setIsNewModalOpen(true)
  }

  const handleCreateReservation = (e: React.FormEvent) => {
    e.preventDefault()
    if (!formAceptaReglamento) {
      alert('Debes aceptar las normas del reglamento del edificio.')
      return
    }

    let targetName = 'Espacio'
    let montoGarantia = 0
    let montoLimpieza = 0

    if (formTargetType === 'HABITACION') {
      const depto = departamentos.find((d) => String(d.idDepartamento) === formTargetId)
      targetName = depto
        ? `Habitación / Dpto ${depto.numero} (Piso ${depto.piso || 1} • ${depto.tipologia || 'General'})`
        : `Habitación #${formTargetId}`
      montoGarantia = 150
      montoLimpieza = 50
    } else {
      const area = COMMON_AREAS.find((a) => a.id === formTargetId)
      targetName = area ? area.name : 'Área Común'
      montoGarantia = area ? area.costoGarantia : 0
      montoLimpieza = area ? area.costoLimpieza : 0
    }

    const newRes: Reservation = {
      id: `RES-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      targetType: formTargetType,
      targetId: formTargetId,
      targetName,
      fecha: formFecha,
      turno: formTurno,
      invitados: Number(formInvitados),
      estado: 'PENDIENTE',
      montoGarantia,
      montoLimpieza,
      fechaSolicitud: new Date().toISOString().split('T')[0],
      motivo: formMotivo
    }

    setReservations([newRes, ...reservations])
    setIsNewModalOpen(false)
    setActiveTab('MIS_RESERVAS')
    setSuccessMessage(
      `¡Solicitud ${newRes.id} registrada exitosamente para ${targetName}! La administración verificará el cupo y te confirmará.`
    )
    setTimeout(() => setSuccessMessage(null), 5000)
  }

  const handleCancelReservation = (id: string) => {
    if (confirm('¿Está seguro de cancelar esta solicitud de reserva?')) {
      setReservations(reservations.map((r) => (r.id === id ? { ...r, estado: 'CANCELADA' } : r)))
      setSuccessMessage('Reserva cancelada correctamente.')
      setTimeout(() => setSuccessMessage(null), 4000)
    }
  }

  return (
    <div className="p-3.5 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-4 sm:space-y-6 pb-24 sm:pb-8">
      {/* Toast de confirmación */}
      {successMessage && (
        <div className="p-3.5 sm:p-4 bg-emerald-100 dark:bg-emerald-950/70 border border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 rounded-2xl flex items-center justify-between gap-3 shadow-md animate-in fade-in slide-in-from-top-3">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span className="text-xs sm:text-sm font-bold leading-tight">{successMessage}</span>
          </div>
          <button
            onClick={() => setSuccessMessage(null)}
            className="text-emerald-700 dark:text-emerald-400 hover:text-emerald-900 p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header Responsivo */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pb-3 sm:pb-4 border-b border-[#cec8bc] dark:border-slate-800">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 sm:py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-800 dark:text-emerald-400 text-[11px] sm:text-xs font-semibold mb-1.5">
            <Building2 className="w-3.5 h-3.5 text-emerald-600" />
            Control de Disponibilidad y Reservas del Edificio
          </div>
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-black tracking-tight text-[#262422] dark:text-white">
            Disponibilidad de Habitaciones y Espacios
          </h1>
          <p className="text-xs sm:text-sm text-[#66615b] dark:text-slate-400 mt-0.5 sm:mt-1 leading-snug">
            Consulta en tiempo real qué habitaciones y áreas comunes tienen espacio libre y solicita
            reservas.
          </p>
        </div>

        <button
          onClick={() => {
            setFormTargetType('HABITACION')
            setFormTargetId(
              departamentos[0]?.idDepartamento ? String(departamentos[0].idDepartamento) : '101'
            )
            setFormTurno('Estadía Temporal (Check-in 14:00 - Check-out 11:00)')
            setFormInvitados(2)
            setFormMotivo('')
            setFormAceptaReglamento(false)
            setIsNewModalOpen(true)
          }}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 active:bg-emerald-900 text-white text-xs sm:text-sm font-bold rounded-xl shadow-md transition-all cursor-pointer min-h-[44px]"
        >
          <Plus className="w-4 h-4" />
          Nueva Solicitud de Reserva
        </button>
      </div>

      {/* Tarjetas KPI de Disponibilidad en Tiempo Real */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
        <div className="p-3 sm:p-4 rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800">
          <div className="text-[10px] sm:text-[11px] font-bold text-[#7d776f] dark:text-slate-400 uppercase">
            Total Habitaciones
          </div>
          <div className="text-lg sm:text-2xl font-black text-[#262422] dark:text-white mt-0.5">
            {departamentos.length}
          </div>
          <div className="text-[10px] text-blue-700 dark:text-blue-400 font-semibold truncate">
            Unidades del Edificio
          </div>
        </div>

        <div className="p-3 sm:p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800">
          <div className="text-[10px] sm:text-[11px] font-bold text-emerald-800 dark:text-emerald-400 uppercase flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse"></span>
            Con Espacio Libre
          </div>
          <div className="text-lg sm:text-2xl font-black text-emerald-700 dark:text-emerald-300 mt-0.5">
            {habitacionesDisponibles.length}
          </div>
          <div className="text-[10px] text-emerald-700 dark:text-emerald-400 font-semibold truncate">
            Disponibles para reserva
          </div>
        </div>

        <div className="p-3 sm:p-4 rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800">
          <div className="text-[10px] sm:text-[11px] font-bold text-[#7d776f] dark:text-slate-400 uppercase">
            Sin Espacio (Ocupadas)
          </div>
          <div className="text-lg sm:text-2xl font-black text-rose-700 dark:text-rose-400 mt-0.5">
            {habitacionesOcupadas.length}
          </div>
          <div className="text-[10px] text-rose-600 dark:text-rose-400 font-semibold truncate">
            Actualmente habitadas
          </div>
        </div>

        <div className="p-3 sm:p-4 rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800">
          <div className="text-[10px] sm:text-[11px] font-bold text-[#7d776f] dark:text-slate-400 uppercase">
            Áreas Comunes
          </div>
          <div className="text-lg sm:text-2xl font-black text-[#262422] dark:text-white mt-0.5">
            {COMMON_AREAS.length}
          </div>
          <div className="text-[10px] text-purple-700 dark:text-purple-400 font-semibold truncate">
            Parrillero, Salón, etc.
          </div>
        </div>
      </div>

      {/* Tabs Móviles Adaptativas */}
      <div className="grid grid-cols-3 p-1 bg-[#ded8cc] dark:bg-slate-800 rounded-2xl border border-[#cec8bc] dark:border-slate-700">
        <button
          onClick={() => setActiveTab('HABITACIONES')}
          className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl text-xs sm:text-sm font-bold transition-all min-h-[42px] cursor-pointer ${
            activeTab === 'HABITACIONES'
              ? 'bg-emerald-700 text-white shadow-sm'
              : 'text-[#5c5750] dark:text-slate-300 hover:text-[#262422]'
          }`}
        >
          <BedDouble className="w-4 h-4 shrink-0" />
          <span className="truncate">Habitaciones ({departamentos.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('AREAS')}
          className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl text-xs sm:text-sm font-bold transition-all min-h-[42px] cursor-pointer ${
            activeTab === 'AREAS'
              ? 'bg-emerald-700 text-white shadow-sm'
              : 'text-[#5c5750] dark:text-slate-300 hover:text-[#262422]'
          }`}
        >
          <Calendar className="w-4 h-4 shrink-0" />
          <span className="truncate">Áreas Comunes</span>
        </button>

        <button
          onClick={() => setActiveTab('MIS_RESERVAS')}
          className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl text-xs sm:text-sm font-bold transition-all min-h-[42px] cursor-pointer ${
            activeTab === 'MIS_RESERVAS'
              ? 'bg-emerald-700 text-white shadow-sm'
              : 'text-[#5c5750] dark:text-slate-300 hover:text-[#262422]'
          }`}
        >
          <Clock className="w-4 h-4 shrink-0" />
          <span className="truncate">Mis Reservas ({reservations.length})</span>
        </button>
      </div>

      {/* PESTAÑA 1: Habitaciones y Departamentos del Edificio */}
      {activeTab === 'HABITACIONES' && (
        <div className="space-y-4">
          {/* Barra de Filtros de Disponibilidad y Búsqueda */}
          <div className="p-3 sm:p-4 rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 space-y-3">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              {/* Filtro de estado / cupo */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 no-scrollbar">
                {[
                  { id: 'TODAS', label: 'Todas las Habitaciones' },
                  { id: 'DISPONIBLES', label: '✓ Solo con Espacio' },
                  { id: 'OCUPADAS', label: '✗ Sin Espacio' }
                ].map((pill) => (
                  <button
                    key={pill.id}
                    onClick={() => setFiltroEspacio(pill.id as any)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all border cursor-pointer ${
                      filtroEspacio === pill.id
                        ? 'bg-emerald-700 text-white border-emerald-700 shadow-xs'
                        : 'bg-white/70 dark:bg-slate-800 text-[#5c5750] dark:text-slate-300 border-[#cec8bc] dark:border-slate-700 hover:border-emerald-600'
                    }`}
                  >
                    {pill.label}
                  </button>
                ))}
              </div>

              {/* Selector de Piso y Buscador */}
              <div className="flex items-center gap-2">
                <select
                  value={filtroPiso}
                  onChange={(e) => setFiltroPiso(e.target.value)}
                  className="px-2.5 py-1.5 text-xs rounded-xl bg-white/80 dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 text-[#262422] dark:text-white font-bold"
                >
                  <option value="TODOS">Todos los Pisos</option>
                  {pisosDisponibles.map((p) => (
                    <option key={p} value={String(p)}>
                      Piso {p}
                    </option>
                  ))}
                </select>

                <div className="relative flex-1 sm:w-44">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#7d776f]" />
                  <input
                    type="text"
                    placeholder="Buscar Dpto..."
                    value={searchTermDepto}
                    onChange={(e) => setSearchTermDepto(e.target.value)}
                    className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl bg-white/80 dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 text-[#262422] dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Grid de Habitaciones */}
          {isLoadingDeptos ? (
            <div className="p-8 text-center text-xs font-bold text-emerald-700 dark:text-emerald-400 animate-pulse">
              Consultando disponibilidad de habitaciones en el edificio...
            </div>
          ) : departamentosFiltrados.length === 0 ? (
            <div className="p-8 text-center text-[#7d776f] dark:text-slate-400 rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800">
              <DoorOpen className="w-10 h-10 mx-auto text-[#cec8bc] dark:text-slate-700 mb-2" />
              <p className="font-bold text-sm">
                No se encontraron habitaciones con los filtros seleccionados.
              </p>
              <p className="text-xs mt-1">
                Prueba seleccionando &quot;Todas las Habitaciones&quot; o borrando el buscador.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5 sm:gap-4">
              {departamentosFiltrados.map((depto) => {
                const esLibre =
                  depto.estado?.toLowerCase() === 'disponible' ||
                  depto.estado?.toLowerCase() === 'desocupado'

                return (
                  <div
                    key={depto.idDepartamento}
                    className={`rounded-2xl border p-4 shadow-xs flex flex-col justify-between transition-all ${
                      esLibre
                        ? 'bg-white/80 dark:bg-slate-900/90 border-emerald-300 dark:border-emerald-800/80 hover:shadow-md'
                        : 'bg-[#ede9e1]/70 dark:bg-slate-900/50 border-[#cec8bc] dark:border-slate-800 opacity-90'
                    }`}
                  >
                    <div>
                      {/* Cabecera con Número de Puerta y Badge de Disponibilidad */}
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div className="flex items-center gap-2">
                          <div
                            className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm text-white shadow-xs ${
                              esLibre
                                ? 'bg-emerald-600 dark:bg-emerald-700'
                                : 'bg-slate-600 dark:bg-slate-700'
                            }`}
                          >
                            {depto.numero}
                          </div>
                          <div>
                            <span className="text-[10px] uppercase font-bold text-[#7d776f] dark:text-slate-400 block">
                              Piso {depto.piso || 1}
                            </span>
                            <h4 className="font-extrabold text-sm text-[#262422] dark:text-white">
                              {depto.tipologia || depto.tipo?.nombre || 'Tipo A'}
                            </h4>
                          </div>
                        </div>

                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold border ${
                            esLibre
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700'
                              : 'bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300 border-rose-300 dark:border-rose-700'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              esLibre ? 'bg-emerald-600 animate-pulse' : 'bg-rose-600'
                            }`}
                          ></span>
                          {esLibre ? 'Espacio Libre' : 'Sin Espacio'}
                        </span>
                      </div>

                      {/* Detalles de la Habitación / Departamento */}
                      <div className="grid grid-cols-2 gap-2 my-3 py-2 border-y border-[#cec8bc]/70 dark:border-slate-800 text-[11px]">
                        <div>
                          <span className="text-[#7d776f] dark:text-slate-400 block">
                            Superficie:
                          </span>
                          <strong className="text-[#262422] dark:text-white font-mono">
                            {depto.areaM2 ? `${depto.areaM2} m²` : '80 m²'}
                          </strong>
                        </div>
                        <div>
                          <span className="text-[#7d776f] dark:text-slate-400 block">
                            Capacidad:
                          </span>
                          <strong className="text-[#262422] dark:text-white">
                            {depto.areaM2 && depto.areaM2 > 100 ? '4-5 pers.' : '2-3 pers.'}
                          </strong>
                        </div>
                      </div>

                      <p className="text-[11px] text-[#5c5750] dark:text-slate-400 leading-snug">
                        {esLibre
                          ? '✓ Habitación lista para reserva o estadía de visitas de residentes.'
                          : '✗ Habitación con ocupación activa registrada en el edificio.'}
                      </p>
                    </div>

                    {/* Botón de Acción según Disponibilidad */}
                    <div className="mt-4 pt-2">
                      {esLibre ? (
                        <button
                          onClick={() => handleReservarHabitacion(depto)}
                          className="w-full py-2.5 px-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer active:scale-98 min-h-[40px]"
                        >
                          <CalendarCheck className="w-4 h-4" />
                          Reservar Dpto #{depto.numero}
                        </button>
                      ) : (
                        <div className="w-full py-2 px-3 rounded-xl bg-[#ded8cc] dark:bg-slate-800 text-[#7d776f] dark:text-slate-400 font-semibold text-xs text-center border border-[#cec8bc] dark:border-slate-700 select-none">
                          No Disponible (Ocupado)
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}

      {/* PESTAÑA 2: Áreas Comunes (Parrilleros, Salón, etc.) */}
      {activeTab === 'AREAS' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {COMMON_AREAS.map((area) => {
            const Icon = area.icon
            return (
              <div
                key={area.id}
                className="rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 p-4 sm:p-6 shadow-xs flex flex-col justify-between hover:border-emerald-600/50 transition-all space-y-3"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-2.5">
                    <div className="p-2.5 sm:p-3 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-800">
                      <Icon className="w-5 h-5 sm:w-6 sm:h-6" />
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] sm:text-[11px] font-bold border ${area.badgeColor || 'bg-[#ded8cc] dark:bg-slate-800 text-[#5c5750] dark:text-slate-300'}`}
                    >
                      {area.category}
                    </span>
                  </div>

                  <h3 className="text-base sm:text-lg font-black text-[#262422] dark:text-white">
                    {area.name}
                  </h3>
                  <p className="text-xs text-[#5c5750] dark:text-slate-400 mt-1 leading-relaxed">
                    {area.description}
                  </p>

                  <div className="grid grid-cols-2 gap-2 my-3 py-2.5 border-y border-[#cec8bc] dark:border-slate-800 text-xs">
                    <div className="flex items-center gap-1.5 text-[#262422] dark:text-slate-200">
                      <Users className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>
                        Capacidad: <strong>{area.capacity} pers.</strong>
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[#262422] dark:text-slate-200">
                      <Clock className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span className="truncate">{area.horario.split('(')[0]}</span>
                    </div>
                    <div className="text-[11px] text-[#7d776f] dark:text-slate-400">
                      Garantía:{' '}
                      <strong className="text-[#262422] dark:text-white">
                        Bs. {area.costoGarantia}
                      </strong>
                    </div>
                    <div className="text-[11px] text-[#7d776f] dark:text-slate-400">
                      Limpieza:{' '}
                      <strong className="text-[#262422] dark:text-white">
                        Bs. {area.costoLimpieza}
                      </strong>
                    </div>
                  </div>

                  <div>
                    <div className="text-[10px] sm:text-[11px] font-bold text-[#5c5750] dark:text-slate-400 uppercase mb-1">
                      Equipamiento Incluido:
                    </div>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-[11px] text-[#5c5750] dark:text-slate-300">
                      {area.equipamiento.map((eq, idx) => (
                        <li key={idx} className="flex items-center gap-1.5">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                          <span className="truncate">{eq}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <button
                  onClick={() => handleReservarArea(area)}
                  className="w-full mt-2 py-2.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs sm:text-sm transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer active:scale-98 min-h-[44px]"
                >
                  <CalendarCheck className="w-4 h-4" />
                  Reservar {area.name.split('&')[0]}
                </button>
              </div>
            )
          })}
        </div>
      )}

      {/* PESTAÑA 3: Mis Reservas Solicitadas */}
      {activeTab === 'MIS_RESERVAS' && (
        <div className="rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 overflow-hidden shadow-xs">
          {reservations.length === 0 ? (
            <div className="p-8 text-center text-[#7d776f] dark:text-slate-400">
              <CalendarCheck className="w-10 h-10 mx-auto text-[#cec8bc] dark:text-slate-700 mb-2" />
              <p className="font-bold text-sm">No tienes solicitudes de reserva registradas.</p>
              <p className="text-xs mt-1">
                Selecciona una habitación o área común para consultar y agendar un turno.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#cec8bc] dark:divide-slate-800">
              {reservations.map((res) => {
                const isConfirmed = res.estado === 'CONFIRMADA'
                const isPending = res.estado === 'PENDIENTE'
                const isCancelled = res.estado === 'CANCELADA'

                return (
                  <div
                    key={res.id}
                    className="p-3.5 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4 hover:bg-[#dfd9ce]/30 dark:hover:bg-slate-800/30 transition-colors"
                  >
                    <div className="space-y-1 sm:space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-[#7d776f] dark:text-slate-400">
                          {res.id}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                            isConfirmed
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700'
                              : isPending
                                ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300 border border-amber-300 dark:border-amber-700'
                                : 'bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300 border border-rose-300 dark:border-rose-700'
                          }`}
                        >
                          {res.estado}
                        </span>
                        <span className="text-[11px] sm:text-xs text-[#7d776f] dark:text-slate-400">
                          • Solicitada el {res.fechaSolicitud}
                        </span>
                      </div>

                      <h4 className="text-sm sm:text-base font-extrabold text-[#262422] dark:text-white">
                        {res.targetName}
                      </h4>

                      <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs text-[#5c5750] dark:text-slate-300">
                        <span className="flex items-center gap-1 font-bold">
                          <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                          Fecha: {res.fecha}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-emerald-600" />
                          {res.turno}
                        </span>
                        <span className="flex items-center gap-1">
                          <Users className="w-3.5 h-3.5 text-emerald-600" />
                          {res.invitados} personas
                        </span>
                      </div>

                      {res.motivo && (
                        <p className="text-xs text-[#7d776f] dark:text-slate-400 italic">
                          Motivo: &quot;{res.motivo}&quot;
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between md:justify-end gap-3 pt-2 md:pt-0 border-t md:border-t-0 border-[#cec8bc] dark:border-slate-800">
                      <div className="text-left md:text-right text-xs">
                        <div className="text-[11px] text-[#7d776f] dark:text-slate-400">
                          Garantía: Bs. {res.montoGarantia}
                        </div>
                        {res.montoLimpieza > 0 && (
                          <div className="text-[11px] text-[#7d776f] dark:text-slate-400">
                            Limpieza: Bs. {res.montoLimpieza}
                          </div>
                        )}
                      </div>

                      {!isCancelled && (
                        <button
                          onClick={() => handleCancelReservation(res.id)}
                          className="px-3 py-1.5 rounded-xl border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer min-h-[36px]"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Cancelar
                        </button>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}

      {/* Floating Action Button para Móvil */}
      <button
        onClick={() => {
          setFormTargetType('HABITACION')
          setFormTargetId(
            departamentos[0]?.idDepartamento ? String(departamentos[0].idDepartamento) : '101'
          )
          setFormTurno('Estadía Temporal (Check-in 14:00 - Check-out 11:00)')
          setFormInvitados(2)
          setFormMotivo('')
          setFormAceptaReglamento(false)
          setIsNewModalOpen(true)
        }}
        className="sm:hidden fixed bottom-6 right-5 z-40 p-3.5 bg-emerald-700 text-white rounded-full shadow-2xl flex items-center gap-2 font-bold text-xs active:scale-95 transition-all"
        aria-label="Nueva reserva"
      >
        <Plus className="w-5 h-5" />
        <span>Reservar</span>
      </button>

      {/* Modal Responsivo Nueva Reserva */}
      {isNewModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="w-full max-w-lg bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 rounded-3xl p-4 sm:p-6 shadow-2xl max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-[#cec8bc] dark:border-slate-800 mb-3 sm:mb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400">
                  <CalendarCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-black text-[#262422] dark:text-white">
                    Solicitud de Reserva
                  </h3>
                  <p className="text-[11px] text-[#7d776f] dark:text-slate-400">
                    Edificio XYZ • Portal de Residentes
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsNewModalOpen(false)}
                className="p-1.5 rounded-xl text-[#7d776f] hover:bg-[#ded8cc] dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateReservation} className="space-y-3.5 sm:space-y-4">
              {/* Tipo de Reserva (Habitación vs Área Común) */}
              <div>
                <label className="block text-xs font-bold text-[#5c5750] dark:text-slate-300 mb-1">
                  Tipo de Reserva *
                </label>
                <div className="grid grid-cols-2 gap-2 p-1 bg-[#ded8cc] dark:bg-slate-800 rounded-xl">
                  <button
                    type="button"
                    onClick={() => {
                      setFormTargetType('HABITACION')
                      setFormTargetId(
                        departamentos[0]?.idDepartamento
                          ? String(departamentos[0].idDepartamento)
                          : '101'
                      )
                      setFormTurno('Estadía Temporal (Check-in 14:00 - Check-out 11:00)')
                      setFormInvitados(2)
                    }}
                    className={`py-2 px-3 rounded-lg text-xs font-bold transition-all ${
                      formTargetType === 'HABITACION'
                        ? 'bg-emerald-700 text-white shadow-xs'
                        : 'text-[#5c5750] dark:text-slate-300'
                    }`}
                  >
                    Habitación / Dpto
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFormTargetType('AREA_COMUN')
                      setFormTargetId('parrillero')
                      setFormTurno('Turno Noche (18:00 - 23:00)')
                      setFormInvitados(10)
                    }}
                    className={`py-2 px-3 rounded-lg text-xs font-bold transition-all ${
                      formTargetType === 'AREA_COMUN'
                        ? 'bg-emerald-700 text-white shadow-xs'
                        : 'text-[#5c5750] dark:text-slate-300'
                    }`}
                  >
                    Área Común
                  </button>
                </div>
              </div>

              {/* Selector de Unidad o Área */}
              <div>
                <label className="block text-xs font-bold text-[#5c5750] dark:text-slate-300 mb-1">
                  {formTargetType === 'HABITACION'
                    ? 'Habitación / Dpto a Reservar *'
                    : 'Área Común a Reservar *'}
                </label>
                {formTargetType === 'HABITACION' ? (
                  <select
                    value={formTargetId}
                    onChange={(e) => setFormTargetId(e.target.value)}
                    className="w-full bg-[#ded8cc] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 text-[#262422] dark:text-slate-100 rounded-xl px-3 py-2 text-xs sm:text-sm font-bold focus:outline-none focus:ring-2 focus:ring-emerald-600 min-h-[44px]"
                  >
                    {departamentos.map((d) => {
                      const libre =
                        d.estado?.toLowerCase() === 'disponible' ||
                        d.estado?.toLowerCase() === 'desocupado'
                      return (
                        <option key={d.idDepartamento} value={String(d.idDepartamento)}>
                          Dpto #{d.numero} (Piso {d.piso || 1} • {d.tipologia || 'General'} •{' '}
                          {libre ? '✓ Con Espacio' : '✗ Sin Espacio'})
                        </option>
                      )
                    })}
                  </select>
                ) : (
                  <select
                    value={formTargetId}
                    onChange={(e) => setFormTargetId(e.target.value)}
                    className="w-full bg-[#ded8cc] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 text-[#262422] dark:text-slate-100 rounded-xl px-3 py-2 text-xs sm:text-sm font-bold focus:outline-none focus:ring-2 focus:ring-emerald-600 min-h-[44px]"
                  >
                    {COMMON_AREAS.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name} ({a.category} • Capacidad: {a.capacity} pers.)
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#5c5750] dark:text-slate-300 mb-1">
                    Fecha de Inicio *
                  </label>
                  <input
                    type="date"
                    required
                    value={formFecha}
                    onChange={(e) => setFormFecha(e.target.value)}
                    className="w-full bg-[#ded8cc] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 text-[#262422] dark:text-slate-100 rounded-xl px-3 py-2 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-600 min-h-[44px]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#5c5750] dark:text-slate-300 mb-1">
                    Horario / Turno *
                  </label>
                  <select
                    value={formTurno}
                    onChange={(e) => setFormTurno(e.target.value)}
                    className="w-full bg-[#ded8cc] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 text-[#262422] dark:text-slate-100 rounded-xl px-3 py-2 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-600 min-h-[44px]"
                  >
                    {formTargetType === 'HABITACION' ? (
                      <>
                        <option value="Estadía Temporal (Check-in 14:00 - Check-out 11:00)">
                          Estadía Temporal (Check-in 14:00 - Check-out 11:00)
                        </option>
                        <option value="Estadía Fin de Semana (Viernes a Domingo)">
                          Estadía Fin de Semana (Viernes a Domingo)
                        </option>
                        <option value="Reserva Mensual">Reserva Mensual</option>
                      </>
                    ) : (
                      <>
                        <option value="Turno Mañana (09:00 - 13:00)">
                          Turno Mañana (09:00 - 13:00)
                        </option>
                        <option value="Turno Almuerzo (11:00 - 16:00)">
                          Turno Almuerzo (11:00 - 16:00)
                        </option>
                        <option value="Turno Tarde (14:00 - 18:00)">
                          Turno Tarde (14:00 - 18:00)
                        </option>
                        <option value="Turno Noche (18:00 - 23:00)">
                          Turno Noche (18:00 - 23:00)
                        </option>
                        <option value="Jornada Completa (12:00 - 23:30)">
                          Jornada Completa (12:00 - 23:30)
                        </option>
                      </>
                    )}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#5c5750] dark:text-slate-300 mb-1">
                  Cantidad de Personas / Huéspedes *
                </label>
                <input
                  type="number"
                  min="1"
                  max="60"
                  required
                  value={formInvitados}
                  onChange={(e) => setFormInvitados(Number(e.target.value))}
                  className="w-full bg-[#ded8cc] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 text-[#262422] dark:text-slate-100 rounded-xl px-3 py-2 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-600 min-h-[44px]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#5c5750] dark:text-slate-300 mb-1">
                  Motivo de la Reserva (Opcional)
                </label>
                <input
                  type="text"
                  placeholder="Ej. Visita familiar, estadía temporal, evento..."
                  value={formMotivo}
                  onChange={(e) => setFormMotivo(e.target.value)}
                  className="w-full bg-[#ded8cc] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 text-[#262422] dark:text-slate-100 rounded-xl px-3 py-2 text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-600 min-h-[44px]"
                />
              </div>

              <div className="p-3 sm:p-3.5 rounded-xl bg-amber-100/60 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800/50 text-xs text-amber-900 dark:text-amber-300 space-y-1">
                <div className="font-bold flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
                  Reglamento de Convivencia y Garantía
                </div>
                <p className="text-[11px] leading-relaxed">
                  El uso de habitaciones y áreas comunes requiere verificación previa y cumplimiento
                  de las normas de convivencia del Edificio XYZ.
                </p>
              </div>

              <label className="flex items-start gap-2.5 text-xs cursor-pointer select-none">
                <input
                  type="checkbox"
                  required
                  checked={formAceptaReglamento}
                  onChange={(e) => setFormAceptaReglamento(e.target.checked)}
                  className="mt-0.5 rounded border-[#cec8bc] text-emerald-700 focus:ring-emerald-600 cursor-pointer w-4 h-4"
                />
                <span className="text-[#262422] dark:text-slate-200 font-medium leading-tight">
                  Acepto el reglamento del edificio y las políticas de depósito de garantía.
                </span>
              </label>

              <div className="pt-2 sm:pt-3 flex flex-col-reverse sm:flex-row justify-end gap-2 border-t border-[#cec8bc] dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsNewModalOpen(false)}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-xl text-xs font-bold text-[#5c5750] dark:text-slate-400 hover:bg-[#ded8cc] dark:hover:bg-slate-800 transition-colors min-h-[44px]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emerald-700 hover:bg-emerald-800 text-white transition-all shadow-md active:scale-95 cursor-pointer min-h-[44px]"
                >
                  Confirmar Solicitud
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
