// frontend/components/expensas/ExpensasModals.tsx
// Conjunto de modales del módulo de Expensas (emisión, mora, pagos y administración)
'use client'

import CobroQrSimuladorModal from '@/components/CobroQrSimuladorModal'
import RegistrarAnticipoModal from '@/components/RegistrarAnticipoModal'
import RegistrarExtraModal from '@/components/RegistrarExtraModal'
import EditarExpensaModal from '@/components/EditarExpensaModal'
import EmitirExpensaIndividualModal from '@/components/EmitirExpensaIndividualModal'
import DetalleMoraModal from '@/components/DetalleMoraModal'
import EmitirMasivoModal from './EmitirMasivoModal'
import MoraConfigModal from './MoraConfigModal'
import RegistrarPagoModal from './RegistrarPagoModal'
import ReciboModal from './ReciboModal'
import ExtractoModal from './ExtractoModal'
import EstadoCuentaModal from './EstadoCuentaModal'
import AnularPagoModal from './AnularPagoModal'
import CorregirPagoModal from './CorregirPagoModal'
import { buildReciboQr } from './utils'
import { ExpensasToasts } from './hooks/useExpensasToasts'
import { ExpensasData } from './hooks/useExpensasData'
import { ExpensasSeleccion } from './hooks/useExpensasSeleccion'
import { ExpensasEmision } from './hooks/useExpensasEmision'
import { ExpensasMora } from './hooks/useExpensasMora'
import { ExpensasPagos } from './hooks/useExpensasPagos'
import { ExpensasEstadoCuenta } from './hooks/useExpensasEstadoCuenta'
import { ExpensasPagoAdmin } from './hooks/useExpensasPagoAdmin'

interface ExpensasModalsProps {
  toasts: ExpensasToasts
  data: ExpensasData
  seleccion: ExpensasSeleccion
  emision: ExpensasEmision
  mora: ExpensasMora
  pagos: ExpensasPagos
  estadoCuenta: ExpensasEstadoCuenta
  pagoAdmin: ExpensasPagoAdmin
}

