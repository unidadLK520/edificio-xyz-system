// frontend\app\(copropietario)\comunicados\views\ElaborarForm.tsx
import { useState } from 'react'
import { PenSquare, RotateCcw, AlertCircle, Send } from 'lucide-react'
import { apiFetch } from '@/lib/api'
import { CategoriaComunicado, PrioridadComunicado, CanalEnvio, ComunicadoItem } from '../types'
import { DestinatariosSelector } from './DestinatariosSelector'
import { CanalSelector } from './CanalSelector'
import { FormFields } from './FormFields'

interface ElaborarFormProps {
  formTitulo: string
  formCategoria: CategoriaComunicado
  formPrioridad: PrioridadComunicado
  formCanal: CanalEnvio
  formContenido: string
  formTipoDestinatarios: 'todos' | 'seleccion'
  formDestinatariosIds: number[]
  formError: string | null
  personasCount: number
  whatsappEstado: string | null
  userRole: string
  programarRefresco: () => void
  onNuevoComunicado: (comunicado: ComunicadoItem) => void
  onCambioTab: () => void
  onShowToast: (msg: string) => void
  onSetFormError: (error: string | null) => void
  onLimpiarFormulario: () => void
  onTituloChange: (value: string) => void
  onCategoriaChange: (value: CategoriaComunicado) => void
  onPrioridadChange: (value: PrioridadComunicado) => void
  onCanalChange: (value: CanalEnvio) => void
  onContenidoChange: (value: string) => void
  onTipoDestinatariosChange: (value: 'todos' | 'seleccion') => void
  onDestinatariosIdsChange: (value: number[]) => void
}

