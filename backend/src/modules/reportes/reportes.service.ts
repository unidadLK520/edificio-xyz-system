// backend/src/modules/reportes/reportes.service.ts

import { prisma } from '@edificio-xyz/database';
import { fechaYMDLaPaz, obtenerListadoMorosos } from '../expensas';
import { calcularSaldoCaja } from '../../routes/caja.routes';
import { calcularSaldoCuenta } from '../../routes/cuentas-bancarias.routes';
import {
  agregarMovimientos,
  agruparMesesConMovimientos,
  MovimientoAgregable,
  rangoFechasLaPaz,
  rangoMesLaPaz,
} from './reportes.puro';

const round2 = (n: number): number => Math.round(n * 100) / 100;

async function obtenerAgregacionMovimientos(
  inicio: Date,
  fin: Date,
  tipo?: 'Ingreso' | 'Egreso'
) {
  const rows = await prisma.movimiento.findMany({
    where: {
      anulado: false,
      fecha: { gte: inicio, lte: fin },
      ...(tipo ? { tipo } : {}),
    },
    select: {
      tipo: true,
      idCategoria: true,
      monto: true,
      fecha: true,
      categoria: { select: { nombre: true } },
    },
  });

  const mapeados: MovimientoAgregable[] = rows.map((r) => ({
    tipo: r.tipo,
    idCategoria: r.idCategoria,
    categoriaNombre: r.categoria?.nombre || 'Sin categoría',
    monto: Number(r.monto),
    fechaYMD: fechaYMDLaPaz(r.fecha),
  }));

  return {
    resumen: agregarMovimientos(mapeados),
    movimientos: mapeados,
  };
}

async function obtenerAniosDisponibles(): Promise<number[]> {
  const fechas = await prisma.movimiento.findMany({
    where: { anulado: false },
    select: { fecha: true },
  });
  const anios = new Set<number>();
  for (const f of fechas) {
    const anio = parseInt(fechaYMDLaPaz(f.fecha).slice(0, 4), 10);
    if (!isNaN(anio)) anios.add(anio);
  }
  return Array.from(anios).sort((a, b) => b - a);
}

export async function obtenerBalance(anio: number, mes?: number) {
  const { inicio, fin } = rangoMesLaPaz(anio, mes);
  const [{ resumen, movimientos }, aniosDisponibles] = await Promise.all([
    obtenerAgregacionMovimientos(inicio, fin),
    obtenerAniosDisponibles(),
  ]);

  if (mes !== undefined) {
    return {
      anio,
      mes,
      ingresos: resumen.ingresos,
      egresos: resumen.egresos,
      resultado: resumen.resultado,
      cantidadMovimientos: resumen.cantidadMovimientos,
      aniosDisponibles,
      sinInformacion: resumen.sinInformacion,
    };
  }

  return {
    anio,
    ingresos: resumen.ingresos,
    egresos: resumen.egresos,
    resultado: resumen.resultado,
    cantidadMovimientos: resumen.cantidadMovimientos,
    meses: agruparMesesConMovimientos(movimientos),
    aniosDisponibles,
    sinInformacion: resumen.sinInformacion,
  };
}

export async function obtenerIngresosEgresos(params: {
  desde: string;
  hasta: string;
  tipo?: 'Ingreso' | 'Egreso';
  page: number;
  limit: number;
}) {
  const { inicio, fin } = rangoFechasLaPaz(params.desde, params.hasta);
  const skip = (params.page - 1) * params.limit;

  const where = {
    anulado: false,
    fecha: { gte: inicio, lte: fin },
    ...(params.tipo ? { tipo: params.tipo } : {}),
  };

  const [{ resumen }, lista, total] = await Promise.all([
    obtenerAgregacionMovimientos(inicio, fin, params.tipo),
    prisma.movimiento.findMany({
      where,
      skip,
      take: params.limit,
      orderBy: [{ fecha: 'desc' }, { idMovimiento: 'desc' }],
      select: {
        idMovimiento: true,
        fecha: true,
        tipo: true,
        monto: true,
        descripcion: true,
        tercero: true,
        metodoPago: true,
        categoria: { select: { idCategoria: true, nombre: true } },
      },
    }),
    prisma.movimiento.count({ where }),
  ]);

  return {
    desde: params.desde,
    hasta: params.hasta,
    totales: {
      ingresos: resumen.ingresos,
      egresos: resumen.egresos,
      resultado: resumen.resultado,
    },
    movimientos: lista.map((m) => ({
      idMovimiento: m.idMovimiento,
      fecha: m.fecha,
      tipo: m.tipo,
      categoria: m.categoria,
      monto: Number(m.monto),
      descripcion: m.descripcion,
      tercero: m.tercero,
      metodoPago: m.metodoPago,
    })),
    meta: {
      total,
      page: params.page,
      limit: params.limit,
      totalPages: Math.ceil(total / params.limit) || 1,
    },
    sinInformacion: total === 0,
  };
}

