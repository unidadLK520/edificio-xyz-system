// backend/src/modules/mantenimientos/mantenimiento.puro.ts

export type EstadoMantenimiento = 'PROGRAMADO' | 'EN_PROCESO' | 'COMPLETADO' | 'CANCELADO';

export type ResultadoValidacionEstado =
  | { ok: true }
  | { ok: false; mensaje: string };

const TRANSICIONES_VALIDAS: Record<EstadoMantenimiento, readonly EstadoMantenimiento[]> = {
  PROGRAMADO: ['PROGRAMADO', 'EN_PROCESO', 'COMPLETADO', 'CANCELADO'],
  EN_PROCESO: ['EN_PROCESO', 'COMPLETADO', 'CANCELADO'],
  COMPLETADO: [],
  CANCELADO: [],
};

export function validarCambioEstado(
  estadoActual: string,
  estadoNuevo: string
): ResultadoValidacionEstado {
  if (estadoActual === 'COMPLETADO' || estadoActual === 'CANCELADO') {
    return {
      ok: false,
      mensaje: `No se puede modificar el estado de un mantenimiento ${estadoActual}`,
    };
  }

  if (estadoActual !== 'PROGRAMADO' && estadoActual !== 'EN_PROCESO') {
    return {
      ok: false,
      mensaje: `Estado actual desconocido: ${estadoActual}`,
    };
  }

  const permitidos = TRANSICIONES_VALIDAS[estadoActual];
  if (!permitidos.includes(estadoNuevo as EstadoMantenimiento)) {
    return {
      ok: false,
      mensaje: `Transición de estado inválida: de ${estadoActual} a ${estadoNuevo}`,
    };
  }

  return { ok: true };
}

export function puedeEditar(estado: string): boolean {
  return estado === 'PROGRAMADO' || estado === 'EN_PROCESO';
}

export function puedeEliminar(estado: string): boolean {
  return estado === 'PROGRAMADO';
}
