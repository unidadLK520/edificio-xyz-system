// frontend\app\(copropietario)\comunicados\views\FormFields.tsx
import { CategoriaComunicado, PrioridadComunicado } from '../types'

interface FormFieldsProps {
  formTitulo: string
  formCategoria: CategoriaComunicado
  formPrioridad: PrioridadComunicado
  formContenido: string
  onTituloChange: (value: string) => void
  onCategoriaChange: (value: CategoriaComunicado) => void
  onPrioridadChange: (value: PrioridadComunicado) => void
  onContenidoChange: (value: string) => void
}

export function FormFields({
  formTitulo,
  formCategoria,
  formPrioridad,
  formContenido,
  onTituloChange,
  onCategoriaChange,
  onPrioridadChange,
  onContenidoChange
}: FormFieldsProps) {
  return (
    <>
      <div>
        <label className="block text-xs font-black text-[#262422] dark:text-white mb-1">
          1. Título del Aviso *
        </label>
        <input
          type="text"
          required
          placeholder="Ej: Corte programado de agua por limpieza / Convocatoria a asamblea..."
          value={formTitulo}
          onChange={(e) => onTituloChange(e.target.value)}
          className="w-full px-4 py-3 rounded-2xl bg-[#dfd9ce] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 text-xs sm:text-sm text-[#262422] dark:text-white font-bold focus:outline-none focus:ring-2 focus:ring-blue-600 shadow-inner"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-black text-[#262422] dark:text-white mb-1">
            Tipo de Aviso
          </label>
          <select
            value={formCategoria}
            onChange={(e) => onCategoriaChange(e.target.value as CategoriaComunicado)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#dfd9ce] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 text-xs font-extrabold text-[#262422] dark:text-white cursor-pointer"
          >
            <option value="ASAMBLEA">📢 Asamblea de Copropietarios</option>
            <option value="MANTENIMIENTO">🔧 Mantenimiento y Arreglos</option>
            <option value="URGENTE">🚨 Urgente (Corte de servicios)</option>
            <option value="NORMATIVA">📋 Normas y Convivencia</option>
            <option value="FINANZAS">💳 Expensas y Finanzas</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-black text-[#262422] dark:text-white mb-1">
            ¿Es urgente?
          </label>
          <select
            value={formPrioridad}
            onChange={(e) => onPrioridadChange(e.target.value as PrioridadComunicado)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#dfd9ce] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 text-xs font-extrabold text-[#262422] dark:text-white cursor-pointer"
          >
            <option value="ALTA">🔴 Muy Urgente / Importante</option>
            <option value="MEDIA">🟡 Importancia Normal</option>
            <option value="INFORMATIVA">🟢 Aviso Informativo</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-xs font-black text-[#262422] dark:text-white mb-1">
          4. Mensaje del Aviso *
        </label>
        <textarea
          required
          rows={8}
          placeholder="Escribe aquí el texto que leerán los vecinos con claridad y respeto..."
          value={formContenido}
          onChange={(e) => onContenidoChange(e.target.value)}
          className="w-full px-4 py-3 rounded-2xl bg-[#dfd9ce] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 text-xs sm:text-sm text-[#262422] dark:text-white font-normal leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-600 font-sans shadow-inner"
        />
      </div>
    </>
  )
}
