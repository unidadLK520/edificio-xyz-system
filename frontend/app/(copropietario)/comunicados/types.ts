// frontend\app\(copropietario)\comunicados\types.ts
export type CategoriaComunicado = 'ASAMBLEA' | 'MANTENIMIENTO' | 'URGENTE' | 'NORMATIVA' | 'FINANZAS'
export type PrioridadComunicado = 'ALTA' | 'MEDIA' | 'INFORMATIVA'
export type CanalEnvio = 'Correo' | 'WhatsApp' | 'Ambos' | 'Solo sistema'
export type EstadoEnvio = 'Entregado' | 'Enviado' | 'Pendiente' | 'Fallido'

export interface DestinatarioPersona {
  idPersona: number
  nombres: string
  apellidos: string
  correo?: string
  telefono?: string
  dptoNumero?: string
  rol?: string
}

export interface EnvioDetalleItem {
  idEnvio: number
  idPersona: number
  fechaEnvio?: string | null
  estadoEnvio?: string | null
  estadoWhatsapp?: string | null
  fechaEnvioWhatsapp?: string | null
  errorWhatsapp?: string | null
  canal?: CanalEnvio
  persona?: {
    nombres: string
    apellidos: string
    correo?: string
    telefono?: string
  }
}

export interface ResumenEnvios {
  total: number
  pendientes: number
  enviados: number
  fallidos: number
  omitidos?: number
}

export interface ComunicadoItem {
  idComunicado: number
  titulo: string
  contenido: string
  resumen?: string
  categoria: CategoriaComunicado
  prioridad: PrioridadComunicado
  fechaPublicacion: string
  canalEnvio: CanalEnvio
  isPinned?: boolean
  autorNombre?: string
  usuarioCreador?: { nombreUsuario: string } | null
  _count?: { envios: number }
  envios?: EnvioDetalleItem[]
  resumenEnvios?: ResumenEnvios
}

export interface PlantillaComunicado {
  id: string
  tituloBoton: string
  descripcionCorta: string
  icono: string
  colorTag: string
  titulo: string
  categoria: CategoriaComunicado
  prioridad: PrioridadComunicado
  canalEnvio: CanalEnvio
  resumen: string
  contenido: string
}
