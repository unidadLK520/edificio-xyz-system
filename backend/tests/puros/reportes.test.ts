import { describe, it, expect } from 'vitest';
import {
  agregarMovimientos,
  agruparMesesConMovimientos,
  rangoFechasLaPaz,
  rangoMesLaPaz,
} from '../../src/modules/reportes/reportes.puro';

describe('reportes.puro — agregación y límites de período', () => {
  it('calcula totales por categoría y resultado neto correctamente', () => {
    const res = agregarMovimientos([
      { tipo: 'Ingreso', idCategoria: 1, categoriaNombre: 'Expensas', monto: 500.5, fechaYMD: '2026-03-05' },
      { tipo: 'Ingreso', idCategoria: 1, categoriaNombre: 'Expensas', monto: 200.25, fechaYMD: '2026-03-10' },
      { tipo: 'Ingreso', idCategoria: 2, categoriaNombre: 'Multas', monto: 100, fechaYMD: '2026-03-11' },
      { tipo: 'Egreso', idCategoria: 3, categoriaNombre: 'Limpieza', monto: 300.75, fechaYMD: '2026-03-12' },
    ]);

    expect(res.sinInformacion).toBe(false);
    expect(res.cantidadMovimientos).toBe(4);
    expect(res.ingresos.total).toBe(800.75);
    expect(res.ingresos.porCategoria).toEqual([
      { idCategoria: 1, nombre: 'Expensas', total: 700.75 },
      { idCategoria: 2, nombre: 'Multas', total: 100 },
    ]);
    expect(res.egresos.total).toBe(300.75);
    expect(res.egresos.porCategoria).toEqual([
      { idCategoria: 3, nombre: 'Limpieza', total: 300.75 },
    ]);
    expect(res.resultado).toBe(500);
  });

  it('retorna sinInformacion=true y totales en 0 cuando no hay movimientos', () => {
    const res = agregarMovimientos([]);
    expect(res).toEqual({
      ingresos: { total: 0, porCategoria: [] },
      egresos: { total: 0, porCategoria: [] },
      resultado: 0,
      cantidadMovimientos: 0,
      sinInformacion: true,
    });
  });

  it('agrupa solo meses con movimientos en orden ascendente', () => {
    const meses = agruparMesesConMovimientos([
      { tipo: 'Ingreso', idCategoria: 1, categoriaNombre: 'Expensas', monto: 400, fechaYMD: '2026-08-01' },
      { tipo: 'Egreso', idCategoria: 2, categoriaNombre: 'Luz', monto: 150, fechaYMD: '2026-08-15' },
      { tipo: 'Ingreso', idCategoria: 1, categoriaNombre: 'Expensas', monto: 300, fechaYMD: '2026-02-10' },
    ]);

    expect(meses).toEqual([
      { mes: 2, ingresos: 300, egresos: 0, resultado: 300 },
      { mes: 8, ingresos: 400, egresos: 150, resultado: 250 },
    ]);
  });

  it('calcula límites exactos de mes en La Paz inclusive', () => {
    const r = rangoMesLaPaz(2026, 2);
    expect(r.desdeYMD).toBe('2026-02-01');
    expect(r.hastaYMD).toBe('2026-02-28');
    expect(r.inicio.toISOString()).toBe('2026-02-01T04:00:00.000Z');
    expect(r.fin.toISOString()).toBe('2026-03-01T03:59:59.999Z');
  });

  it('calcula límites anuales completos en La Paz cuando se omite mes', () => {
    const r = rangoMesLaPaz(2026);
    expect(r.desdeYMD).toBe('2026-01-01');
    expect(r.hastaYMD).toBe('2026-12-31');
    expect(r.inicio.toISOString()).toBe('2026-01-01T04:00:00.000Z');
    expect(r.fin.toISOString()).toBe('2027-01-01T03:59:59.999Z');
  });

  it('rechaza rango invertido o fecha inválida con statusCode 400', () => {
    expect(() => rangoFechasLaPaz('2026-05-10', '2026-05-01')).toThrow(/posterior/);
    try {
      rangoFechasLaPaz('2026-05-10', '2026-05-01');
    } catch (e: any) {
      expect(e.statusCode).toBe(400);
    }
    expect(() => rangoFechasLaPaz('2026-02-30', '2026-03-01')).toThrow(/inválido/);
  });
});
