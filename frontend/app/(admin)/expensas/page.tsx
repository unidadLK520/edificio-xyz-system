// frontend/app/(admin)/expensas/page.tsx
// HU04: Módulo de Gestión, Emisión Masiva, Recaudación de Expensas y Control de Morosidad
// Reglas Edificio XYZ: La expensa cubre áreas comunes y se genera para todos los departamentos.

'use client'

import SimuladorFechaBar from '@/components/SimuladorFechaBar'
import ToastBar from '@/components/expensas/ToastBar'
import ExpensasHeader from '@/components/expensas/ExpensasHeader'
import ExpensasKpis from '@/components/expensas/ExpensasKpis'
import ExpensasTabs from '@/components/expensas/ExpensasTabs'
import ExpensasListadoTab from '@/components/expensas/ExpensasListadoTab'
import TarifarioView from '@/components/expensas/TarifarioView'
import MorososView from '@/components/expensas/MorososView'
import SimuladorView from '@/components/expensas/SimuladorView'
import ExpensasModals from '@/components/expensas/ExpensasModals'
import { useFechaSistema } from '@/context/FechaSistemaContext'
import { useExpensasToasts } from '@/components/expensas/hooks/useExpensasToasts'
import { useExpensasData } from '@/components/expensas/hooks/useExpensasData'
import { useExpensasSeleccion } from '@/components/expensas/hooks/useExpensasSeleccion'
import { useExpensasEmision } from '@/components/expensas/hooks/useExpensasEmision'
import { useExpensasMora } from '@/components/expensas/hooks/useExpensasMora'
import { useExpensasPagos } from '@/components/expensas/hooks/useExpensasPagos'
import { useExpensasEstadoCuenta } from '@/components/expensas/hooks/useExpensasEstadoCuenta'
import { useExpensasPagoAdmin } from '@/components/expensas/hooks/useExpensasPagoAdmin'

export default function ExpensasPage() {
  const { fechaSistema } = useFechaSistema()

  const toasts = useExpensasToasts()
  const data = useExpensasData()
  const seleccion = useExpensasSeleccion({
    expensas: data.expensas,
    periodosDisponibles: data.periodosDisponibles,
    filtroPeriodo: data.filtroPeriodo
  })
  const emision = useExpensasEmision({
    showToast: toasts.showToast,
    showErrorToast: toasts.showErrorToast,
    fetchExpensas: data.fetchExpensas,
    fetchMorosos: data.fetchMorosos,
    setFiltroEstado: data.setFiltroEstado,
    setFiltroPeriodo: data.setFiltroPeriodo,
    setSearchTerm: data.setSearchTerm,
    setActiveTab: data.setActiveTab
  })
  const mora = useExpensasMora({
    showToast: toasts.showToast,
    showErrorToast: toasts.showErrorToast,
    fetchExpensas: data.fetchExpensas,
    fetchMorosos: data.fetchMorosos
  })
  const pagos = useExpensasPagos({
    showToast: toasts.showToast,
    showErrorToast: toasts.showErrorToast,
    setModalError: toasts.setModalError,
    fetchExpensas: data.fetchExpensas,
    personasList: data.personasList,
    setSelectedReceipt: seleccion.setSelectedReceipt
  })
  const estadoCuenta = useExpensasEstadoCuenta({
    showErrorToast: toasts.showErrorToast,
    fetchExpensas: data.fetchExpensas,
    fetchMorosos: data.fetchMorosos
  })
  const pagoAdmin = useExpensasPagoAdmin({
    showToast: toasts.showToast,
    fetchExpensas: data.fetchExpensas,
    fetchMorosos: data.fetchMorosos,
    handleVerEstadoCuenta: estadoCuenta.handleVerEstadoCuenta,
    selectedDeptoIdParaEstadoCuenta: estadoCuenta.selectedDeptoIdParaEstadoCuenta,
    estadoCuentaData: estadoCuenta.estadoCuentaData
  })

  const isPrintable =
    !seleccion.selectedReceipt &&
    !seleccion.selectedExtracto &&
    !seleccion.isExtractoGeneralOpen &&
    !estadoCuenta.isEstadoCuentaModalOpen

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <ToastBar
        successToast={toasts.successToast}
        errorToast={toasts.errorToast}
        apiError={data.apiError}
        onRetry={() => data.fetchExpensas()}
      />

      <SimuladorFechaBar />

      <ExpensasHeader
        politicaMora={mora.politicaMora}
        onAbrirExtractoGeneral={seleccion.abrirExtractoGeneral}
        onAbrirMoraConfig={mora.abrirModalMora}
        onAbrirAnticipo={() => seleccion.setIsAnticipoModalOpen(true)}
        onAbrirEmitirIndividual={emision.abrirEmitirIndividual}
        onAbrirEmitirMasivo={emision.abrirEmisionModal}
      />

      <ExpensasKpis
        totalFacturado={data.totalFacturado}
        totalCobrado={data.totalCobrado}
        totalPendiente={data.totalPendiente}
        tasaCumplimiento={data.tasaCumplimiento}
        cantidadExpensas={data.expensas.length}
      />

      <ExpensasTabs
        activeTab={data.activeTab}
        setActiveTab={data.setActiveTab}
        totalExpensas={data.expensas.length}
        totalMorosos={data.expensas.filter((e) => e.estado === 'Moroso').length}
      />

      {data.activeTab === 'todas' ? (
        <ExpensasListadoTab
          expensasFiltradas={data.expensasFiltradas}
          searchTerm={data.searchTerm}
          setSearchTerm={data.setSearchTerm}
          filtroTipoDpto={data.filtroTipoDpto}
          setFiltroTipoDpto={data.setFiltroTipoDpto}
          tiposDepartamento={data.tiposDepartamento}
          filtroPeriodo={data.filtroPeriodo}
          setFiltroPeriodo={data.setFiltroPeriodo}
          periodosDisponibles={data.periodosDisponibles}
          filtroEstado={data.filtroEstado}
          setFiltroEstado={data.setFiltroEstado}
          onVerMora={seleccion.abrirMoraDetalle}
          onQr={seleccion.abrirQr}
          onEditar={seleccion.abrirEditar}
          onExtra={emision.abrirExtra}
          onExtracto={seleccion.abrirExtracto}
          onRecibo={seleccion.setSelectedReceipt}
          onCobrar={pagos.abrirModalPago}
          onVerEstadoCuenta={estadoCuenta.handleVerEstadoCuenta}
        />
      ) : data.activeTab === 'cuotas' ? (
        <TarifarioView
          expensas={data.expensas}
          tiposDepartamento={data.tiposDepartamento}
          totalFacturado={data.totalFacturado}
          isPrintable={isPrintable}
          onExtracto={seleccion.abrirExtracto}
        />
      ) : data.activeTab === 'morosos' ? (
        <MorososView
          expensas={data.expensas}
          onVerMora={seleccion.abrirMoraDetalle}
          onVerEstadoCuenta={estadoCuenta.handleVerEstadoCuenta}
        />
      ) : (
        <SimuladorView
          simDptoSeleccionado={data.simDptoSeleccionado}
          setSimDptoSeleccionado={data.setSimDptoSeleccionado}
          departamentosUnicosParaAnticipo={data.departamentosUnicosParaAnticipo}
          fechaSistema={fechaSistema}
        />
      )}

      <ExpensasModals
        toasts={toasts}
        data={data}
        seleccion={seleccion}
        emision={emision}
        mora={mora}
        pagos={pagos}
        estadoCuenta={estadoCuenta}
        pagoAdmin={pagoAdmin}
      />
    </div>
  )
}
