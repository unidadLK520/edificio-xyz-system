// frontend/app/(copropietario)/reservas/page.tsx
// Módulo de Gestión y Solicitud de Reservas de Áreas Comunes para Copropietarios y Residentes
'use client'

import React, { useState } from 'react'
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
  FileCheck2,
  Trash2,
  Info
} from 'lucide-react'

interface CommonArea {
  id: string
  name: string
  category: string
  capacity: number
  costoGarantia: number
  costoLimpieza: number
  horario: string
  icon: React.ComponentType<{ className?: string }>
  description: string
  equipamiento: string[]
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
    ]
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
    ]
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
    ]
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
    ]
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
    areaId: 'cowork',
    areaName: 'Sala de Co-Work & Directorio',
    fecha: '2026-12-08',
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
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  // Formulario nueva reserva
  const [formData, setFormData] = useState({
    areaId: 'parrillero',
    fecha: '2026-12-12',
    turno: 'Turno Noche (18:00 - 23:00)',
    invitados: 15,
    motivo: 'Reunión familiar de fin de semana',
    aceptaReglamento: false
  })

  const handleOpenModalWithArea = (areaId: string) => {
    setFormData((prev) => ({
      ...prev,
      areaId
    }))
    setIsNewModalOpen(true)
  }

  const handleCreateReservation = (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.aceptaReglamento) {
      alert('Debes aceptar las normas del reglamento de áreas comunes.')
      return
    }

    const area = COMMON_AREAS.find((a) => a.id === formData.areaId)
    if (area && formData.invitados > area.capacity) {
      alert(`La cantidad de invitados excede la capacidad máxima de ${area.name} (${area.capacity} personas).`)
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
      `¡Solicitud ${newRes.id} registrada exitosamente para ${newRes.areaName}! La administración la validará en breve.`
    )
    setTimeout(() => setSuccessMessage(null), 5000)
  }

  const handleCancelReservation = (id: string) => {
    if (confirm('¿Está seguro de cancelar esta solicitud de reserva?')) {
      setReservations(
        reservations.map((r) => (r.id === id ? { ...r, estado: 'CANCELADA' } : r))
      )
      setSuccessMessage('Reserva cancelada correctamente.')
      setTimeout(() => setSuccessMessage(null), 4000)
    }
  }

  const reservasActivas = reservations.filter((r) => r.estado !== 'CANCELADA')

  return (
    <div className="p-3 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Toast de confirmación */}
      {successMessage && (
        <div className="p-4 bg-emerald-100 dark:bg-emerald-950/70 border border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 rounded-2xl flex items-center justify-between gap-3 shadow-md animate-in fade-in slide-in-from-top-3">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span className="text-xs sm:text-sm font-bold">{successMessage}</span>
          </div>
          <button
            onClick={() => setSuccessMessage(null)}
            className="text-emerald-700 dark:text-emerald-400 hover:text-emerald-900 p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#cec8bc] dark:border-slate-800">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-800 dark:text-emerald-400 text-xs font-semibold mb-2">
            <CalendarCheck className="w-3.5 h-3.5" />
            Portal de Residentes • Áreas Comunes
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#262422] dark:text-white">
            Reservas de Áreas Comunes
          </h1>
          <p className="text-xs sm:text-sm text-[#66615b] dark:text-slate-400 mt-1">
            Consulta la disponibilidad, reglamentos y solicita reservas para parrilleros, salones, piscina y áreas del edificio.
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
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 active:bg-emerald-900 text-white text-xs sm:text-sm font-bold rounded-xl shadow-lg shadow-emerald-800/20 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Nueva Solicitud de Reserva
        </button>
      </div>

      {/* KPIs Rápidos */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-4 rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800">
          <div className="text-[11px] font-bold text-[#7d776f] dark:text-slate-400 uppercase">
            Áreas Disponibles
          </div>
          <div className="text-xl sm:text-2xl font-black text-[#262422] dark:text-white mt-1">
            {COMMON_AREAS.length}
          </div>
          <div className="text-[10px] text-emerald-700 dark:text-emerald-400 font-semibold mt-0.5">
            4 espacios habilitados
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800">
          <div className="text-[11px] font-bold text-[#7d776f] dark:text-slate-400 uppercase">
            Reservas Activas
          </div>
          <div className="text-xl sm:text-2xl font-black text-emerald-700 dark:text-emerald-400 mt-1">
            {reservasActivas.length}
          </div>
          <div className="text-[10px] text-[#7d776f] dark:text-slate-400 font-semibold mt-0.5">
            Vigentes este mes
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800">
          <div className="text-[11px] font-bold text-[#7d776f] dark:text-slate-400 uppercase">
            Pendientes de Aprobación
          </div>
          <div className="text-xl sm:text-2xl font-black text-amber-700 dark:text-amber-400 mt-1">
            {reservations.filter((r) => r.estado === 'PENDIENTE').length}
          </div>
          <div className="text-[10px] text-amber-600 dark:text-amber-400 font-semibold mt-0.5">
            En revisión por administración
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800">
          <div className="text-[11px] font-bold text-[#7d776f] dark:text-slate-400 uppercase">
            Horario Límite Sonido
          </div>
          <div className="text-xl sm:text-2xl font-black text-rose-700 dark:text-rose-400 mt-1 font-mono">
            22:00
          </div>
          <div className="text-[10px] text-rose-600 dark:text-rose-400 font-semibold mt-0.5">
            Reglamento de convivencia
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-[#cec8bc] dark:border-slate-800 pb-2">
        <button
          onClick={() => setActiveTab('AREAS')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
            activeTab === 'AREAS'
              ? 'bg-emerald-700 text-white shadow-md'
              : 'bg-[#ede9e1] dark:bg-slate-900 text-[#5c5750] dark:text-slate-400 hover:text-[#262422] border border-[#cec8bc] dark:border-slate-800'
          }`}
        >
          <Calendar className="w-4 h-4" />
          Áreas Comunes Disponibles ({COMMON_AREAS.length})
        </button>

        <button
          onClick={() => setActiveTab('MIS_RESERVAS')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
            activeTab === 'MIS_RESERVAS'
              ? 'bg-emerald-700 text-white shadow-md'
              : 'bg-[#ede9e1] dark:bg-slate-900 text-[#5c5750] dark:text-slate-400 hover:text-[#262422] border border-[#cec8bc] dark:border-slate-800'
          }`}
        >
          <Clock className="w-4 h-4" />
          Mis Reservas Solicitadas ({reservations.length})
        </button>
      </div>

      {/* Vista 1: Áreas Comunes Disponibles */}
      {activeTab === 'AREAS' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {COMMON_AREAS.map((area) => {
            const Icon = area.icon
            return (
              <div
                key={area.id}
                className="rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 p-5 sm:p-6 shadow-xs flex flex-col justify-between hover:border-emerald-600/50 transition-all"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="p-3 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-800">
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#ded8cc] dark:bg-slate-800 text-[#5c5750] dark:text-slate-300">
                      {area.category}
                    </span>
                  </div>

                  <h3 className="text-lg font-black text-[#262422] dark:text-white">
                    {area.name}
                  </h3>
                  <p className="text-xs text-[#5c5750] dark:text-slate-400 mt-1 leading-relaxed">
                    {area.description}
                  </p>

                  <div className="grid grid-cols-2 gap-2 my-4 pt-3 border-t border-[#cec8bc] dark:border-slate-800 text-xs">
                    <div className="flex items-center gap-2 text-[#262422] dark:text-slate-200">
                      <Users className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Capacidad: <strong>{area.capacity} pers.</strong></span>
                    </div>
                    <div className="flex items-center gap-2 text-[#262422] dark:text-slate-200">
                      <Clock className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span className="truncate">{area.horario.split(' ')[0]}</span>
                    </div>
                    <div className="text-[11px] text-[#7d776f] dark:text-slate-400">
                      Garantía: <strong className="text-[#262422] dark:text-white">Bs. {area.costoGarantia}</strong>
                    </div>
                    <div className="text-[11px] text-[#7d776f] dark:text-slate-400">
                      Limpieza: <strong className="text-[#262422] dark:text-white">Bs. {area.costoLimpieza}</strong>
                    </div>
                  </div>

                  <div className="mb-4">
                    <div className="text-[11px] font-bold text-[#5c5750] dark:text-slate-400 uppercase mb-1.5">
                      Equipamiento Incluido:
                    </div>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-[11px] text-[#5c5750] dark:text-slate-300">
                      {area.equipamiento.map((eq, idx) => (
                        <li key={idx} className="flex items-center gap-1.5">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                          <span>{eq}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <button
                  onClick={() => handleOpenModalWithArea(area.id)}
                  className="w-full mt-3 py-2.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer active:scale-98"
                >
                  <CalendarCheck className="w-4 h-4" />
                  Solicitar Reserva para {area.name.split('&')[0]}
                </button>
              </div>
            )
          })}
        </div>
      )}

      {/* Vista 2: Mis Reservas Solicitadas */}
      {activeTab === 'MIS_RESERVAS' && (
        <div className="rounded-2xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 overflow-hidden shadow-xs">
          {reservations.length === 0 ? (
            <div className="p-8 text-center text-[#7d776f] dark:text-slate-400">
              <CalendarCheck className="w-10 h-10 mx-auto text-[#cec8bc] dark:text-slate-700 mb-2" />
              <p className="font-bold text-sm">No tienes solicitudes de reserva registradas.</p>
              <p className="text-xs mt-1">Haz clic en &quot;Nueva Solicitud de Reserva&quot; para agendar un área común.</p>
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
                    className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-[#dfd9ce]/30 dark:hover:bg-slate-800/30 transition-colors"
                  >
                    <div className="space-y-1.5">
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
                        <span className="text-xs text-[#7d776f] dark:text-slate-400">
                          • Solicitada el {res.fechaSolicitud}
                        </span>
                      </div>

                      <h4 className="text-base font-extrabold text-[#262422] dark:text-white">
                        {res.areaName}
                      </h4>

                      <div className="flex flex-wrap items-center gap-3 text-xs text-[#5c5750] dark:text-slate-300">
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
                          {res.invitados} invitados
                        </span>
                      </div>

                      {res.motivo && (
                        <p className="text-xs text-[#7d776f] dark:text-slate-400 italic">
                          Motivo: &quot;{res.motivo}&quot;
                        </p>
                      )}
                    </div>

                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 shrink-0">
                      <div className="text-right text-xs">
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
                          className="px-3 py-1.5 rounded-xl border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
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

      {/* Modal Nueva Reserva */}
      {isNewModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="w-full max-w-lg bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-[#cec8bc] dark:border-slate-800 mb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400">
                  <CalendarCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-black text-[#262422] dark:text-white">
                    Solicitud de Reserva de Área Común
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

            <form onSubmit={handleCreateReservation} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#5c5750] dark:text-slate-300 mb-1">
                  Área Común a Reservar *
                </label>
                <select
                  value={formData.areaId}
                  onChange={(e) => setFormData({ ...formData, areaId: e.target.value })}
                  className="w-full bg-[#ded8cc] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 text-[#262422] dark:text-slate-100 rounded-xl px-3 py-2 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-emerald-600"
                >
                  {COMMON_AREAS.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} (Capacidad máx: {a.capacity} pers. • Garantía: Bs. {a.costoGarantia})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#5c5750] dark:text-slate-300 mb-1">
                    Fecha del Evento *
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.fecha}
                    onChange={(e) => setFormData({ ...formData, fecha: e.target.value })}
                    className="w-full bg-[#ded8cc] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 text-[#262422] dark:text-slate-100 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#5c5750] dark:text-slate-300 mb-1">
                    Horario / Turno *
                  </label>
                  <select
                    value={formData.turno}
                    onChange={(e) => setFormData({ ...formData, turno: e.target.value })}
                    className="w-full bg-[#ded8cc] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 text-[#262422] dark:text-slate-100 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  >
                    <option value="Turno Mañana (09:00 - 13:00)">Turno Mañana (09:00 - 13:00)</option>
                    <option value="Turno Almuerzo (11:00 - 16:00)">Turno Almuerzo (11:00 - 16:00)</option>
                    <option value="Turno Tarde (14:00 - 18:00)">Turno Tarde (14:00 - 18:00)</option>
                    <option value="Turno Noche (18:00 - 23:00)">Turno Noche (18:00 - 23:00)</option>
                    <option value="Jornada Completa (12:00 - 23:30)">Jornada Completa (12:00 - 23:30)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#5c5750] dark:text-slate-300 mb-1">
                  Cantidad Estimada de Asistentes *
                </label>
                <input
                  type="number"
                  min="1"
                  max="60"
                  required
                  value={formData.invitados}
                  onChange={(e) => setFormData({ ...formData, invitados: Number(e.target.value) })}
                  className="w-full bg-[#ded8cc] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 text-[#262422] dark:text-slate-100 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#5c5750] dark:text-slate-300 mb-1">
                  Motivo de la Reserva / Evento
                </label>
                <input
                  type="text"
                  placeholder="Ej. Cumpleaños familiar, almuerzo con amigos..."
                  value={formData.motivo}
                  onChange={(e) => setFormData({ ...formData, motivo: e.target.value })}
                  className="w-full bg-[#ded8cc] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 text-[#262422] dark:text-slate-100 rounded-xl px-3 py-2 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>

              <div className="p-3.5 rounded-xl bg-amber-100/60 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800/50 text-xs text-amber-900 dark:text-amber-300 space-y-1">
                <div className="font-bold flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4 text-amber-600" />
                  Reglamento de Convivencia y Horario de Ruido
                </div>
                <p className="text-[11px] leading-relaxed">
                  El volumen moderado es estricto a partir de las 22:00. El depósito de garantía será reembolsado tras la inspección de entrega del área en estado limpio y sin daños.
                </p>
              </div>

              <label className="flex items-center gap-2 text-xs cursor-pointer select-none">
                <input
                  type="checkbox"
                  required
                  checked={formData.aceptaReglamento}
                  onChange={(e) => setFormData({ ...formData, aceptaReglamento: e.target.checked })}
                  className="rounded border-[#cec8bc] text-emerald-700 focus:ring-emerald-600 cursor-pointer"
                />
                <span className="text-[#262422] dark:text-slate-200 font-medium">
                  Acepto los términos de uso y el depósito de garantía.
                </span>
              </label>

              <div className="pt-3 flex justify-end gap-2 border-t border-[#cec8bc] dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsNewModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-[#5c5750] dark:text-slate-400 hover:bg-[#ded8cc] dark:hover:bg-slate-800 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white transition-all shadow-md active:scale-95 cursor-pointer"
                >
                  Confirmar Solicitud de Reserva
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
