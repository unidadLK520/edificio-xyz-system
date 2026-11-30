// frontend/app/(admin)/flujo-caja/page.tsx
// Módulo de Flujo de Caja y Cuentas Bancarias (Edificio XYZ)

'use client'

import React from 'react'
import { FlujoCajaView } from './components/FlujoCajaView'

export interface MesFlujoData {
  mes: string
  mesCorto: string
  saldoInicial: number
  ingresosOrdinarios: number
  ingresosExtraordinarios: number
  totalIngresos: number
  egresosOperativos: number
  egresosMantenimiento: number
  egresosAdministrativos: number
  totalEgresos: number
  flujoNeto: number
  saldoFinal: number
}

export default function CajaYBancosPage() {
  return <FlujoCajaView />
}