export default function ExpensasModals({
  toasts,
  data,
  seleccion,
  emision,
  mora,
  pagos,
  estadoCuenta,
  pagoAdmin
}: ExpensasModalsProps) {
  return (
    <>
      <EmitirMasivoModal
        isOpen={emision.isEmitirModalOpen}
        onClose={emision.cerrarEmisionModal}
        onEmitirIndividual={emision.abrirEmitirIndividual}
        nuevoPeriodo={emision.nuevoPeriodo}
        setNuevoPeriodo={emision.setNuevoPeriodo}
        nuevaFechaVencimiento={emision.nuevaFechaVencimiento}
        setNuevaFechaVencimiento={emision.setNuevaFechaVencimiento}
        isSubmittingEmision={emision.isSubmittingEmision}
        emisionError={emision.emisionError}
        resultadoEmision={emision.resultadoEmision}
        handleEmisionMasiva={emision.handleEmisionMasiva}
      />

      <MoraConfigModal
        isOpen={mora.isMoraModalOpen}
        onClose={() => mora.setIsMoraModalOpen(false)}
        moraError={mora.moraError}
        politicaMora={mora.politicaMora}
        isSubmittingMora={mora.isSubmittingMora}
        handleGuardarReglaMora={mora.handleGuardarReglaMora}
        moraTipoPenalidadInput={mora.moraTipoPenalidadInput}
        setMoraTipoPenalidadInput={mora.setMoraTipoPenalidadInput}
        moraMontoFijoInput={mora.moraMontoFijoInput}
        setMoraMontoFijoInput={mora.setMoraMontoFijoInput}
        nuevaTasaMoraInput={mora.nuevaTasaMoraInput}
        setNuevaTasaMoraInput={mora.setNuevaTasaMoraInput}
        moraDiaVencimientoInput={mora.moraDiaVencimientoInput}
        setMoraDiaVencimientoInput={mora.setMoraDiaVencimientoInput}
        moraDiasGraciaInput={mora.moraDiasGraciaInput}
        setMoraDiasGraciaInput={mora.setMoraDiasGraciaInput}
        moraDiaGeneracionInput={mora.moraDiaGeneracionInput}
        setMoraDiaGeneracionInput={mora.setMoraDiaGeneracionInput}
        historialReglasMora={mora.historialReglasMora}
      />

      <RegistrarPagoModal
        isOpen={pagos.isPagarModalOpen}
        onClose={() => pagos.setIsPagarModalOpen(false)}
        expensaAPagar={pagos.expensaAPagar}
        modalError={toasts.modalError}
        montoPagoInput={pagos.montoPagoInput}
        setMontoPagoInput={pagos.setMontoPagoInput}
        idPersonaPagadorInput={pagos.idPersonaPagadorInput}
        setIdPersonaPagadorInput={pagos.setIdPersonaPagadorInput}
        personasList={data.personasList}
        metodoPagoInput={pagos.metodoPagoInput}
        setMetodoPagoInput={pagos.setMetodoPagoInput}
        comprobanteUrlInput={pagos.comprobanteUrlInput}
        setComprobanteUrlInput={pagos.setComprobanteUrlInput}
        isSubmittingPago={pagos.isSubmittingPago}
        handleRegistrarPagoSubmit={pagos.handleRegistrarPagoSubmit}
      />

      <ReciboModal
        selectedReceipt={seleccion.selectedReceipt}
        onClose={() => seleccion.setSelectedReceipt(null)}
      />

      <ExtractoModal
        isOpen={Boolean(seleccion.selectedExtracto || seleccion.isExtractoGeneralOpen)}
        selectedExtracto={seleccion.selectedExtracto}
        onClose={seleccion.cerrarExtracto}
        periodoExtracto={seleccion.periodoExtracto}
        gastosTotalesEdificioPeriodo={seleccion.gastosTotalesEdificioPeriodo}
        tiposDepartamento={data.tiposDepartamento}
        departamentosList={data.departamentosList}
      />

      <EstadoCuentaModal
        isOpen={estadoCuenta.isEstadoCuentaModalOpen}
        onClose={() => estadoCuenta.setIsEstadoCuentaModalOpen(false)}
        estadoCuentaData={estadoCuenta.estadoCuentaData}
        filtroECEstado={estadoCuenta.filtroECEstado}
        setFiltroECEstado={estadoCuenta.setFiltroECEstado}
        filtroECPeriodo={estadoCuenta.filtroECPeriodo}
        setFiltroECPeriodo={estadoCuenta.setFiltroECPeriodo}
        filtroECDesde={estadoCuenta.filtroECDesde}
        setFiltroECDesde={estadoCuenta.setFiltroECDesde}
        filtroECHasta={estadoCuenta.filtroECHasta}
        setFiltroECHasta={estadoCuenta.setFiltroECHasta}
        isLoadingEC={estadoCuenta.isLoadingEC}
        limpiarFiltrosEC={estadoCuenta.limpiarFiltrosEC}
        aplicarFiltrosEC={estadoCuenta.aplicarFiltrosEC}
        abrirCorregirPago={pagoAdmin.abrirCorregirPago}
        abrirAnularPago={pagoAdmin.abrirAnularPago}
      />

      <AnularPagoModal
        pagoAAnular={pagoAdmin.pagoAAnular}
        onClose={() => {
          pagoAdmin.setPagoAAnular(null)
          pagoAdmin.setAnulacionError(null)
        }}
        motivoAnulacionInput={pagoAdmin.motivoAnulacionInput}
        setMotivoAnulacionInput={pagoAdmin.setMotivoAnulacionInput}
        isSubmittingAnulacion={pagoAdmin.isSubmittingAnulacion}
        anulacionError={pagoAdmin.anulacionError}
        handleAnularPagoSubmit={pagoAdmin.handleAnularPagoSubmit}
      />

      <CorregirPagoModal
        pagoACorregir={pagoAdmin.pagoACorregir}
        onClose={() => {
          pagoAdmin.setPagoACorregir(null)
          pagoAdmin.setCorregirError(null)
        }}
        corregirMontoInput={pagoAdmin.corregirMontoInput}
        setCorregirMontoInput={pagoAdmin.setCorregirMontoInput}
        corregirIdPersonaInput={pagoAdmin.corregirIdPersonaInput}
        setCorregirIdPersonaInput={pagoAdmin.setCorregirIdPersonaInput}
        personasList={data.personasList}
        corregirMetodoInput={pagoAdmin.corregirMetodoInput}
        setCorregirMetodoInput={pagoAdmin.setCorregirMetodoInput}
        corregirMotivoInput={pagoAdmin.corregirMotivoInput}
        setCorregirMotivoInput={pagoAdmin.setCorregirMotivoInput}
        isSubmittingCorregir={pagoAdmin.isSubmittingCorregir}
        corregirError={pagoAdmin.corregirError}
        handleCorregirPagoSubmit={pagoAdmin.handleCorregirPagoSubmit}
      />

      <CobroQrSimuladorModal
        isOpen={seleccion.isQrSimuladorOpen}
        onClose={() => seleccion.setIsQrSimuladorOpen(false)}
        expensa={seleccion.expensaParaQr}
        personasList={data.personasList}
        onPaymentSuccess={(resultado) => {
          toasts.showToast('Pago registrado exitosamente')
          data.fetchExpensas()
          const recibo = buildReciboQr(resultado, seleccion.expensaParaQr)
          if (recibo) seleccion.setSelectedReceipt(recibo)
        }}
      />

      <RegistrarAnticipoModal
        isOpen={seleccion.isAnticipoModalOpen}
        onClose={() => seleccion.setIsAnticipoModalOpen(false)}
        departamentos={data.departamentosUnicosParaAnticipo}
        personasList={data.personasList}
        onSuccess={(msg) => {
          toasts.showToast(msg)
          data.fetchExpensas()
        }}
      />

      <EmitirExpensaIndividualModal
        isOpen={emision.isEmitirIndividualModalOpen}
        onClose={() => emision.setIsEmitirIndividualModalOpen(false)}
        departamentos={data.departamentosUnicosParaAnticipo}
        expensasExistentes={data.expensas}
        onSuccess={(idExpensa, msg, extraData) => {
          toasts.showToast(msg)
          if (extraData && idExpensa) {
            emision.handleGuardarExtra(idExpensa, extraData.concepto, extraData.monto)
          }
          data.fetchExpensas()
        }}
      />

      <EditarExpensaModal
        isOpen={seleccion.isEditarExpensaModalOpen}
        onClose={() => seleccion.setIsEditarExpensaModalOpen(false)}
        expensa={seleccion.expensaParaEditar}
        onSuccess={() => {
          toasts.showToast('✅ Montos de expensa actualizados exitosamente')
          data.fetchExpensas()
        }}
      />

      <RegistrarExtraModal
        isOpen={emision.isExtraModalOpen}
        onClose={() => emision.setIsExtraModalOpen(false)}
        expensa={emision.expensaParaExtra}
        onSuccess={emision.handleGuardarExtra}
      />

      <DetalleMoraModal
        isOpen={Boolean(seleccion.selectedExpensaParaMora)}
        onClose={() => seleccion.setSelectedExpensaParaMora(null)}
        expensa={seleccion.selectedExpensaParaMora}
        onOpenQr={(exp) => {
          seleccion.setSelectedExpensaParaMora(null)
          seleccion.setExpensaParaQr(exp)
          seleccion.setIsQrSimuladorOpen(true)
        }}
      />
    </>
  )
}
