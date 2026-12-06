import { describe, it, expect } from 'vitest';
import {
  validarCambioEstado,
  puedeEditar,
  puedeEliminar,
} from '../../src/modules/mantenimientos/mantenimiento.puro';

describe('mantenimiento.puro', () => {
  describe('validarCambioEstado', () => {
    it.each([
      { actual: 'PROGRAMADO', nuevo: 'PROGRAMADO' },
      { actual: 'PROGRAMADO', nuevo: 'EN_PROCESO' },
      { actual: 'PROGRAMADO', nuevo: 'COMPLETADO' },
      { actual: 'PROGRAMADO', nuevo: 'CANCELADO' },
      { actual: 'EN_PROCESO', nuevo: 'EN_PROCESO' },
      { actual: 'EN_PROCESO', nuevo: 'COMPLETADO' },
      { actual: 'EN_PROCESO', nuevo: 'CANCELADO' },
    ])('permite transición válida de $actual a $nuevo', ({ actual, nuevo }) => {
      const res = validarCambioEstado(actual, nuevo);
      expect(res).toEqual({ ok: true });
    });

    it('rechaza transición de EN_PROCESO a PROGRAMADO', () => {
      const res = validarCambioEstado('EN_PROCESO', 'PROGRAMADO');
      expect(res.ok).toBe(false);
      if (!res.ok) {
        expect(res.mensaje).toBeTruthy();
      }
    });

    it.each([
      { actual: 'COMPLETADO', nuevo: 'PROGRAMADO' },
      { actual: 'COMPLETADO', nuevo: 'EN_PROCESO' },
      { actual: 'COMPLETADO', nuevo: 'COMPLETADO' },
      { actual: 'COMPLETADO', nuevo: 'CANCELADO' },
      { actual: 'CANCELADO', nuevo: 'PROGRAMADO' },
      { actual: 'CANCELADO', nuevo: 'EN_PROCESO' },
      { actual: 'CANCELADO', nuevo: 'COMPLETADO' },
      { actual: 'CANCELADO', nuevo: 'CANCELADO' },
    ])('bloquea cualquier cambio desde estado final $actual a $nuevo', ({ actual, nuevo }) => {
      const res = validarCambioEstado(actual, nuevo);
      expect(res.ok).toBe(false);
      if (!res.ok) {
        expect(res.mensaje).toContain(actual);
      }
    });

    it('rechaza estados inválidos o desconocidos', () => {
      expect(validarCambioEstado('PROGRAMADO', 'OTRO').ok).toBe(false);
      expect(validarCambioEstado('DESCONOCIDO', 'PROGRAMADO').ok).toBe(false);
    });
  });

  describe('puedeEditar', () => {
    it('devuelve true solo para PROGRAMADO y EN_PROCESO', () => {
      expect(puedeEditar('PROGRAMADO')).toBe(true);
      expect(puedeEditar('EN_PROCESO')).toBe(true);
      expect(puedeEditar('COMPLETADO')).toBe(false);
      expect(puedeEditar('CANCELADO')).toBe(false);
      expect(puedeEditar('OTRO')).toBe(false);
    });
  });

  describe('puedeEliminar', () => {
    it('devuelve true solo para PROGRAMADO', () => {
      expect(puedeEliminar('PROGRAMADO')).toBe(true);
      expect(puedeEliminar('EN_PROCESO')).toBe(false);
      expect(puedeEliminar('COMPLETADO')).toBe(false);
      expect(puedeEliminar('CANCELADO')).toBe(false);
      expect(puedeEliminar('OTRO')).toBe(false);
    });
  });
});
