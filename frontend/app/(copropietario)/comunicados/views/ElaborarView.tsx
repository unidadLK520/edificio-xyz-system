// frontend\app\(copropietario)\comunicados\views\ElaborarView.tsx
import { useState } from 'react'
import { PlantillaComunicado, CategoriaComunicado, PrioridadComunicado, CanalEnvio, ComunicadoItem } from '../types'
import { PlantillasSelector } from './PlantillasSelector'
import { ElaborarForm } from './ElaborarForm'
import { WhatsAppSimulator } from '../WhatsAppSimulator'

interface ElaborarViewProps {
  personasCount: number
  whatsappEstado: string | null
  userRole: string
  programarRefresco: () => void
  onNuevoComunicado: (comunicado: ComunicadoItem) => void
  onCambioTab: () => void
  onShowToast: (msg: string) => void
}

export function ElaborarView({
  personasCount,
  whatsappEstado,
  userRole,
  programarRefresco,
  onNuevoComunicado,
  onCambioTab,
  onShowToast
}: ElaborarViewProps) {
  const [formTitulo, setFormTitulo] = useState<string>('')
  const [formCategoria, setFormCategoria] = useState<CategoriaComunicado>('ASAMBLEA')
  const [formPrioridad, setFormPrioridad] = useState<PrioridadComunicado>('ALTA')
  const [formCanal, setFormCanal] = useState<CanalEnvio>('Ambos')
  const [formContenido, setFormContenido] = useState<string>('')
  const [formTipoDestinatarios, setFormTipoDestinatarios] = useState<'todos' | 'seleccion'>('todos')
  const [formDestinatariosIds, setFormDestinatariosIds] = useState<number[]>([])
  const [formError, setFormError] = useState<string | null>(null)

  const handleAplicarPlantilla = (p: PlantillaComunicado) => {
    setFormTitulo(p.titulo)
    setFormCategoria(p.categoria)
    setFormPrioridad(p.prioridad)
    setFormCanal(p.canalEnvio)
    setFormContenido(p.contenido)
    onShowToast(`✨ Plantilla "${p.tituloBoton}" cargada. Puedes editarla libremente.`)
  }

  const handleLimpiarFormulario = () => {
    setFormTitulo('')
    setFormContenido('')
    setFormDestinatariosIds([])
    setFormError(null)
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <PlantillasSelector onAplicarPlantilla={handleAplicarPlantilla} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <ElaborarForm
          formTitulo={formTitulo}
          formCategoria={formCategoria}
          formPrioridad={formPrioridad}
          formCanal={formCanal}
          formContenido={formContenido}
          formTipoDestinatarios={formTipoDestinatarios}
          formDestinatariosIds={formDestinatariosIds}
          formError={formError}
          personasCount={personasCount}
          whatsappEstado={whatsappEstado}
          userRole={userRole}
          programarRefresco={programarRefresco}
          onNuevoComunicado={onNuevoComunicado}
          onCambioTab={onCambioTab}
          onShowToast={onShowToast}
          onSetFormError={setFormError}
          onLimpiarFormulario={handleLimpiarFormulario}
          onTituloChange={setFormTitulo}
          onCategoriaChange={setFormCategoria}
          onPrioridadChange={setFormPrioridad}
          onCanalChange={setFormCanal}
          onContenidoChange={setFormContenido}
          onTipoDestinatariosChange={setFormTipoDestinatarios}
          onDestinatariosIdsChange={setFormDestinatariosIds}
        />

        <WhatsAppSimulator titulo={formTitulo} contenido={formContenido} />
      </div>
    </div>
  )
}
