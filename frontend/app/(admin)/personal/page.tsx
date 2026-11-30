// frontend/app/(admin)/personal/page.tsx
// Módulo de Gestión de Personal, Planilla de Sueldos e Historial de Pagos de Empleados (Edificio XYZ)

'use client'

import React from 'react'
import { PersonalView } from './components/PersonalView'
export type { EmpleadoItem, PagoEmpleadoItem } from './types'

export default function PersonalPage() {
  return <PersonalView />
}
