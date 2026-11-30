// frontend\app\(admin)\personal\types.ts
export interface EmpleadoItem {
  idEmpleado: number
  nombres: string
  apellidos: string
  ci: string
  cargo?: string | null
  salarioBase: number
  fechaIngreso: string
  activo: boolean
  _count?: { pagos: number }
}

export interface PagoEmpleadoItem {
  idPagoEmpleado: number
  idEmpleado: number
  periodo: string
  salarioPagado: number
  anticipos: number
  bonificaciones: number
  descuentos: number
  fechaPago: string
  idMovimiento?: number | null
  empleado?: { idEmpleado?: number; nombres: string; apellidos: string; ci?: string; cargo?: string | null }
  movimiento?: { idMovimiento: number; descripcion: string; fecha: string } | null
}
