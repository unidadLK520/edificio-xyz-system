import { describe, it, expect } from 'vitest';
import { calcularCuotasPlan } from '../../src/modules/expensas/plan-cobro.puro';

const round2 = (n: number): number => Math.round(n * 100) / 100;

describe('calcularCuotasPlan (división exacta en centavos)', () => {
  it.each([
    { capital: 100, numCuotas: 2, montoCuota: 50, montoUltimaCuota: 50 },
    { capital: 100, numCuotas: 4, montoCuota: 25, montoUltimaCuota: 25 },
    { capital: 100, numCuotas: 3, montoCuota: 33.33, montoUltimaCuota: 33.34 },
    { capital: 200, numCuotas: 4, montoCuota: 50, montoUltimaCuota: 50 },
    { capital: 10, numCuotas: 3, montoCuota: 3.33, montoUltimaCuota: 3.34 },
  ])(
    'divide $capital en $numCuotas cuotas -> $montoCuota y última $montoUltimaCuota',
    ({ capital, numCuotas, montoCuota, montoUltimaCuota }) => {
      const res = calcularCuotasPlan(capital, numCuotas);

      expect(res).toEqual({
        numCuotas,
        montoCuota,
        montoUltimaCuota,
      });
      expect(round2(res.montoCuota * (res.numCuotas - 1) + res.montoUltimaCuota)).toBe(
        round2(capital)
      );
    }
  );

  it('lanza error si numCuotas es 1, 25 o 2.5', () => {
    const msg = 'La cantidad de cuotas debe ser un entero entre 2 y 24';
    expect(() => calcularCuotasPlan(100, 1)).toThrow(msg);
    expect(() => calcularCuotasPlan(100, 25)).toThrow(msg);
    expect(() => calcularCuotasPlan(100, 2.5)).toThrow(msg);
  });

  it('lanza error si capitalPlan es 0, negativo o NaN', () => {
    const msg = 'El capital a dividir debe ser mayor a cero';
    expect(() => calcularCuotasPlan(0, 2)).toThrow(msg);
    expect(() => calcularCuotasPlan(-50, 2)).toThrow(msg);
    expect(() => calcularCuotasPlan(NaN, 2)).toThrow(msg);
  });
});
