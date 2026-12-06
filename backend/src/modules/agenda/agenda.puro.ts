// backend/src/modules/agenda/agenda.puro.ts

export type CategoriaAgendaSalida = 'ASAMBLEA' | 'MANTENIMIENTO';

export interface EventoAgendaItem {
  id: string;
  titulo: string;
  fecha: string;
  hora?: string;
  categoria: CategoriaAgendaSalida;
  descripcion?: string;
  responsable?: string;
  origen: 'MANUAL';
  estado?: string;
}

export interface EventoManualInput {
  idEvento: number;
  titulo: string;
  fecha: Date | string;
  hora?: string | null;
  categoria: string;
  descripcion?: string | null;
  responsable?: string | null;
}

export interface MantenimientoAgendaInput {
  idMantenimiento: number;
  titulo: string;
  fechaProgramada: Date | string;
  hora?: string | null;
  descripcion?: string | null;
  responsable?: string | null;
  estado: string;
}

function aFechaYMD(valor: Date | string): string {
  if (valor instanceof Date) {
    return valor.toISOString().slice(0, 10);
  }
  return String(valor).slice(0, 10);
}

export function combinarAgenda(
  eventos: EventoManualInput[],
  mantenimientos: MantenimientoAgendaInput[]
): EventoAgendaItem[] {
  const items: EventoAgendaItem[] = [];

  for (const e of eventos) {
    const item: EventoAgendaItem = {
      id: `evento-${e.idEvento}`,
      titulo: e.titulo,
      fecha: aFechaYMD(e.fecha),
      categoria: 'ASAMBLEA',
      origen: 'MANUAL',
    };
    if (e.hora !== null && e.hora !== undefined && e.hora !== '') {
      item.hora = e.hora;
    }
    if (e.descripcion !== null && e.descripcion !== undefined && e.descripcion !== '') {
      item.descripcion = e.descripcion;
    }
    if (e.responsable !== null && e.responsable !== undefined && e.responsable !== '') {
      item.responsable = e.responsable;
    }
    items.push(item);
  }

  for (const m of mantenimientos) {
    if (m.estado === 'CANCELADO') continue;

    const item: EventoAgendaItem = {
      id: `mant-${m.idMantenimiento}`,
      titulo: m.titulo,
      fecha: aFechaYMD(m.fechaProgramada),
      categoria: 'MANTENIMIENTO',
      origen: 'MANUAL',
      estado: m.estado,
    };
    if (m.hora !== null && m.hora !== undefined && m.hora !== '') {
      item.hora = m.hora;
    }
    if (m.descripcion !== null && m.descripcion !== undefined && m.descripcion !== '') {
      item.descripcion = m.descripcion;
    }
    if (m.responsable !== null && m.responsable !== undefined && m.responsable !== '') {
      item.responsable = m.responsable;
    }
    items.push(item);
  }

  items.sort((a, b) => {
    const cmpFecha = a.fecha.localeCompare(b.fecha);
    if (cmpFecha !== 0) return cmpFecha;

    const horaA = a.hora ?? '99:99';
    const horaB = b.hora ?? '99:99';
    const cmpHora = horaA.localeCompare(horaB);
    if (cmpHora !== 0) return cmpHora;

    return a.titulo.localeCompare(b.titulo);
  });

  return items;
}
