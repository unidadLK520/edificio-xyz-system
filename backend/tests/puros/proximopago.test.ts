// backend/tests/puros/proximopago.test.ts
// Tests unitarios puros para calcularProximoPago

import { describe, it, expect } from 'vitest';
import { calcularProximoPago } from '../../src/modules/expensas/proximopago.puro';

const regla10Porciento = {
  tipoCalculo: 'PORCENTAJE',
  tasaInteres: 10,
};

describe('Función pura: calcularProximoPago', () => {
  it('pago total sin plan: una sola cuota por todo el capital pendiente y su mora', () => {
    const res = calcularProximoPago({
      expensa: {
        monto: 320,
        fechaVencimiento: '2026-11-10',
        tasaInteresMora: 10,
        pagos: [],
        aplicacionesAnticipos: [],
        planCobro: null,
      },
      reglaMora: regla10Porciento,
      fechaReferencia: '2026-11-15',
    });

    expect(res).toEqual({
      numeroCuota: 1,
      capital: 320,
      mora: 32,
      total: 352,
    });
  });

  it('pago total con modalidad TOTAL: una sola cuota por el capital pendiente', () => {
    const res = calcularProximoPago({
      expensa: {
        monto: 500,
        fechaVencimiento: '2026-11-10',
        tasaInteresMora: 0,
        pagos: [{ montoPagado: 200, anulado: false }],
        aplicacionesAnticipos: [],
        planCobro: { modalidad: 'TOTAL', numCuotas: null, capitalPlan: null },
      },
      reglaMora: null,
      fechaReferencia: '2026-11-05',
    });

    expect(res).toEqual({
      numeroCuota: 1,
      capital: 300,
      mora: 0,
      total: 300,
    });
  });

  it('ejemplo en 4 cuotas (capital 320, mora 32): primera cuota capital 80, mora 8, total 88', () => {
    const res = calcularProximoPago({
      expensa: {
        monto: 320,
        fechaVencimiento: '2026-11-10',
        tasaInteresMora: 10,
        pagos: [],
        aplicacionesAnticipos: [],
        planCobro: { modalidad: 'CUOTAS', numCuotas: 4, capitalPlan: 320 },
      },
      reglaMora: regla10Porciento,
      fechaReferencia: '2026-11-15',
    });

    expect(res).toEqual({
      numeroCuota: 1,
      capital: 80,
      mora: 8,
      total: 88,
    });
  });

  it('las 4 cuotas del ejemplo avanzando cuota a cuota conforme se cubren', () => {
    const base = {
      monto: 320,
      fechaVencimiento: '2026-11-10',
      tasaInteresMora: 10,
      aplicacionesAnticipos: [],
      planCobro: { modalidad: 'CUOTAS', numCuotas: 4, capitalPlan: 320 },
    };

    const c2 = calcularProximoPago({
      expensa: { ...base, pagos: [{ montoPagado: 80, anulado: false }] },
      reglaMora: regla10Porciento,
      fechaReferencia: '2026-11-15',
    });
    expect(c2).toEqual({ numeroCuota: 2, capital: 80, mora: 8, total: 88 });

    const c3 = calcularProximoPago({
      expensa: {
        ...base,
        pagos: [
          { montoPagado: 80, anulado: false },
          { montoPagado: 80, anulado: false },
        ],
      },
      reglaMora: regla10Porciento,
      fechaReferencia: '2026-11-15',
    });
    expect(c3).toEqual({ numeroCuota: 3, capital: 80, mora: 8, total: 88 });

    const c4 = calcularProximoPago({
      expensa: {
        ...base,
        pagos: [
          { montoPagado: 80, anulado: false },
          { montoPagado: 80, anulado: false },
          { montoPagado: 80, anulado: false },
        ],
      },
      reglaMora: regla10Porciento,
      fechaReferencia: '2026-11-15',
    });
    expect(c4).toEqual({ numeroCuota: 4, capital: 80, mora: 8, total: 88 });
  });

  it('con un pago parcial previo (ignorando pagos anulados)', () => {
    const res = calcularProximoPago({
      expensa: {
        monto: 320,
        fechaVencimiento: '2026-11-10',
        tasaInteresMora: 10,
        pagos: [
          { montoPagado: 50, anulado: false },
          { montoPagado: 80, anulado: true },
        ],
        aplicacionesAnticipos: [],
        planCobro: { modalidad: 'CUOTAS', numCuotas: 4, capitalPlan: 320 },
      },
      reglaMora: regla10Porciento,
      fechaReferencia: '2026-11-15',
    });

    // Capital pendiente: 320 - 50 = 270; mora 10% = 27.
    // Faltan 30 de la cuota 1; mora proporcional: (27 * 30) / 270 = 3.
    expect(res).toEqual({
      numeroCuota: 1,
      capital: 30,
      mora: 3,
      total: 33,
    });
  });

  it('con anticipo aplicado (cubre la primera cuota e ignora anticipos anulados)', () => {
    const res = calcularProximoPago({
      expensa: {
        monto: 320,
        fechaVencimiento: '2026-11-10',
        tasaInteresMora: 10,
        pagos: [],
        aplicacionesAnticipos: [
          { monto: 80, pago: { anulado: false } },
          { monto: 80, pago: { anulado: true } },
        ],
        planCobro: { modalidad: 'CUOTAS', numCuotas: 4, capitalPlan: 320 },
      },
      reglaMora: regla10Porciento,
      fechaReferencia: '2026-11-15',
    });

    expect(res).toEqual({
      numeroCuota: 2,
      capital: 80,
      mora: 8,
      total: 88,
    });
  });

  it('todo pagado devuelve null', () => {
    const res = calcularProximoPago({
      expensa: {
        monto: 320,
        fechaVencimiento: '2026-11-10',
        tasaInteresMora: 10,
        pagos: [{ montoPagado: 320, anulado: false }],
        aplicacionesAnticipos: [],
        planCobro: { modalidad: 'CUOTAS', numCuotas: 4, capitalPlan: 320 },
      },
      reglaMora: regla10Porciento,
      fechaReferencia: '2026-11-15',
    });

    expect(res).toBeNull();
  });

  it('capital negativo devuelve null', () => {
    const res = calcularProximoPago({
      expensa: {
        monto: -50,
        fechaVencimiento: '2026-11-10',
        tasaInteresMora: 10,
        pagos: [],
        aplicacionesAnticipos: [],
        planCobro: { modalidad: 'TOTAL' },
      },
      reglaMora: regla10Porciento,
      fechaReferencia: '2026-11-15',
    });

    expect(res).toBeNull();
  });
});
