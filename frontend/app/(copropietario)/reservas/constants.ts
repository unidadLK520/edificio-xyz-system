// frontend\app\(copropietario)\reservas\constants.ts
import { Flame, PartyPopper, Waves, Briefcase } from 'lucide-react'
import { CommonArea, DepartamentoUnidad, Reservation } from './types'

export const COMMON_AREAS: CommonArea[] = [
  {
    id: 'parrillero',
    name: 'Churrasquera & Parrillero VIP',
    category: 'Quincho / Terraza',
    capacity: 25,
    costoGarantia: 200,
    costoLimpieza: 80,
    horario: '11:00 a 23:00 (Turnos Almuerzo y Cena)',
    icon: Flame,
    description: 'Parrilla de acero inoxidable con mesones de granito, juego de comedor y congeladora para eventos familiares.',
    equipamiento: [
      'Parrilla a carbón y chimenea con extractor',
      'Mesas y sillas para 25 personas',
      'Visicooler / Congeladora cervecera',
      'Lavaplatos y mesón de apoyo'
    ],
    badgeColor: 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-800'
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
    description: 'Espacio climatizado ideal para cumpleaños, aniversarios, graduaciones y reuniones familiares o de asamblea.',
    equipamiento: [
      'Aire Acondicionado central',
      'Sistema de sonido Bluetooth integrado',
      'Cocineta equipada con microondas',
      'Batería de baños privados H/M'
    ],
    badgeColor: 'bg-purple-100 dark:bg-purple-950/60 text-purple-800 dark:text-purple-300 border-purple-300 dark:border-purple-800'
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
    description: 'Piscina temperada con deck de descanso, sombrillas y vestidores con duchas higiénicas.',
    equipamiento: [
      'Reposeras de descanso anatómicas',
      'Duchas solares de desinfección',
      'Vestidores H/M y lockers',
      'Salvavidas reglamentarios'
    ],
    badgeColor: 'bg-cyan-100 dark:bg-cyan-950/60 text-cyan-800 dark:text-cyan-300 border-cyan-300 dark:border-cyan-800'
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
    description: 'Ambiente silencioso con conexión de fibra óptica de alta velocidad, ideal para teletrabajo o juntas de comité.',
    equipamiento: [
      'WiFi de alta velocidad 500 Mbps',
      'Pantalla 65" para presentaciones',
      'Pizarra acrílica de trabajo',
      'Tomas eléctricas y USB dedicadas'
    ],
    badgeColor: 'bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border-blue-300 dark:border-blue-800'
  }
]

export const DEFAULT_DEPARTAMENTOS: DepartamentoUnidad[] = [
  { idDepartamento: 101, numero: '101', piso: 1, areaM2: 75, estado: 'Disponible', tipologia: 'Tipo A' },
  { idDepartamento: 102, numero: '102', piso: 1, areaM2: 85, estado: 'Ocupado', tipologia: 'Tipo B' },
  { idDepartamento: 103, numero: '103', piso: 1, areaM2: 95, estado: 'Disponible', tipologia: 'Tipo C' },
  { idDepartamento: 201, numero: '201', piso: 2, areaM2: 75, estado: 'Disponible', tipologia: 'Tipo A' },
  { idDepartamento: 202, numero: '202', piso: 2, areaM2: 85, estado: 'Ocupado', tipologia: 'Tipo B' },
  { idDepartamento: 301, numero: '301', piso: 3, areaM2: 120, estado: 'Disponible', tipologia: 'Tipo C' },
  { idDepartamento: 302, numero: '302', piso: 3, areaM2: 85, estado: 'Ocupado', tipologia: 'Tipo B' },
  { idDepartamento: 401, numero: '401', piso: 4, areaM2: 130, estado: 'Disponible', tipologia: 'Tipo C' }
]

export const INITIAL_RESERVATIONS: Reservation[] = [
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
