// frontend/app/(copropietario)/documentos/types.ts

export type TipoDocumento =
  | 'Reglamento'
  | 'Acta'
  | 'Contrato'
  | 'Informe Financiero'
  | 'Comprobante'
  | 'Manual / Otro'

export interface DocumentoItem {
  idDocumento: number
  tipoDocumento: string
  nombre: string
  urlArchivo: string
  fechaSubida: string
  idUsuarioSubida?: number | null
  descripcion?: string | null
  usuarioSubida?: {
    idUsuario: number
    nombreUsuario: string
  } | null
}

export interface DocumentoFormState {
  tipoDocumento: string
  nombre: string
  urlArchivo: string
  descripcion: string
  nombreArchivoLocal?: string
}

export const TIPOS_DOCUMENTO: TipoDocumento[] = [
  'Reglamento',
  'Acta',
  'Contrato',
  'Informe Financiero',
  'Comprobante',
  'Manual / Otro',
]
