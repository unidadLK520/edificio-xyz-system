import { describe, it, expect } from 'vitest';
import { repartirAnticiposEnCargos } from '../../src/modules/expensas/anticipos.puro';

describe('repartirAnticiposEnCargos (vigencia y FIFO)', () => {
  it('excluye períodos anteriores a vigenteDesde y aplica desde el mes vigente', () => {
    const res = repartirAnticiposEnCargos(
      [{ saldo: 500, vigenteDesde: '2026-06-01' }],
      [
        { periodo: '2026-04-01', capital: 300 },
        { periodo: '2026-05-01', capital: 300 },
        { periodo: '2026-06-01', capital: 300 },
      ]
    );

    expect(res.cargos.map((c) => c.anticipo)).toEqual([0, 0, 300]);
    expect(res.restantes).toEqual([200]);
  });

  it('consume parcialmente entre meses (1000 con cuotas de 300)', () => {
    const res = repartirAnticiposEnCargos(
      [{ saldo: 1000, vigenteDesde: '2026-01-01' }],
      [
        { periodo: '2026-01-01', capital: 300 },
        { periodo: '2026-02-01', capital: 300 },
        { periodo: '2026-03-01', capital: 300 },
        { periodo: '2026-04-01', capital: 300 },
      ]
    );

    expect(res.cargos.map((c) => c.anticipo)).toEqual([300, 300, 300, 100]);
    expect(res.restantes).toEqual([0]);
  });

  it('consume varios anticipos en orden FIFO respetando su vigencia', () => {
    const res = repartirAnticiposEnCargos(
      [
        { saldo: 200, vigenteDesde: '2026-02-01' },
        { saldo: 400, vigenteDesde: '2026-01-01' },
      ],
      [
        { periodo: '2026-01-01', capital: 250 },
        { periodo: '2026-02-01', capital: 300 },
      ]
    );

    expect(res.cargos.map((c) => c.anticipo)).toEqual([250, 300]);
    expect(res.restantes).toEqual([0, 50]);
  });

  it('aplica anticipo sin vigencia (vigenteDesde null) desde el primer cargo', () => {
    const res = repartirAnticiposEnCargos(
      [{ saldo: 350, vigenteDesde: null }],
      [
        { periodo: '2025-11-01', capital: 200 },
        { periodo: '2025-12-01', capital: 200 },
      ]
    );

    expect(res.cargos.map((c) => c.anticipo)).toEqual([200, 150]);
    expect(res.restantes).toEqual([0]);
  });

  it('no consume anticipo si ningún cargo está dentro de su vigencia', () => {
    const res = repartirAnticiposEnCargos(
      [{ saldo: 600, vigenteDesde: '2026-12-01' }],
      [
        { periodo: '2026-10-01', capital: 300 },
        { periodo: '2026-11-01', capital: 300 },
      ]
    );

    expect(res.cargos.map((c) => c.anticipo)).toEqual([0, 0]);
    expect(res.restantes).toEqual([600]);
  });
});