export async function obtenerFlujoCaja(params: { desde?: string; hasta?: string }) {
  let inicio: Date | undefined;
  let fin: Date | undefined;

  if (params.desde && params.hasta) {
    const r = rangoFechasLaPaz(params.desde, params.hasta);
    inicio = r.inicio;
    fin = r.fin;
  } else if (params.desde) {
    const r = rangoFechasLaPaz(params.desde, params.desde);
    inicio = r.inicio;
  } else if (params.hasta) {
    const r = rangoFechasLaPaz(params.hasta, params.hasta);
    fin = r.fin;
  }

  const [caja, cuentasDB] = await Promise.all([
    calcularSaldoCaja(inicio, fin),
    prisma.cuentaBancaria.findMany({ orderBy: { idCuenta: 'asc' } }),
  ]);

  const cuentas = await Promise.all(
    cuentasDB.map(async (c) => {
      const { saldoCalculado } = await calcularSaldoCuenta(
        c.idCuenta,
        Number(c.saldoInicial)
      );
      return {
        idCuenta: c.idCuenta,
        nombre: `${c.banco} - ${c.numeroCuenta}`,
        saldo: round2(saldoCalculado),
      };
    })
  );

  return {
    saldoInicial: round2(caja.saldoInicial),
    entradas: round2(caja.totalIngresos),
    salidas: round2(caja.totalEgresos),
    saldoFinal: round2(caja.saldoFinal),
    movimientos: caja.movimientosPeriodo.map((m) => ({
      idMovimientoCaja: m.idMovimientoCaja,
      fecha: m.fecha,
      tipo: m.tipo,
      monto: Number(m.monto),
      concepto: m.concepto,
    })),
    cuentas,
    sinInformacion: caja.movimientosPeriodo.length === 0 && cuentas.length === 0,
  };
}

export async function obtenerHistorialPagosDepartamento(params: {
  idDepartamento: number;
  desde?: string;
  hasta?: string;
}) {
  const depto = await prisma.departamento.findUnique({
    where: { idDepartamento: params.idDepartamento },
    select: { idDepartamento: true },
  });
  if (!depto) {
    throw Object.assign(new Error('Departamento no encontrado'), { statusCode: 404 });
  }

  let fechaFilter: { gte?: Date; lte?: Date } | undefined;
  if (params.desde && params.hasta) {
    const r = rangoFechasLaPaz(params.desde, params.hasta);
    fechaFilter = { gte: r.inicio, lte: r.fin };
  } else if (params.desde) {
    const r = rangoFechasLaPaz(params.desde, params.desde);
    fechaFilter = { gte: r.inicio };
  } else if (params.hasta) {
    const r = rangoFechasLaPaz(params.hasta, params.hasta);
    fechaFilter = { lte: r.fin };
  }

  const pagosDB = await prisma.pago.findMany({
    where: {
      idDepartamento: params.idDepartamento,
      anulado: false,
      ...(fechaFilter ? { fechaPago: fechaFilter } : {}),
    },
    orderBy: [{ fechaPago: 'desc' }, { idPago: 'desc' }],
    select: {
      idPago: true,
      fechaPago: true,
      montoPagado: true,
      interesPagado: true,
      metodoPago: true,
      esAnticipado: true,
      referenciaQr: true,
      expensa: { select: { periodo: true } },
    },
  });

  const pagos = pagosDB.map((p) => ({
    idPago: p.idPago,
    fecha: p.fechaPago,
    monto: round2(Number(p.montoPagado) + Number(p.interesPagado || 0)),
    metodoPago: p.metodoPago,
    esAnticipado: p.esAnticipado,
    periodoExpensa: p.expensa ? fechaYMDLaPaz(p.expensa.periodo).slice(0, 7) : null,
    referenciaQr: p.referenciaQr,
  }));

  const total = round2(pagos.reduce((acc, p) => acc + p.monto, 0));

  return {
    idDepartamento: params.idDepartamento,
    pagos,
    total,
    cantidad: pagos.length,
    sinInformacion: pagos.length === 0,
  };
}

export async function obtenerEstadoFinanciero(params: { anio?: number; mes?: number }) {
  const hoyParts = fechaYMDLaPaz(new Date()).split('-').map(Number);
  const anio = params.anio ?? hoyParts[0];
  const mes = params.mes ?? hoyParts[1];
  const { inicio, fin } = rangoMesLaPaz(anio, mes);

  const [{ resumen }, caja, cuentasDB, morosos] = await Promise.all([
    obtenerAgregacionMovimientos(inicio, fin),
    calcularSaldoCaja(),
    prisma.cuentaBancaria.findMany({ orderBy: { idCuenta: 'asc' } }),
    obtenerListadoMorosos(),
  ]);

  const saldosCuentas = await Promise.all(
    cuentasDB.map((c) => calcularSaldoCuenta(c.idCuenta, Number(c.saldoInicial)))
  );
  const saldoTotalCuentas = round2(
    saldosCuentas.reduce((acc, c) => acc + c.saldoCalculado, 0)
  );
  const saldoCaja = round2(caja.saldoDisponibleActual);

  return {
    anio,
    mes,
    ingresos: resumen.ingresos,
    egresos: resumen.egresos,
    resultado: resumen.resultado,
    saldoCaja,
    saldoTotalCuentas,
    deudaVencida: round2(morosos.totalDeudaGeneral),
    cantidadMorosos: morosos.totalMorosos,
    sinInformacion:
      resumen.sinInformacion &&
      morosos.totalMorosos === 0 &&
      cuentasDB.length === 0 &&
      saldoCaja === 0,
  };
}
