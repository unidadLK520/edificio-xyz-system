// frontend/app/(copropietario)/reservas/page.tsx
// Módulo de Gestión y Solicitud de Reservas de Áreas Comunes y Habitaciones de Huéspedes para Copropietarios
// Requerimiento Oficial: (D) 12.4. Reserva de áreas comunes • UI App Residentes (Consultas/Reservas)

'use client'

import React, { useState, useMemo } from 'react'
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
  ChevronRight,
  Sparkles,
  Smartphone
} from 'lucide-react'

interface CommonArea {
  id: string
  name: string
  category:
    | 'Quincho / Terraza'
    | 'Eventos Sociales'
    | 'Recreación'
    | 'Habitaciones & Visitas'
    | 'Trabajo y Reuniones'
  capacity: number
  costoGarantia: number
  costoLimpieza: number
  horario: string
  icon: React.ComponentType<{ className?: string }>
  description: string
  equipamiento: string[]
  badgeColor?: string
}

interface Reservation {
  id: string
  areaId: string
  areaName: string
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
    id: 'suite-huespedes',
    name: 'Habitación / Suite de Huéspedes',
    category: 'Habitaciones & Visitas',
    capacity: 4,
    costoGarantia: 150,
    costoLimpieza: 50,
    horario: 'Por Noche (Check-in 14:00 - Check-out 11:00)',
    icon: BedDouble,
    description:
      'Suite privada amoblada y climatizada exclusiva para familiares o visitas de los copropietarios del edificio.',
    equipamiento: [
      'Cama Queen Size + Sofá Cama',
      'Baño privado con ducha y agua caliente',
      'Aire acondicionado frío/calor',
      'Smart TV con cable y Frigobar'
    ],
    badgeColor:
      'bg-indigo-100 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300 border-indigo-300 dark:border-indigo-800'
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

const INITIAL_RESERVATIONS: Reservation[] = [
  {
    id: 'RES-2026-0901',
    areaId: 'parrillero',
    areaName: 'Churrasquera & Parrillero VIP',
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
    areaId: 'suite-huespedes',
    areaName: 'Habitación / Suite de Huéspedes',
    fecha: '2026-12-08',
    turno: 'Noche Completa (Check-in 14:00 - Check-out 11:00)',
    invitados: 2,
    estado: 'CONFIRMADA',
    montoGarantia: 150,
    montoLimpieza: 50,
    fechaSolicitud: '2026-11-22',
    motivo: 'Visita de familiares del interior'
  },
  {
    id: 'RES-2026-0903',
    areaId: 'cowork',
    areaName: 'Sala de Co-Work & Directorio',
    fecha: '2026-12-10',
    turno: 'Turno Tarde (14:00 - 17:00)',
    invitados: 4,
    estado: 'CONFIRMADA',
    montoGarantia: 0,
    montoLimpieza: 0,
    fechaSolicitud: '2026-11-25',
    motivo: 'Reunión de coordinación de proyecto'
  }
]

export default function ReservasPage() {
  const [reservations, setReservations] = useState<Reservation[]>(INITIAL_RESERVATIONS)
  const [isNewModalOpen, setIsNewModalOpen] = useState(false)
  const [activeTab, setActiveTab] = useState<'AREAS' | 'MIS_RESERVAS'>('AREAS')
  const [categoryFilter, setCategoryFilter] = useState<string>('TODAS')
  const [searchTerm, setSearchTerm] = useState('')
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  // Formulario nueva reserva
  const [formData, setFormData] = useState({
    areaId: 'parrillero',
    fecha: '2026-12-12',
    turno: 'Turno Noche (18:00 - 23:00)',
    invitados: 10,
    motivo: 'Reunión familiar de fin de semana',
    aceptaReglamento: false
  })

  const handleOpenModalWithArea = (areaId: string) => {
    const defaultTurno =
      areaId === 'suite-huespedes'
        ? 'Noche Completa (Check-in 14:00 - Check-out 11:00)'
        : 'Turno Noche (18:00 - 23:00)'

    setFormData((prev) => ({
      ...prev,
      areaId,
      turno: defaultTurno
    }))
    setIsNewModalOpen(true)
  }

  const handleCreateReservation = (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.aceptaReglamento) {
      alert('Debes aceptar las normas del reglamento de convivencia.')
      return
    }

    const area = COMMON_AREAS.find((a) => a.id === formData.areaId)
    if (area && formData.invitados > area.capacity) {
      alert(
        `La cantidad de personas excede la capacidad máxima de ${area.name} (${area.capacity} personas).`
      )
      return
    }

    const newRes: Reservation = {
      id: `RES-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      areaId: formData.areaId,
      areaName: area ? area.name : 'Área Común',
      fecha: formData.fecha,
      turno: formData.turno,
      invitados: Number(formData.invitados),
      estado: 'PENDIENTE',
      montoGarantia: area ? area.costoGarantia : 0,
      montoLimpieza: area ? area.costoLimpieza : 0,
      fechaSolicitud: new Date().toISOString().split('T')[0],
      motivo: formData.motivo
    }

    setReservations([newRes, ...reservations])
    setIsNewModalOpen(false)
    setActiveTab('MIS_RESERVAS')
    setSuccessMessage(
      `¡Solicitud ${newRes.id} registrada exitosamente para ${newRes.areaName}! La administración la confirmará en breve.`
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

  const filteredAreas = useMemo(() => {
    return COMMON_AREAS.filter((area) => {
      const matchCat =
        categoryFilter === 'TODAS' ||
        (categoryFilter === 'HABITACIONES' && area.category === 'Habitaciones & Visitas') ||
        (categoryFilter === 'PARRILLERO' && (area.id === 'parrillero' || area.id === 'salon')) ||
        (categoryFilter === 'RECREACION' && (area.id === 'piscina' || area.id === 'cowork'))
      const matchSearch =
        area.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        area.description.toLowerCase().includes(searchTerm.toLowerCase())
      return matchCat && matchSearch
    })
  }, [categoryFilter, searchTerm])

  const reservasActivas = reservations.filter((r) => r.estado !== 'CANCELADA')

  return (
    <div className="p-3.5 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-4 sm:space-y-6 pb-24 sm:pb-8">
      {/* Toast de confirmación adaptativo */}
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
            <Smartphone className="w-3 h-3 text-emerald-600" />
            Portal de Residentes • Áreas & Habitaciones
          </div>
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-black tracking-tight text-[#262422] dark:text-white">
            Reservas de Áreas Comunes y Habitaciones
          </h1>
          <p className="text-xs sm:text-sm text-[#66615b] dark:text-slate-400 mt-0.5 sm:mt-1 leading-snug">
            Consulta disponibilidad y solicita turnos para parrilleros, suites de huéspedes, salón
            de eventos y piscina.
          </p>
        </div>

        <button
          onClick={() => {
            setFormData({
              areaId: 'parrillero',
              fecha: new Date().toISOString().split('T')[0],
              turno: 'Turno Noche (18:00 - 23:00)',
              invitados: 10,
              motivo: '',
              aceptaReglamento: false
            })
            setIsNewModalOpen(true)
          }}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 active:bg-emerald-900 text-white text-xs sm:text-sm font-bold rounded-xl shadow-md transition-all cursor-pointer min-h-[44px]"
        >
          <Plus className="w-4 h-4" />
          Nueva Solicitud de Reserva
        </button>
      </div>

      {/* KPIs Rápidos Responsivos */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
        <div className="p-3 sm:p-4 rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800">
          <div className="text-[10px] sm:text-[11px] font-bold text-[#7d776f] dark:text-slate-400 uppercase">
            Espacios Disponibles
          </div>
          <div className="text-lg sm:text-2xl font-black text-[#262422] dark:text-white mt-0.5">
            {COMMON_AREAS.length}
          </div>
          <div className="text-[10px] text-emerald-700 dark:text-emerald-400 font-semibold truncate">
            Áreas & Habitaciones
          </div>
        </div>

        <div className="p-3 sm:p-4 rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800">
          <div className="text-[10px] sm:text-[11px] font-bold text-[#7d776f] dark:text-slate-400 uppercase">
            Reservas Activas
          </div>
          <div className="text-lg sm:text-2xl font-black text-emerald-700 dark:text-emerald-400 mt-0.5">
            {reservasActivas.length}
          </div>
          <div className="text-[10px] text-[#7d776f] dark:text-slate-400 font-semibold truncate">
            Confirmadas este mes
          </div>
        </div>

        <div className="p-3 sm:p-4 rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800">
          <div className="text-[10px] sm:text-[11px] font-bold text-[#7d776f] dark:text-slate-400 uppercase">
            En Revisión
          </div>
          <div className="text-lg sm:text-2xl font-black text-amber-700 dark:text-amber-400 mt-0.5">
            {reservations.filter((r) => r.estado === 'PENDIENTE').length}
          </div>
          <div className="text-[10px] text-amber-600 dark:text-amber-400 font-semibold truncate">
            Pendiente de aprobación
          </div>
        </div>

        <div className="p-3 sm:p-4 rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800">
          <div className="text-[10px] sm:text-[11px] font-bold text-[#7d776f] dark:text-slate-400 uppercase">
            Límite de Sonido
          </div>
          <div className="text-lg sm:text-2xl font-black text-rose-700 dark:text-rose-400 mt-0.5 font-mono">
            22:00
          </div>
          <div className="text-[10px] text-rose-600 dark:text-rose-400 font-semibold truncate">
            Norma de convivencia
          </div>
        </div>
      </div>

      {/* Tabs Móviles Tipo Segmented Control */}
      <div className="grid grid-cols-2 p-1 bg-[#ded8cc] dark:bg-slate-800 rounded-2xl border border-[#cec8bc] dark:border-slate-700">
        <button
          onClick={() => setActiveTab('AREAS')}
          className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition-all min-h-[42px] cursor-pointer ${
            activeTab === 'AREAS'
              ? 'bg-emerald-700 text-white shadow-sm'
              : 'text-[#5c5750] dark:text-slate-300 hover:text-[#262422]'
          }`}
        >
          <Calendar className="w-4 h-4 shrink-0" />
          <span className="truncate">Áreas & Habitaciones</span>
          <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] bg-black/20 text-white">
            {COMMON_AREAS.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('MIS_RESERVAS')}
          className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition-all min-h-[42px] cursor-pointer ${
            activeTab === 'MIS_RESERVAS'
              ? 'bg-emerald-700 text-white shadow-sm'
              : 'text-[#5c5750] dark:text-slate-300 hover:text-[#262422]'
          }`}
        >
          <Clock className="w-4 h-4 shrink-0" />
          <span className="truncate">Mis Reservas</span>
          <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] bg-black/20 text-white">
            {reservations.length}
          </span>
        </button>
      </div>

      {/* Vista 1: Áreas Comunes y Habitaciones Disponibles */}
      {activeTab === 'AREAS' && (
        <div className="space-y-4">
          {/* Barra de Filtros Rápidos y Buscador para Móvil */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 no-scrollbar">
              {[
                { id: 'TODAS', label: 'Todas' },
                { id: 'HABITACIONES', label: 'Habitaciones & Visitas' },
                { id: 'PARRILLERO', label: 'Parrillero & Salón' },
                { id: 'RECREACION', label: 'Piscina & Co-Work' }
              ].map((pill) => (
                <button
                  key={pill.id}
                  onClick={() => setCategoryFilter(pill.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all border cursor-pointer ${
                    categoryFilter === pill.id
                      ? 'bg-emerald-700 text-white border-emerald-700 shadow-xs'
                      : 'bg-[#ede9e1] dark:bg-slate-900 text-[#5c5750] dark:text-slate-300 border-[#cec8bc] dark:border-slate-700 hover:border-emerald-600'
                  }`}
                >
                  {pill.label}
                </button>
              ))}
            </div>

            <div className="relative min-w-[200px]">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#7d776f]" />
              <input
                type="text"
                placeholder="Buscar espacio..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl bg-white/70 dark:bg-slate-900/80 border border-[#cec8bc] dark:border-slate-700 text-[#262422] dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>
          </div>

          {/* Grid de Espacios */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            {filteredAreas.map((area) => {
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
                    onClick={() => handleOpenModalWithArea(area.id)}
                    className="w-full mt-2 py-2.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs sm:text-sm transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer active:scale-98 min-h-[44px]"
                  >
                    <CalendarCheck className="w-4 h-4" />
                    Reservar {area.name.split('&')[0]}
                  </button>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Vista 2: Mis Reservas Solicitadas */}
      {activeTab === 'MIS_RESERVAS' && (
        <div className="rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 overflow-hidden shadow-xs">
          {reservations.length === 0 ? (
            <div className="p-8 text-center text-[#7d776f] dark:text-slate-400">
              <CalendarCheck className="w-10 h-10 mx-auto text-[#cec8bc] dark:text-slate-700 mb-2" />
              <p className="font-bold text-sm">No tienes solicitudes de reserva registradas.</p>
              <p className="text-xs mt-1">Selecciona un área o habitación para agendar un turno.</p>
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
                        {res.areaName}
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
          setFormData({
            areaId: 'parrillero',
            fecha: new Date().toISOString().split('T')[0],
            turno: 'Turno Noche (18:00 - 23:00)',
            invitados: 10,
            motivo: '',
            aceptaReglamento: false
          })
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
              <div>
                <label className="block text-xs font-bold text-[#5c5750] dark:text-slate-300 mb-1">
                  Espacio o Habitación a Reservar *
                </label>
                <select
                  value={formData.areaId}
                  onChange={(e) => {
                    const newAreaId = e.target.value
                    const defaultTurno =
                      newAreaId === 'suite-huespedes'
                        ? 'Noche Completa (Check-in 14:00 - Check-out 11:00)'
                        : 'Turno Noche (18:00 - 23:00)'
                    setFormData({ ...formData, areaId: newAreaId, turno: defaultTurno })
                  }}
                  className="w-full bg-[#ded8cc] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 text-[#262422] dark:text-slate-100 rounded-xl px-3 py-2 text-xs sm:text-sm font-bold focus:outline-none focus:ring-2 focus:ring-emerald-600 min-h-[44px]"
                >
                  {COMMON_AREAS.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} ({a.category} • Máx: {a.capacity} pers.)
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#5c5750] dark:text-slate-300 mb-1">
                    Fecha de Inicio *
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.fecha}
                    onChange={(e) => setFormData({ ...formData, fecha: e.target.value })}
                    className="w-full bg-[#ded8cc] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 text-[#262422] dark:text-slate-100 rounded-xl px-3 py-2 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-600 min-h-[44px]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#5c5750] dark:text-slate-300 mb-1">
                    Horario / Turno *
                  </label>
                  <select
                    value={formData.turno}
                    onChange={(e) => setFormData({ ...formData, turno: e.target.value })}
                    className="w-full bg-[#ded8cc] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 text-[#262422] dark:text-slate-100 rounded-xl px-3 py-2 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-600 min-h-[44px]"
                  >
                    {formData.areaId === 'suite-huespedes' ? (
                      <>
                        <option value="Noche Completa (Check-in 14:00 - Check-out 11:00)">
                          Noche Completa (Check-in 14:00 - Check-out 11:00)
                        </option>
                        <option value="Estadía Fin de Semana (Viernes a Domingo)">
                          Estadía Fin de Semana (Viernes a Domingo)
                        </option>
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
                  Cantidad Estimada de Personas / Huéspedes *
                </label>
                <input
                  type="number"
                  min="1"
                  max="60"
                  required
                  value={formData.invitados}
                  onChange={(e) => setFormData({ ...formData, invitados: Number(e.target.value) })}
                  className="w-full bg-[#ded8cc] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 text-[#262422] dark:text-slate-100 rounded-xl px-3 py-2 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-600 min-h-[44px]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#5c5750] dark:text-slate-300 mb-1">
                  Motivo de la Reserva (Opcional)
                </label>
                <input
                  type="text"
                  placeholder="Ej. Visita familiar, almuerzo, trabajo..."
                  value={formData.motivo}
                  onChange={(e) => setFormData({ ...formData, motivo: e.target.value })}
                  className="w-full bg-[#ded8cc] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 text-[#262422] dark:text-slate-100 rounded-xl px-3 py-2 text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-600 min-h-[44px]"
                />
              </div>

              <div className="p-3 sm:p-3.5 rounded-xl bg-amber-100/60 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800/50 text-xs text-amber-900 dark:text-amber-300 space-y-1">
                <div className="font-bold flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
                  Reglamento de Convivencia y Depósito
                </div>
                <p className="text-[11px] leading-relaxed">
                  El volumen moderado es obligatorio a partir de las 22:00. Las habitaciones y áreas
                  comunes se entregan limpias y con inventario verificado por administración.
                </p>
              </div>

              <label className="flex items-start gap-2.5 text-xs cursor-pointer select-none">
                <input
                  type="checkbox"
                  required
                  checked={formData.aceptaReglamento}
                  onChange={(e) => setFormData({ ...formData, aceptaReglamento: e.target.checked })}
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
