// backend/src/modules/reportes/reportes.puro.ts

export interface MovimientoAgregable {
  tipo: string;
  idCategoria: number;
  categoriaNombre: string;
  monto: number;
  fechaYMD: string;
}

export interface CategoriaTotal {
  idCategoria: number;
  nombre: string;
  total: number;
}

export interface TotalesPorTipo {
  total: number;
  porCategoria: CategoriaTotal[];
}

export interface ResumenMovimientos {
  ingresos: TotalesPorTipo;
  egresos: TotalesPorTipo;
  resultado: number;
  cantidadMovimientos: number;
  sinInformacion: boolean;
}

export interface MesResumen {
  mes: number;
  ingresos: number;
  egresos: number;
  resultado: number;
}

const round2 = (n: number): number => Math.round(n * 100) / 100;

export function esFechaYMDValida(ymd: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(ymd)) return false;
  const [y, m, d] = ymd.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

export function rangoFechasLaPaz(
  desdeYMD: string,
  hastaYMD: string
): { inicio: Date; fin: Date } {
  if (!esFechaYMDValida(desdeYMD) || !esFechaYMDValida(hastaYMD)) {
    throw Object.assign(new Error('Formato de fecha inválido (esperado YYYY-MM-DD)'), {
      statusCode: 400,
    });
  }
  if (desdeYMD > hastaYMD) {
    throw Object.assign(new Error('La fecha "desde" no puede ser posterior a "hasta"'), {
      statusCode: 400,
    });
  }
  return {
    inicio: new Date(`${desdeYMD}T00:00:00.000-04:00`),
    fin: new Date(`${hastaYMD}T23:59:59.999-04:00`),
  };
}

export function rangoMesLaPaz(
  anio: number,
  mes?: number
): { desdeYMD: string; hastaYMD: string; inicio: Date; fin: Date } {
  if (!Number.isInteger(anio) || anio < 1900 || anio > 9999) {
    throw Object.assign(new Error('Año inválido'), { statusCode: 400 });
  }
  if (mes !== undefined && (!Number.isInteger(mes) || mes < 1 || mes > 12)) {
    throw Object.assign(new Error('Mes inválido (1-12)'), { statusCode: 400 });
  }

  const desdeYMD =
    mes !== undefined
      ? `${anio}-${String(mes).padStart(2, '0')}-01`
      : `${anio}-01-01`;

  const ultimoDia =
    mes !== undefined ? new Date(Date.UTC(anio, mes, 0)).getUTCDate() : 31;
  const mesFin = mes !== undefined ? mes : 12;
  const hastaYMD = `${anio}-${String(mesFin).padStart(2, '0')}-${String(ultimoDia).padStart(2, '0')}`;

  return {
    desdeYMD,
    hastaYMD,
    ...rangoFechasLaPaz(desdeYMD, hastaYMD),
  };
}

export function agregarMovimientos(
  movimientos: MovimientoAgregable[]
): ResumenMovimientos {
  let totalIngresos = 0;
  let totalEgresos = 0;
  const mapIngresos = new Map<number, CategoriaTotal>();
  const mapEgresos = new Map<number, CategoriaTotal>();

  for (const m of movimientos) {
    const monto = Number(m.monto || 0);
    if (m.tipo === 'Ingreso') {
      totalIngresos += monto;
      const prev = mapIngresos.get(m.idCategoria);
      if (prev) prev.total = round2(prev.total + monto);
      else mapIngresos.set(m.idCategoria, { idCategoria: m.idCategoria, nombre: m.categoriaNombre, total: round2(monto) });
    } else if (m.tipo === 'Egreso') {
      totalEgresos += monto;
      const prev = mapEgresos.get(m.idCategoria);
      if (prev) prev.total = round2(prev.total + monto);
      else mapEgresos.set(m.idCategoria, { idCategoria: m.idCategoria, nombre: m.categoriaNombre, total: round2(monto) });
    }
  }

  const ingresosTotal = round2(totalIngresos);
  const egresosTotal = round2(totalEgresos);

  return {
    ingresos: {
      total: ingresosTotal,
      porCategoria: Array.from(mapIngresos.values()).sort((a, b) => b.total - a.total),
    },
    egresos: {
      total: egresosTotal,
      porCategoria: Array.from(mapEgresos.values()).sort((a, b) => b.total - a.total),
    },
    resultado: round2(ingresosTotal - egresosTotal),
    cantidadMovimientos: movimientos.length,
    sinInformacion: movimientos.length === 0,
  };
}

export function agruparMesesConMovimientos(
  movimientos: MovimientoAgregable[]
): MesResumen[] {
  const porMes = new Map<number, { ingresos: number; egresos: number }>();

  for (const m of movimientos) {
    const mes = parseInt(m.fechaYMD.slice(5, 7), 10);
    if (isNaN(mes) || mes < 1 || mes > 12) continue;
    const acc = porMes.get(mes) || { ingresos: 0, egresos: 0 };
    const monto = Number(m.monto || 0);
    if (m.tipo === 'Ingreso') acc.ingresos += monto;
    else if (m.tipo === 'Egreso') acc.egresos += monto;
    porMes.set(mes, acc);
  }

  return Array.from(porMes.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([mes, vals]) => {
      const ingresos = round2(vals.ingresos);
      const egresos = round2(vals.egresos);
      return {
        mes,
        ingresos,
        egresos,
        resultado: round2(ingresos - egresos),
      };
    });
}
