// frontend/app/(admin)/usuarios/page.tsx
'use client'

import React, { useState, useEffect } from 'react'
import { ShieldCheck, AlertTriangle, CheckCircle2, X, RotateCcw, UserPlus, FileSpreadsheet, Search } from 'lucide-react'
import { PersonaItem, UsuarioItem } from '@/components/usuarios/types'
import { UsuariosTable } from '@/components/usuarios/UsuariosTable'
import { CreateUsuarioModal } from '@/components/usuarios/CreateUsuarioModal'
import { apiFetch } from '@/lib/api'

export type { PersonaItem, UsuarioItem }

export default function UsuariosPage() {
  const [usuarios, setUsuarios] = useState<UsuarioItem[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterRole, setFilterRole] = useState('TODOS')
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)

  const fetchUsuarios = async () => {
    setLoading(true)
    setErrorMessage('')
    try {
      const res = await apiFetch('/api/v1/usuarios')
      if (res.ok) {
        const data = await res.json()
        setUsuarios(data)
      } else {
        const err = await res.json().catch(() => ({}))
        setErrorMessage(err.message || 'No se pudo obtener la lista de usuarios')
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Error de conexión al cargar usuarios')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUsuarios()
  }, [])

  const handleToggleEstado = async (idUsuario: number, estadoActual: boolean) => {
    const nuevoEstado = !estadoActual
    try {
      const res = await apiFetch(`/api/v1/usuarios/${idUsuario}/estado`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ activo: nuevoEstado })
      })

      if (res.ok) {
        setSuccessMessage(
          `Estado de usuario actualizado a ${nuevoEstado ? 'Habilitado (Activo)' : 'Inhabilitado (Inactivo)'}`
        )
        fetchUsuarios()
      } else {
        const err = await res.json().catch(() => ({}))
        setErrorMessage(err.message || 'Error al actualizar el estado del usuario')
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Error de conexión al cambiar el estado')
    }
  }

  const handleChangeRol = async (idUsuario: number, nuevoRol: string) => {
    try {
      const res = await apiFetch(`/api/v1/usuarios/${idUsuario}/rol`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rol: nuevoRol })
      })

      if (res.ok) {
        setSuccessMessage(`Rol de usuario actualizado a ${nuevoRol}`)
        fetchUsuarios()
      } else {
        const err = await res.json().catch(() => ({}))
        setErrorMessage(err.message || 'Error al cambiar el rol')
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Error de conexión al cambiar el rol')
    }
  }

  const filteredUsuarios = usuarios.filter((u) => {
    const matchSearch =
      u.nombreUsuario.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.correo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (u.persona &&
        `${u.persona.nombres} ${u.persona.apellidos} ${u.persona.ciNit}`
          .toLowerCase()
          .includes(searchTerm.toLowerCase()))
    const matchRole =
      filterRole === 'TODOS' || u.rol.nombre.toUpperCase() === filterRole.toUpperCase()
    return matchSearch && matchRole
  })

  const totalUsuarios = usuarios.length
  const activos = usuarios.filter((u) => u.activo).length
  const inactivos = usuarios.filter((u) => !u.activo).length
  const admins = usuarios.filter((u) => u.rol.nombre.toUpperCase() === 'ADMINISTRADOR').length

  const handleExportPrune = async () => {
    try {
      const res = await apiFetch('/api/v1/auditoria/export-prune', {
        method: 'POST',
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        alert(err.message || 'Error al exportar auditoría')
        return
      }
      const blob = await res.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'auditoria_export.xlsx'
      a.click()
      window.URL.revokeObjectURL(url)
    } catch {
      alert('Error de conexión al exportar auditoría')
    }
  }

  return (
    <div className="p-3 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-3.5 sm:space-y-6">
      {/* HEADER DE LA PÁGINA */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2.5 sm:gap-4 pb-2.5 sm:pb-4 border-b border-[#cec8bc] dark:border-slate-800">
        <div>
          <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-700 dark:text-indigo-400 text-[9px] sm:text-xs font-semibold mb-1">
            <ShieldCheck className="w-3 h-3 text-indigo-600 dark:text-indigo-400 shrink-0" />
            <span>Registro Unificado: Personas & Usuarios</span>
          </div>
          <h1 className="text-lg sm:text-2xl lg:text-3xl font-extrabold tracking-tight text-[#262422] dark:text-white">
            Gestión de Usuarios y Personas
          </h1>
          <p className="text-[11px] sm:text-sm text-[#7d776f] dark:text-slate-400 mt-0.5 sm:mt-1 leading-snug">
            Solo el Administrador puede registrar datos personales (CI/NIT, Nombres, Teléfono) y crear la cuenta asociada.
          </p>
        </div>

        {/* BOTONES DE ACCIÓN */}
        <div className="grid grid-cols-2 gap-1.5 sm:flex sm:items-center sm:gap-2 w-full md:w-auto">
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 sm:py-2 bg-indigo-700 hover:bg-indigo-600 active:bg-indigo-800 text-white font-bold text-xs sm:text-sm rounded-lg sm:rounded-xl shadow-xs transition-all cursor-pointer min-h-[34px] sm:min-h-[38px]"
          >
            <UserPlus className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span className="hidden sm:inline">Registrar Usuario y Persona</span>
            <span className="sm:hidden">Registrar</span>
          </button>
          <button
            onClick={handleExportPrune}
            className="inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 sm:py-2 bg-emerald-700 hover:bg-emerald-600 active:bg-emerald-800 text-white font-bold text-xs sm:text-sm rounded-lg sm:rounded-xl shadow-xs transition-all cursor-pointer min-h-[34px] sm:min-h-[38px]"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span className="hidden sm:inline">Exportar Auditoría</span>
            <span className="sm:hidden">Auditoría</span>
          </button>
        </div>
      </div>

      {/* ESTADO DE ERROR CUANDO NO HAY DATOS */}
      {errorMessage && usuarios.length === 0 && !loading ? (
        <div className="p-6 sm:p-10 text-center rounded-2xl bg-rose-500/5 dark:bg-rose-950/20 border border-rose-500/20 max-w-xl mx-auto space-y-3 shadow-sm">
          <div className="w-10 h-10 rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto">
            <AlertTriangle className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-bold text-[#262422] dark:text-white">
              Error al cargar los usuarios
            </h3>
            <p className="text-xs sm:text-sm text-[#7d776f] dark:text-slate-400 mt-1">
              {errorMessage}
            </p>
          </div>
          <button
            onClick={fetchUsuarios}
            className="inline-flex items-center gap-2 px-3 py-1.5 bg-rose-700 hover:bg-rose-600 text-white rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer shadow-md"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reintentar</span>
          </button>
        </div>
      ) : (
        <>
          {/* ALERTAS EN CASO DE ERROR/EXITO SECUNDARIO */}
          {errorMessage && (
            <div className="p-2.5 sm:p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-400 text-xs sm:text-sm flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                <span className="font-bold">Error:</span>
                <span>{errorMessage}</span>
              </div>
              <button
                onClick={() => setErrorMessage('')}
                className="text-rose-400 hover:text-rose-600 cursor-pointer p-1 rounded-lg hover:bg-rose-500/10 transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {successMessage && (
            <div className="p-2.5 sm:p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 text-xs sm:text-sm flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                <span className="font-bold">Éxito:</span>
                <span>{successMessage}</span>
              </div>
              <button
                onClick={() => setSuccessMessage('')}
                className="text-emerald-400 hover:text-emerald-600 cursor-pointer p-1 rounded-lg hover:bg-emerald-500/10 transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* METRIC CARDS ULTRA COMPACTAS */}
          <div className="grid grid-cols-4 gap-1.5 sm:gap-3">
            <div className="p-1.5 sm:p-3 rounded-lg sm:rounded-xl bg-[#ede9e1]/80 dark:bg-slate-900/80 border border-[#cec8bc] dark:border-slate-800 shadow-xs flex flex-col justify-between">
              <p className="text-[9px] sm:text-xs font-bold text-[#7d776f] dark:text-slate-400 uppercase tracking-wider truncate">
                Cuentas
              </p>
              <p className="text-base sm:text-2xl font-black text-[#262422] dark:text-white mt-0.5 leading-tight">{totalUsuarios}</p>
            </div>
            <div className="p-1.5 sm:p-3 rounded-lg sm:rounded-xl bg-[#ede9e1]/80 dark:bg-slate-900/80 border border-[#cec8bc] dark:border-slate-800 shadow-xs flex flex-col justify-between">
              <p className="text-[9px] sm:text-xs font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider truncate">
                Activos
              </p>
              <p className="text-base sm:text-2xl font-black text-emerald-800 dark:text-emerald-400 mt-0.5 leading-tight">
                {activos}
              </p>
            </div>
            <div className="p-1.5 sm:p-3 rounded-lg sm:rounded-xl bg-[#ede9e1]/80 dark:bg-slate-900/80 border border-[#cec8bc] dark:border-slate-800 shadow-xs flex flex-col justify-between">
              <p className="text-[9px] sm:text-xs font-bold text-rose-700 dark:text-rose-400 uppercase tracking-wider truncate">
                Inactivos
              </p>
              <p className="text-base sm:text-2xl font-black text-rose-800 dark:text-rose-400 mt-0.5 leading-tight">{inactivos}</p>
            </div>
            <div className="p-1.5 sm:p-3 rounded-lg sm:rounded-xl bg-[#ede9e1]/80 dark:bg-slate-900/80 border border-[#cec8bc] dark:border-slate-800 shadow-xs flex flex-col justify-between">
              <p className="text-[9px] sm:text-xs font-bold text-indigo-700 dark:text-indigo-400 uppercase tracking-wider truncate">
                Admins
              </p>
              <p className="text-base sm:text-2xl font-black text-indigo-800 dark:text-indigo-400 mt-0.5 leading-tight">{admins}</p>
            </div>
          </div>

          {/* FILTROS Y BARRA DE BÚSQUEDA */}
          <div className="flex items-center gap-1.5 sm:gap-3 bg-[#ede9e1]/80 dark:bg-slate-900/80 p-1.5 sm:p-3 rounded-xl border border-[#cec8bc] dark:border-slate-800 shadow-xs">
            <div className="relative flex-1">
              <Search className="w-3 h-3 sm:w-3.5 sm:h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#7d776f]" />
              <input
                type="text"
                placeholder="Buscar por nombre, CI, usuario o correo..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-7 sm:pl-8 pr-2.5 py-1 sm:py-2 text-xs sm:text-sm rounded-lg sm:rounded-xl bg-[#dfd9ce] dark:bg-slate-950 border border-[#cec8bc] dark:border-slate-700 text-[#1c1917] dark:text-white placeholder-[#857f76] focus:outline-none focus:ring-1 focus:ring-indigo-500 font-medium"
              />
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <span className="text-[10px] text-[#7d776f] dark:text-slate-400 font-bold hidden sm:inline">Rol:</span>
              <select
                value={filterRole}
                onChange={(e) => setFilterRole(e.target.value)}
                className="py-1 px-1.5 sm:py-2 sm:px-2.5 text-xs font-bold rounded-lg sm:rounded-xl bg-[#dfd9ce] dark:bg-slate-950 border border-[#cec8bc] dark:border-slate-700 text-[#262422] dark:text-white focus:outline-none cursor-pointer"
              >
                <option value="TODOS">Todos</option>
                <option value="ADMINISTRADOR">Admin</option>
                <option value="DIRECTORIO">Directorio</option>
                <option value="CONSULTA">Consulta</option>
                <option value="COPROPIETARIO">Copropietario</option>
              </select>
            </div>
          </div>

          {/* TABLA Y TARJETAS DE USUARIOS Y PERSONAS */}
          <div className="bg-[#ede9e1] dark:bg-slate-900 border border-[#cec8bc] dark:border-slate-800 rounded-xl sm:rounded-2xl shadow-xs overflow-hidden">
            <UsuariosTable
              usuarios={filteredUsuarios}
              loading={loading}
              onChangeRol={handleChangeRol}
              onToggleEstado={handleToggleEstado}
            />
          </div>
        </>
      )}

      {/* MODAL REGISTRAR USUARIO Y PERSONA */}
      <CreateUsuarioModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSuccess={(msg) => setSuccessMessage(msg)}
        onError={(msg) => setErrorMessage(msg)}
        onRefresh={fetchUsuarios}
      />
    </div>
  )
}