export function ElaborarForm({
  formTitulo,
  formCategoria,
  formPrioridad,
  formCanal,
  formContenido,
  formTipoDestinatarios,
  formDestinatariosIds,
  formError,
  personasCount,
  whatsappEstado,
  userRole,
  programarRefresco,
  onNuevoComunicado,
  onCambioTab,
  onShowToast,
  onSetFormError,
  onLimpiarFormulario,
  onTituloChange,
  onCategoriaChange,
  onPrioridadChange,
  onCanalChange,
  onContenidoChange,
  onTipoDestinatariosChange,
  onDestinatariosIdsChange
}: ElaborarFormProps) {
  const [isSubmittingForm, setIsSubmittingForm] = useState<boolean>(false)

  const handleSubmitElaborar = async (e: React.FormEvent) => {
    e.preventDefault()
    onSetFormError(null)

    if (userRole !== 'ADMINISTRADOR') {
      const errorMsg = 'Solo los administradores tienen permiso para emitir avisos oficiales.'
      onSetFormError(errorMsg)
      return
    }

    if (!formTitulo.trim()) {
      const errorMsg = 'Por favor escribe un título para el aviso.'
      onSetFormError(errorMsg)
      return
    }
    if (!formContenido.trim()) {
      const errorMsg = 'Por favor escribe el mensaje o contenido del aviso.'
      onSetFormError(errorMsg)
      return
    }

    if (formTipoDestinatarios === 'seleccion' && formDestinatariosIds.length === 0) {
      const errorMsg = 'Por favor selecciona al menos a un vecino o marca "A todos los vecinos".'
      onSetFormError(errorMsg)
      return
    }

    setIsSubmittingForm(true)

    const targetCount =
      formTipoDestinatarios === 'todos' ? personasCount : formDestinatariosIds.length

    try {
      const res = await apiFetch('/api/v1/comunicados', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          titulo: formTitulo.trim(),
          contenido: formContenido.trim(),
          canalEnvio: formCanal,
          destinatarios: formTipoDestinatarios === 'seleccion' ? formDestinatariosIds : undefined
        })
      })

      if (!res.ok) {
        const errJson = await res.json().catch(() => null)
        let errorMsg = errJson?.message || 'Error al emitir el comunicado.'
        if (errJson?.details) {
          const detailStrings = Object.entries(errJson.details)
            .map(([field, msgs]) => `${field}: ${Array.isArray(msgs) ? msgs.join(', ') : msgs}`)
            .join(' | ')
          if (detailStrings) {
            errorMsg += ` (${detailStrings})`
          }
        }
        onSetFormError(errorMsg)
        setIsSubmittingForm(false)
        return
      }

      const creado = await res.json()
      const nuevoComunicado: ComunicadoItem = {
        idComunicado: creado.idComunicado,
        titulo: creado.titulo,
        contenido: creado.contenido,
        resumen: creado.contenido.length > 140 ? creado.contenido.slice(0, 140) + '...' : creado.contenido,
        categoria: formCategoria,
        prioridad: formPrioridad,
        canalEnvio: (creado.canalEnvio as CanalEnvio) || formCanal,
        fechaPublicacion: creado.fechaPublicacion || new Date().toISOString(),
        isPinned: false,
        autorNombre: 'Administración Edificio XYZ',
        usuarioCreador: creado.usuarioCreador,
        _count: creado._count || { envios: targetCount },
        resumenEnvios: {
          total: targetCount,
          pendientes: targetCount,
          enviados: 0,
          fallidos: 0,
          omitidos: 0
        }
      }

      onNuevoComunicado(nuevoComunicado)
      onShowToast(`🎉 ¡Aviso emitido con éxito a ${targetCount} vecinos vía ${formCanal}!`)

      onLimpiarFormulario()
      onCambioTab()
      setIsSubmittingForm(false)
      programarRefresco()
    } catch (err: any) {
      const errorMsg = err?.message || 'Error de conexión al enviar el comunicado.'
      onSetFormError(errorMsg)
      setIsSubmittingForm(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmitElaborar}
      className="lg:col-span-7 p-5 sm:p-6 rounded-3xl bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 shadow-sm space-y-4"
    >
      <div className="flex items-center justify-between pb-3 border-b border-[#cec8bc] dark:border-slate-800">
        <div className="flex items-center gap-2">
          <PenSquare className="w-5 h-5 text-blue-700 dark:text-blue-400" />
          <h2 className="text-sm sm:text-base font-black text-[#262422] dark:text-white">
            Datos del Comunicado
          </h2>
        </div>
        <button
          type="button"
          onClick={onLimpiarFormulario}
          className="text-xs text-[#7d776f] hover:text-[#262422] dark:hover:text-white flex items-center gap-1 cursor-pointer font-bold"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Limpiar formulario
        </button>
      </div>

      {formError && (
        <div className="p-3 bg-rose-100 dark:bg-rose-950/70 border border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200 rounded-xl flex items-center gap-2 text-xs font-bold">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400" />
          <span>{formError}</span>
        </div>
      )}

      <FormFields
        formTitulo={formTitulo}
        formCategoria={formCategoria}
        formPrioridad={formPrioridad}
        formContenido={formContenido}
        onTituloChange={onTituloChange}
        onCategoriaChange={onCategoriaChange}
        onPrioridadChange={onPrioridadChange}
        onContenidoChange={onContenidoChange}
      />

      <CanalSelector
        formCanal={formCanal}
        whatsappEstado={whatsappEstado}
        onCanalChange={onCanalChange}
      />

      <DestinatariosSelector
        personasCount={personasCount}
        formTipoDestinatarios={formTipoDestinatarios}
        formDestinatariosIds={formDestinatariosIds}
        onTipoChange={onTipoDestinatariosChange}
        onIdsChange={onDestinatariosIdsChange}
      />

      <button
        type="submit"
        disabled={isSubmittingForm || ((formCanal === 'WhatsApp' || formCanal === 'Ambos') && whatsappEstado !== 'conectado')}
        className="w-full flex items-center justify-center gap-2 py-4 bg-emerald-700 hover:bg-emerald-600 active:bg-emerald-800 text-white text-sm sm:text-base font-black rounded-2xl shadow-xl shadow-emerald-800/30 transition-all cursor-pointer disabled:opacity-50"
      >
        <Send className="w-5 h-5" />
        <span>
          {isSubmittingForm
            ? 'Despachando notificaciones a vecinos...'
            : '¡Enviar Aviso a los Vecinos Ahora!'}
        </span>
      </button>
    </form>
  )
}
