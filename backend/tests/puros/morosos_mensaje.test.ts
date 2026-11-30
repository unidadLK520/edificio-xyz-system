import { describe, it, expect } from 'vitest';
import { construirMensajeMoraWhatsapp } from '../../src/modules/reportes/morosos.puro';

describe('morosos.puro — construirMensajeMoraWhatsapp', () => {
  it('suma de los montos listados es igual al total con 2 decimales', () => {
    const res = construirMensajeMoraWhatsapp({
      nombrePropietario: 'Ana Pérez',
      numeroDepartamento: '302',
      detalleExpensas: [
        { periodo: '2026-01-01T00:00:00.000Z', saldoPendiente: 150.35 },
        { periodo: '2026-02-01T00:00:00.000Z', saldoPendiente: 249.65 },
      ],
    });

    const montos = [...res.texto.matchAll(/^[A-ZÁÉÍÓÚÑ][a-z]+ \d{4}: Bs\. (\d+\.\d{2})$/gm)].map((m) =>
      Number(m[1])
    );
    const sumaLista = Math.round(montos.reduce((a, b) => a + b, 0) * 100) / 100;

    expect(res.total).toBe(400);
    expect(sumaLista).toBe(res.total);
    expect(res.texto).toContain('Ana Pérez');
    expect(res.texto).toContain('Dpto 302');
    expect(res.texto).toContain('Total adeudado: Bs. 400.00');
  });

  it('ordena los períodos de forma ascendente aunque lleguen desordenados', () => {
    const res = construirMensajeMoraWhatsapp({
      nombrePropietario: 'Luis Gómez',
      numeroDepartamento: '101',
      detalleExpensas: [
        { periodo: '2026-05-01T00:00:00.000Z', saldoPendiente: 100 },
        { periodo: '2026-02-01T00:00:00.000Z', saldoPendiente: 200 },
        { periodo: '2026-03-01T00:00:00.000Z', saldoPendiente: 150 },
      ],
    });

    expect(res.periodos).toEqual(['2026-02', '2026-03', '2026-05']);
    const idxFeb = res.texto.indexOf('Febrero 2026: Bs. 200.00');
    const idxMar = res.texto.indexOf('Marzo 2026: Bs. 150.00');
    const idxMay = res.texto.indexOf('Mayo 2026: Bs. 100.00');
    expect(idxFeb).toBeGreaterThan(-1);
    expect(idxFeb).toBeLessThan(idxMar);
    expect(idxMar).toBeLessThan(idxMay);
  });

  it('toma el mes en español de los primeros 7 caracteres ISO sin desfase horario', () => {
    const res = construirMensajeMoraWhatsapp({
      nombrePropietario: 'Carla Rojas',
      numeroDepartamento: '204',
      detalleExpensas: [
        { periodo: new Date('2026-01-01T00:00:00.000Z'), saldoPendiente: 300 },
        { periodo: '2026-12-01T00:00:00.000Z', saldoPendiente: 300 },
      ],
    });

    expect(res.texto).toContain('Enero 2026: Bs. 300.00');
    expect(res.texto).toContain('Diciembre 2026: Bs. 300.00');
  });

  it('muestra máximo 12 líneas de períodos y agrega "y N períodos más"', () => {
    const detalleExpensas = Array.from({ length: 15 }, (_, i) => {
      const anio = 2025 + Math.floor(i / 12);
      const mes = String((i % 12) + 1).padStart(2, '0');
      return { periodo: `${anio}-${mes}-01T00:00:00.000Z`, saldoPendiente: 100 };
    });

    const res = construirMensajeMoraWhatsapp({
      nombrePropietario: 'Mario Silva',
      numeroDepartamento: '501',
      detalleExpensas,
    });

    const lineasPeriodo = res.texto.match(/^[A-ZÁÉÍÓÚÑ][a-z]+ \d{4}: Bs\. \d+\.\d{2}$/gm) || [];
    expect(lineasPeriodo).toHaveLength(12);
    expect(res.texto).toContain('y 3 períodos más');
    expect(res.total).toBe(1500);
  });

  it('no contiene la cadena "banc" e indica pago con Código QR o administración', () => {
    const res = construirMensajeMoraWhatsapp({
      nombrePropietario: 'Elena Torres',
      numeroDepartamento: '405',
      detalleExpensas: [{ periodo: '2026-04-01T00:00:00.000Z', saldoPendiente: 250 }],
    });

    expect(res.texto.toLowerCase()).not.toContain('banc');
    expect(res.texto).toContain('Código QR de cobro');
    expect(res.texto).toContain('administración');
  });
});
