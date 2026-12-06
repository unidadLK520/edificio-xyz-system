import { describe, it, expect } from 'vitest';
import { combinarAgenda } from '../../src/modules/agenda/agenda.puro';

describe('combinarAgenda', () => {
  it('ordena por fecha, luego hora (sin hora al final del día) y luego título', () => {
    const eventos = [
      {
        idEvento: 1,
        titulo: 'Asamblea tarde',
        fecha: new Date('2026-12-10T00:00:00Z'),
        hora: '19:00',
        categoria: 'ASAMBLEA',
      },
      {
        idEvento: 2,
        titulo: 'Reunión sin hora B',
        fecha: new Date('2026-12-10T00:00:00Z'),
        hora: null,
        categoria: 'REUNION',
      },
      {
        idEvento: 3,
        titulo: 'Reunión sin hora A',
        fecha: new Date('2026-12-10T00:00:00Z'),
        hora: null,
        categoria: 'REUNION',
      },
      {
        idEvento: 4,
        titulo: 'Evento anterior',
        fecha: new Date('2026-12-05T00:00:00Z'),
        hora: '08:30',
        categoria: 'ASAMBLEA',
      },
    ];

    const mantenimientos = [
      {
        idMantenimiento: 10,
        titulo: 'Limpieza cisterna',
        fechaProgramada: new Date('2026-12-10T00:00:00Z'),
        hora: '09:00',
        estado: 'PROGRAMADO',
      },
    ];

    const res = combinarAgenda(eventos, mantenimientos);
    expect(res.map((r) => r.id)).toEqual([
      'evento-4',
      'mant-10',
      'evento-1',
      'evento-3',
      'evento-2',
    ]);
  });

  it('mapea REUNION y ASAMBLEA a categoria ASAMBLEA, agrega prefijos y omite estado en eventos', () => {
    const res = combinarAgenda(
      [
        {
          idEvento: 7,
          titulo: 'Junta de directorio',
          fecha: new Date('2026-12-15T00:00:00Z'),
          categoria: 'REUNION',
        },
      ],
      [
        {
          idMantenimiento: 3,
          titulo: 'Revisión ascensor',
          fechaProgramada: new Date('2026-12-15T00:00:00Z'),
          estado: 'EN_PROCESO',
        },
      ]
    );

    expect(res[0]).toEqual({
      id: 'evento-7',
      titulo: 'Junta de directorio',
      fecha: '2026-12-15',
      categoria: 'ASAMBLEA',
      origen: 'MANUAL',
    });
    expect('estado' in res[0]).toBe(false);

    expect(res[1]).toEqual({
      id: 'mant-3',
      titulo: 'Revisión ascensor',
      fecha: '2026-12-15',
      categoria: 'MANTENIMIENTO',
      origen: 'MANUAL',
      estado: 'EN_PROCESO',
    });
  });

  it('excluye mantenimientos con estado CANCELADO', () => {
    const res = combinarAgenda([], [
      {
        idMantenimiento: 1,
        titulo: 'Cancelado',
        fechaProgramada: new Date('2026-12-12T00:00:00Z'),
        estado: 'CANCELADO',
      },
      {
        idMantenimiento: 2,
        titulo: 'Completado',
        fechaProgramada: new Date('2026-12-12T00:00:00Z'),
        estado: 'COMPLETADO',
      },
    ]);

    expect(res).toHaveLength(1);
    expect(res[0].id).toBe('mant-2');
    expect(res[0].estado).toBe('COMPLETADO');
  });

  it('omite campos nulos en lugar de enviarlos como null', () => {
    const [evento] = combinarAgenda(
      [
        {
          idEvento: 9,
          titulo: 'Asamblea ordinaria',
          fecha: new Date('2026-12-20T00:00:00Z'),
          hora: null,
          categoria: 'ASAMBLEA',
          descripcion: null,
          responsable: null,
        },
      ],
      []
    );

    expect(evento.fecha).toBe('2026-12-20');
    expect('hora' in evento).toBe(false);
    expect('descripcion' in evento).toBe(false);
    expect('responsable' in evento).toBe(false);
  });
});
