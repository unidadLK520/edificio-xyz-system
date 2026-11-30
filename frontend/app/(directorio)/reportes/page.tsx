// frontend/app/(directorio)/reportes/page.tsx
// Módulo 8: Visores de Reportes Financieros y Balances Ejecutivos - Edificio XYZ

'use client'

import React from 'react'
import { ReportesView } from './components/ReportesView'
export type { TabVisor, MesFinanciero, BalanceResponseServer, FlujoCajaResponseServer, MorosoItem, DepartamentoSimple, EstadoCuentaDpto } from './types'

export default function ReportesPage() {
  return <ReportesView />
}
