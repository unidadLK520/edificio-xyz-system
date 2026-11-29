// frontend/components/usuarios/UsuariosTable.tsx
'use client'

import React from 'react'
import { Phone, Shield, User, Mail, Hash } from 'lucide-react'
import { UsuarioItem } from './types'

interface UsuariosTableProps {
  usuarios: UsuarioItem[]
  loading: boolean
  onChangeRol: (idUsuario: number, nuevoRol: string) => void
  onToggleEstado: (idUsuario: number, estadoActual: boolean) => void
}

export const UsuariosTable: React.FC<UsuariosTableProps> = ({
  usuarios,
  loading,
  onChangeRol,
  onToggleEstado
}) => {
  if (loading) {
    return (
      <div className="p-8 sm:p-12 text-center text-slate-500 flex flex-col items-center gap-2">
        <div className="w-6 h-6 border-3 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
        <span className="text-xs sm:text-sm">Cargando usuarios y datos personales...</span>
      </div>
    )
  }

  if (usuarios.length === 0) {
    return (
      <div className="p-8 sm:p-12 text-center text-slate-500">
        <p className="text-sm sm:text-base font-semibold">No se encontraron usuarios</p>
        <p className="text-xs text-slate-400 mt-1">
          Prueba ajustando el término de búsqueda o el filtro de rol.
        </p>
      </div>
    )
  }

  return (
    <>
      {/* VISTA DESKTOP / TABLET (TABLA COMPLETA) */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#cec8bc] dark:border-slate-800 bg-[#dfd9ce]/60 dark:bg-slate-950/50 text-[10px] font-bold uppercase tracking-wider text-[#7d776f] dark:text-slate-400">
              <th className="py-3 px-4">Datos Personales</th>
              <th className="py-3 px-4">CI / NIT</th>
              <th className="py-3 px-4">Cuenta / Usuario</th>
              <th className="py-3 px-4">Rol Asignado</th>
              <th className="py-3 px-4">Estado</th>
              <th className="py-3 px-4 text-right">Acciones Admin</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#cec8bc]/50 dark:divide-slate-800 text-xs sm:text-sm">
            {usuarios.map((user) => (
              <tr
                key={user.idUsuario}
                className="hover:bg-[#e4ded4]/60 dark:hover:bg-slate-800/40 transition-colors"
              >
                {/* PERSONA */}
                <td className="py-3 px-4">
                  <div className="flex items-center gap-2.5">
                    <span className="w-8 h-8 rounded-full bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 font-bold text-xs flex items-center justify-center shrink-0 border border-indigo-500/20">
                      {user.persona
                        ? `${user.persona.nombres[0]}${user.persona.apellidos[0]}`.toUpperCase()
                        : user.nombreUsuario.substring(0, 2).toUpperCase()}
                    </span>
                    <div>
                      <span className="font-bold text-[#262422] dark:text-white block text-xs sm:text-sm">
                        {user.persona
                          ? `${user.persona.nombres} ${user.persona.apellidos}`
                          : user.nombreUsuario}
                      </span>
                      {user.persona?.telefono && (
                        <span className="text-[11px] text-[#7d776f] dark:text-slate-400 flex items-center gap-1 mt-0.5">
                          <Phone className="w-2.5 h-2.5 text-slate-400 shrink-0" />
                          {user.persona.telefono}
                        </span>
                      )}
                    </div>
                  </div>
                </td>

                {/* CI NIT */}
                <td className="py-3 px-4 font-mono text-xs text-[#262422] dark:text-slate-300">
                  {user.persona?.ciNit ? (
                    <span className="px-2 py-0.5 rounded bg-[#ded8cc] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 font-bold">
                      {user.persona.ciNit}
                    </span>
                  ) : (
                    <span className="text-slate-400 italic text-[11px]">No registrado</span>
                  )}
                </td>

                {/* USUARIO Y CORREO */}
                <td className="py-3 px-4">
                  <span className="font-bold text-[#262422] dark:text-slate-100 block font-mono text-xs">
                    @{user.nombreUsuario}
                  </span>
                  <span className="text-[11px] text-[#7d776f] dark:text-slate-400 block truncate max-w-[180px]">
                    {user.correo}
                  </span>
                </td>

                {/* ROL */}
                <td className="py-3 px-4">
                  <select
                    value={user.rol.nombre.toUpperCase()}
                    onChange={(e) => onChangeRol(user.idUsuario, e.target.value)}
                    className="py-1 px-2 text-xs font-semibold rounded-lg bg-[#ded8cc] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 text-[#262422] dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
                  >
                    <option value="ADMINISTRADOR">Administrador</option>
                    <option value="DIRECTORIO">Directorio</option>
                    <option value="CONSULTA">Consulta</option>
                    <option value="COPROPIETARIO">Copropietario</option>
                  </select>
                </td>

                {/* ESTADO */}
                <td className="py-3 px-4">
                  {user.activo ? (
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 text-[10px] font-bold">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
                      Habilitado
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border border-rose-300 dark:border-rose-800 text-[10px] font-bold">
                      <span className="h-1.5 w-1.5 rounded-full bg-rose-500"></span>
                      Inhabilitado
                    </span>
                  )}
                </td>

                {/* ACCIONES */}
                <td className="py-3 px-4 text-right">
                  <button
                    onClick={() => onToggleEstado(user.idUsuario, user.activo)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                      user.activo
                        ? 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-900/50'
                        : 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-900/50'
                    }`}
                  >
                    {user.activo ? 'Desactivar' : 'Activar'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* VISTA MÓVIL (TARJETAS ULTRA COMPACTAS Y ELEGANTES) */}
      <div className="block md:hidden p-2 space-y-1.5">
        {usuarios.map((user) => (
          <div
            key={`mobile-user-${user.idUsuario}`}
            className="p-2 sm:p-2.5 rounded-lg bg-[#dfd9ce]/40 dark:bg-slate-950/50 border border-[#cec8bc] dark:border-slate-800 space-y-1.5"
          >
            {/* Header de la tarjeta */}
            <div className="flex items-center justify-between gap-1.5 border-b border-[#cec8bc]/40 dark:border-slate-800 pb-1">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="w-6 h-6 rounded-full bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 font-bold text-[10px] flex items-center justify-center shrink-0 border border-indigo-500/20">
                  {user.persona
                    ? `${user.persona.nombres[0]}${user.persona.apellidos[0]}`.toUpperCase()
                    : user.nombreUsuario.substring(0, 2).toUpperCase()}
                </span>
                <div className="min-w-0 flex items-center gap-1.5">
                  <span className="font-extrabold text-[#262422] dark:text-white text-xs truncate">
                    {user.persona
                      ? `${user.persona.nombres} ${user.persona.apellidos}`
                      : user.nombreUsuario}
                  </span>
                  <span className="text-[10px] text-[#7d776f] dark:text-slate-400 font-mono shrink-0">
                    @{user.nombreUsuario}
                  </span>
                </div>
              </div>

              {/* Badge de estado */}
              {user.activo ? (
                <span className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 text-[9px] font-extrabold shrink-0">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
                  Habilitado
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border border-rose-300 dark:border-rose-800 text-[9px] font-extrabold shrink-0">
                  <span className="h-1.5 w-1.5 rounded-full bg-rose-500"></span>
                  Inhabilitado
                </span>
              )}
            </div>

            {/* Datos Personales y de Contacto Compactos */}
            <div className="text-[10px] text-[#5c5750] dark:text-slate-300 space-y-0.5">
              <div className="flex items-center justify-between">
                <span>
                  <strong className="text-[#7d776f] dark:text-slate-400 font-medium">CI:</strong>{' '}
                  <span className="font-mono text-[#262422] dark:text-white font-bold">
                    {user.persona?.ciNit || 'No registrado'}
                  </span>
                </span>
                <span>
                  <strong className="text-[#7d776f] dark:text-slate-400 font-medium">Tel:</strong>{' '}
                  <span className="font-mono text-[#262422] dark:text-white">
                    {user.persona?.telefono || '-'}
                  </span>
                </span>
              </div>
              <div className="truncate text-[#7d776f] dark:text-slate-400">
                <span className="font-medium">Correo:</span>{' '}
                <span className="text-[#262422] dark:text-white font-mono">{user.correo}</span>
              </div>
            </div>

            {/* Controles: Selector de Rol y Acción Activar/Desactivar */}
            <div className="flex items-center justify-between gap-1.5 pt-1 border-t border-[#cec8bc]/40 dark:border-slate-800">
              <div className="flex items-center gap-1">
                <span className="text-[10px] text-[#7d776f] dark:text-slate-400 font-bold">Rol:</span>
                <select
                  value={user.rol.nombre.toUpperCase()}
                  onChange={(e) => onChangeRol(user.idUsuario, e.target.value)}
                  className="py-0.5 px-1.5 text-[10px] font-bold rounded bg-[#ded8cc] dark:bg-slate-800 border border-[#cec8bc] dark:border-slate-700 text-[#262422] dark:text-slate-200 focus:outline-none cursor-pointer"
                >
                  <option value="ADMINISTRADOR">Admin</option>
                  <option value="DIRECTORIO">Directorio</option>
                  <option value="CONSULTA">Consulta</option>
                  <option value="COPROPIETARIO">Copropietario</option>
                </select>
              </div>

              <button
                onClick={() => onToggleEstado(user.idUsuario, user.activo)}
                className={`px-2 py-0.5 rounded text-[10px] font-extrabold border transition-all cursor-pointer ${
                  user.activo
                    ? 'bg-rose-100 text-rose-800 hover:bg-rose-200 dark:bg-rose-950/60 dark:text-rose-300 border-rose-300'
                    : 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-300'
                }`}
              >
                {user.activo ? 'Desactivar' : 'Activar'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </>
  )
}

