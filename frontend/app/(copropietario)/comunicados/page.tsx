// frontend\app\(copropietario)\comunicados\page.tsx
'use client'

import React, { useState, useEffect } from 'react'
import { BadgeCheck } from 'lucide-react'
import { ComunicadoItem } from './types'
import { useComunicados } from './useComunicados'
import { useModals } from './useModals'
import { PageHeader } from './PageHeader'
import { TabNavigation } from './TabNavigation'
import { ElaborarView } from './views/ElaborarView'
import { ListaView } from './views/ListaView'
import { CarteleraView } from './views/CarteleraView'
import { DetalleModal } from './modals/DetalleModal'
import { LecturaModal } from './modals/LecturaModal'
import { EditModal } from './modals/EditModal'
import { DeleteModal } from './modals/DeleteModal'

export default function ComunicadosAmigablesPage() {
  const [activeTab, setActiveTab] = useState<'elaborar' | 'enviados' | 'cartelera'>('enviados')
  const [successToast, setSuccessToast] = useState<string | null>(null)
  const [userRole, setUserRole] = useState<string>('ADMINISTRADOR')

  const {
    comunicados,
    setComunicados,
    personas,
    isLoadingComunicados,
    whatsappEstado,
    fetchComunicados,
    fetchWhatsappEstado,
    programarRefresco
  } = useComunicados()

  const showToast = (msg: string) => {
    setSuccessToast(msg)
    setTimeout(() => setSuccessToast(null), 4000)
  }

  const {
    comunicadoSeleccionadoDetalle,
    cargandoDetalle,
    detalleEnvios,
    reenviandoCanal,
    comunicadoALeer,
    comunicadoAEliminar,
    comunicadoAEditar,
    editTitulo,
    setEditTitulo,
    editContenido,
    setEditContenido,
    isSubmittingEdit,
    setComunicadoALeer,
    setComunicadoAEliminar,
    setComunicadoAEditar,
    handleAbrirDetalleEntregas,
    handleCerrarDetalle,
    handleReenviar,
    handleGuardarEdicionComunicado,
    handleAbrirEdicion,
    handleConfirmarEliminar
  } = useModals(userRole, setComunicados, fetchComunicados, showToast)

  useEffect(() => {
    if (activeTab === 'elaborar') {
      fetchWhatsappEstado()
    }
  }, [activeTab, fetchWhatsappEstado])

  useEffect(() => {
    try {
      const saved = localStorage.getItem('user_role')
      if (saved) {
        const r = saved.toUpperCase()
        setUserRole(r)
        if (r === 'COPROPIETARIO') {
          setActiveTab('cartelera')
        } else {
          setActiveTab('enviados')
        }
      }
    } catch { }
  }, [])

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 font-sans">
      {successToast && (
        <div className="fixed top-5 right-5 z-50 p-4 bg-emerald-600 text-white rounded-2xl flex items-center gap-3 shadow-2xl animate-in fade-in slide-in-from-top-4 duration-300">
          <BadgeCheck className="w-6 h-6 shrink-0" />
          <span className="text-xs sm:text-sm font-extrabold">{successToast}</span>
        </div>
      )}

      <PageHeader
        activeTab={activeTab}
        userRole={userRole}
        onCambiarTab={() => setActiveTab('elaborar')}
      />

      <TabNavigation
        activeTab={activeTab}
        userRole={userRole}
        onCambiarTab={setActiveTab}
        comunicadosCount={comunicados.length}
      />

      {activeTab === 'elaborar' && userRole === 'ADMINISTRADOR' && (
        <ElaborarView
          personasCount={personas.length}
          whatsappEstado={whatsappEstado}
          userRole={userRole}
          programarRefresco={programarRefresco}
          onNuevoComunicado={(c) => setComunicados((prev) => [c, ...prev])}
          onCambioTab={() => setActiveTab('enviados')}
          onShowToast={showToast}
        />
      )}

      {activeTab === 'enviados' && (
        <ListaView
          comunicados={comunicados}
          isLoadingComunicados={isLoadingComunicados}
          userRole={userRole}
          onAbrirDetalle={handleAbrirDetalleEntregas}
          onLeer={setComunicadoALeer}
          onEliminar={setComunicadoAEliminar}
          onFetchComunicados={fetchComunicados}
        />
      )}

      {activeTab === 'cartelera' && (
        <CarteleraView
          comunicados={comunicados}
          isLoadingComunicados={isLoadingComunicados}
          onLeer={setComunicadoALeer}
        />
      )}

      {comunicadoSeleccionadoDetalle && userRole === 'ADMINISTRADOR' && (
        <DetalleModal
          comunicado={comunicadoSeleccionadoDetalle}
          detalleEnvios={detalleEnvios}
          personas={personas}
          cargandoDetalle={cargandoDetalle}
          reenviandoCanal={reenviandoCanal}
          onCerrar={handleCerrarDetalle}
          onReenviar={handleReenviar}
        />
      )}

      {comunicadoALeer && (
        <LecturaModal
          comunicado={comunicadoALeer}
          onCerrar={() => setComunicadoALeer(null)}
        />
      )}

      {comunicadoAEditar && (
        <EditModal
          comunicado={comunicadoAEditar}
          editTitulo={editTitulo}
          editContenido={editContenido}
          isSubmittingEdit={isSubmittingEdit}
          onCerrar={() => setComunicadoAEditar(null)}
          onSubmit={handleGuardarEdicionComunicado}
          onTituloChange={setEditTitulo}
          onContenidoChange={setEditContenido}
        />
      )}

      {comunicadoAEliminar && userRole === 'ADMINISTRADOR' && (
        <DeleteModal
          comunicado={comunicadoAEliminar}
          onCerrar={() => setComunicadoAEliminar(null)}
          onConfirmar={handleConfirmarEliminar}
        />
      )}
    </div>
  )
}
