// backend/src/routes/mi-cuenta.routes.ts
// Endpoints de "mi cuenta" para el Copropietario: consulta de expensas, recibo y pago por QR de cobro o Transferencia

import { Router, Response, NextFunction, IRouter } from 'express';
import { prisma } from '@edificio-xyz/database';
import { z } from 'zod';
import { authMiddleware, AuthRequest } from '../middlewares/auth.middleware';
import { authorizeRoles } from '../middlewares/role.middleware';
import { FINANZAS_TX_OPTIONS } from '../middlewares/finanzas-permissions.middleware';
import { auditoriaService } from '../modules/auditoria';
import { calcularCapitalPendiente, calcularMoraExpensa, fechaYMDLaPaz } from '../modules/expensas';
import { calcularCuotasPlan } from '../modules/expensas/plan-cobro.puro';
import { calcularProximoPago } from '../modules/expensas/proximopago.puro';
import { registrarIngresoContableDePago } from './expensas.routes';

export const miCuentaRouter: IRouter = Router();
miCuentaRouter.use(authMiddleware);
miCuentaRouter.use(authorizeRoles('Copropietario'));

const round2 = (n: number): number => Math.round(n * 100) / 100;
const hoyLaPaz = (): string => new Date().toLocaleDateString('en-CA', { timeZone: 'America/La_Paz' });

class ErrorNegocio extends Error {
  constructor(
    public status: number,
    public error: string,
    message: string
  ) {
    super(message);
    Object.setPrototypeOf(this, ErrorNegocio.prototype);
  }
}

function responderError(err: unknown, res: Response, next: NextFunction): void {
  if (err instanceof ErrorNegocio) {
    res.status(err.status).json({ error: err.error, message: err.message });
    return;
  }
  next(err);
}

/**
 * Obtiene la persona vinculada al usuario y los IDs de departamentos
 * con ocupación vigente (fechaFin nula).
 */
async function obtenerDepartamentosUsuario(
  idUsuario: number
): Promise<{ idPersona: number | null; idsDepartamento: number[] }> {
  const usuario = await prisma.usuario.findUnique({
    where: { idUsuario },
    select: { idPersona: true },
  });

  if (!usuario?.idPersona) {
    return { idPersona: null, idsDepartamento: [] };
  }

  const ocupaciones = await prisma.ocupanteDepartamento.findMany({
    where: {
      idPersona: usuario.idPersona,
      fechaFin: null,
    },
    select: { idDepartamento: true },
  });

  return {
    idPersona: usuario.idPersona,
    idsDepartamento: [...new Set(ocupaciones.map((o) => o.idDepartamento))],
  };
}

const pagoCopropietarioSchema = z
  .object({
    metodo: z.enum(['QR', 'Transferencia'], {
      errorMap: () => ({ message: 'El método debe ser QR o Transferencia' }),
    }),
    referenciaQr: z
      .string({ required_error: 'El N.º de comprobante de QR es obligatorio' })
      .trim()
      .min(4, 'El N.º de comprobante de QR debe tener al menos 4 caracteres')
      .max(100, 'El N.º de comprobante de QR no puede exceder 100 caracteres'),
    comprobanteUrl: z
      .string({ required_error: 'El comprobante de QR es obligatorio' })
      .trim()
      .min(1, 'El comprobante de QR es obligatorio')
      .max(2000000, 'El comprobante de QR no puede superar el tamaño máximo permitido')
      .refine(
        (v) => v.length <= 500 || /^data:image\/(png|jpeg|webp);base64,/.test(v),
        'El comprobante de QR debe ser una imagen PNG, JPG o WebP'
      ),
  })
  .strict();

// ── GET /api/v1/mi-cuenta ────────────────────────────────────────────────────
// Lista las expensas de los departamentos del copropietario (más recientes primero, máx 100)
miCuentaRouter.get('/', async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const idUsuario = req.user?.idUsuario;
    if (!idUsuario) {
      res.status(401).json({ error: 'Unauthorized', message: 'Usuario no autenticado' });
      return;
    }

    const { idsDepartamento } = await obtenerDepartamentosUsuario(idUsuario);
    if (idsDepartamento.length === 0) {
      res.json({ data: [] });
      return;
    }

    const fechaReferenciaStr = hoyLaPaz();

    const [expensas, reglaActiva] = await Promise.all([
      prisma.expensa.findMany({
        where: { idDepartamento: { in: idsDepartamento } },
        orderBy: [{ periodo: 'desc' }, { idDepartamento: 'asc' }],
        take: 100,
        include: {
          departamento: {
            select: {
              idDepartamento: true,
              numero: true,
              piso: true,
              tipo: { select: { nombre: true } },
            },
          },
          pagos: {
            where: { anulado: false },
            omit: { comprobanteUrl: true },
          },
          aplicacionesAnticipos: {
            include: { pago: { omit: { comprobanteUrl: true } } },
          },
          planCobro: {
            select: {
              modalidad: true,
              metodo: true,
              numCuotas: true,
              capitalPlan: true,
              idCuenta: true,
            },
          },
        },
      }),
      prisma.reglaMora.findFirst({
        where: { activa: true },
        orderBy: { fechaCreacion: 'desc' },
      }),
    ]);

    const data = expensas.map((e) => {
      const capitalPendiente = calcularCapitalPendiente(e);
      let mora = 0;
      let totalAdeudado = capitalPendiente;

      if (reglaActiva || Number(e.tasaInteresMora || 0) > 0) {
        const resultadoMora = calcularMoraExpensa({
          capitalPendiente,
          fechaVencimiento: e.fechaVencimiento,
          fechaReferencia: fechaReferenciaStr,
          regla: reglaActiva || {
            tipoCalculo: 'PORCENTAJE',
            tasaInteres: Number(e.tasaInteresMora || 0),
          },
          tasaInteresMora: Number(e.tasaInteresMora || 0),
        });
        mora = resultadoMora.moraAcumulada;
        totalAdeudado = resultadoMora.totalAdeudado;
      }

      const proximoPago = calcularProximoPago({
        expensa: e,
        reglaMora: reglaActiva,
        fechaReferencia: fechaReferenciaStr,
      });

      return {
        id: e.idExpensa,
        periodo: fechaYMDLaPaz(e.periodo),
        vencimiento: fechaYMDLaPaz(e.fechaVencimiento),
        monto: Number(e.monto),
        capitalPendiente,
        mora,
        totalAdeudado,
        estado: e.estado,
        departamento: {
          idDepartamento: e.departamento.idDepartamento,
          numero: e.departamento.numero,
          piso: e.departamento.piso ?? null,
          tipo: e.departamento.tipo?.nombre ?? null,
        },
        plan: e.planCobro
          ? {
              tipo: e.planCobro.modalidad,
              metodo: e.planCobro.metodo,
            }
          : null,
        proximoPago,
      };
    });

    res.json({ data });
  } catch (err) {
    responderError(err, res, next);
  }
});

// ── GET /api/v1/mi-cuenta/:idExpensa/datos-pago ──────────────────────────────
// Datos de pago para una expensa del copropietario: próximo pago, QR de cobro y cuenta de cobro del plan
miCuentaRouter.get(
  '/:idExpensa/datos-pago',
  async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const idExpensa = parseInt(req.params.idExpensa, 10);
      if (isNaN(idExpensa) || idExpensa <= 0) {
        res.status(400).json({ error: 'Bad Request', message: 'ID de expensa inválido' });
        return;
      }

      const idUsuario = req.user?.idUsuario;
      if (!idUsuario) {
        res.status(401).json({ error: 'Unauthorized', message: 'Usuario no autenticado' });
        return;
      }

      const { idsDepartamento } = await obtenerDepartamentosUsuario(idUsuario);
      if (idsDepartamento.length === 0) {
        res.status(404).json({ error: 'Not Found', message: 'Expensa no encontrada' });
        return;
      }

      const fechaReferenciaStr = hoyLaPaz();

      const [expensa, reglaActiva, filasQr] = await Promise.all([
        prisma.expensa.findUnique({
          where: { idExpensa },
          include: {
            pagos: { where: { anulado: false }, omit: { comprobanteUrl: true } },
            aplicacionesAnticipos: { include: { pago: { omit: { comprobanteUrl: true } } } },
            planCobro: {
              include: {
                cuenta: {
                  select: {
                    idCuenta: true,
                    banco: true,
                    numeroCuenta: true,
                    tipoCuenta: true,
                  },
                },
              },
            },
          },
        }),
        prisma.reglaMora.findFirst({
          where: { activa: true },
          orderBy: { fechaCreacion: 'desc' },
        }),
        prisma.configuracionGlobal.findMany({
          where: { clave: { in: ['qr_cobro_imagen', 'qr_cobro_vigente_hasta', 'qr_cobro_id_cuenta'] } },
        }),
      ]);

      if (!expensa || !idsDepartamento.includes(expensa.idDepartamento)) {
        res.status(404).json({ error: 'Not Found', message: 'Expensa no encontrada' });
        return;
      }

      const proximoPago = calcularProximoPago({
        expensa,
        reglaMora: reglaActiva,
        fechaReferencia: fechaReferenciaStr,
      });

      const imagenQr = filasQr.find((f) => f.clave === 'qr_cobro_imagen')?.valor ?? null;
      const vigenteHasta = filasQr.find((f) => f.clave === 'qr_cobro_vigente_hasta')?.valor || null;
      const rawCuentaQr = filasQr.find((f) => f.clave === 'qr_cobro_id_cuenta')?.valor;
      const parsedCuentaQr = rawCuentaQr ? parseInt(rawCuentaQr, 10) : null;
      const idCuentaQr =
        parsedCuentaQr && Number.isInteger(parsedCuentaQr) && parsedCuentaQr > 0 ? parsedCuentaQr : null;

      const qr =
        imagenQr && imagenQr.trim().length > 0
          ? {
              imagen: imagenQr,
              vigenteHasta,
              idCuenta: idCuentaQr,
              vencido: vigenteHasta !== null && vigenteHasta < fechaReferenciaStr,
            }
          : null;

      const cuenta = expensa.planCobro?.cuenta
        ? {
            idCuenta: expensa.planCobro.cuenta.idCuenta,
            banco: expensa.planCobro.cuenta.banco,
            numeroCuenta: expensa.planCobro.cuenta.numeroCuenta,
            tipoCuenta: expensa.planCobro.cuenta.tipoCuenta,
          }
        : null;

      res.json({
        data: {
          proximoPago,
          qr,
          cuenta,
        },
      });
    } catch (err) {
      responderError(err, res, next);
    }
  }
);

// ── GET /api/v1/mi-cuenta/:idExpensa ─────────────────────────────────────────
// Detalle de expensa del copropietario con plan y cuotas, pagos, anticipos aplicados y próximo pago
miCuentaRouter.get('/:idExpensa', async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const idExpensa = parseInt(req.params.idExpensa, 10);
    if (isNaN(idExpensa) || idExpensa <= 0) {
      res.status(400).json({ error: 'Bad Request', message: 'ID de expensa inválido' });
      return;
    }

    const idUsuario = req.user?.idUsuario;
    if (!idUsuario) {
      res.status(401).json({ error: 'Unauthorized', message: 'Usuario no autenticado' });
      return;
    }

    const { idsDepartamento } = await obtenerDepartamentosUsuario(idUsuario);
    if (idsDepartamento.length === 0) {
      res.status(404).json({ error: 'Not Found', message: 'Expensa no encontrada' });
      return;
    }

    const fechaReferenciaStr = hoyLaPaz();

    const [expensa, reglaActiva] = await Promise.all([
      prisma.expensa.findUnique({
        where: { idExpensa },
        include: {
          departamento: {
            select: {
              idDepartamento: true,
              numero: true,
              piso: true,
              tipo: { select: { nombre: true } },
            },
          },
          pagos: {
            where: { anulado: false },
            orderBy: { fechaPago: 'asc' },
            include: {
              pagador: { select: { idPersona: true, nombres: true, apellidos: true } },
              cuentaBancaria: { select: { idCuenta: true, banco: true, numeroCuenta: true } },
            },
            omit: { comprobanteUrl: true },
          },
          aplicacionesAnticipos: {
            include: {
              pago: {
                omit: { comprobanteUrl: true },
                include: {
                  pagador: { select: { idPersona: true, nombres: true, apellidos: true } },
                },
              },
            },
          },
          extras: {
            where: { anulado: false },
            orderBy: { fechaRegistro: 'asc' },
            select: { idExtra: true, concepto: true, descripcion: true, monto: true },
          },
          planCobro: {
            include: {
              cuenta: { select: { idCuenta: true, banco: true, numeroCuenta: true, tipoCuenta: true } },
            },
          },
        },
      }),
      prisma.reglaMora.findFirst({
        where: { activa: true },
        orderBy: { fechaCreacion: 'desc' },
      }),
    ]);

    if (!expensa || !idsDepartamento.includes(expensa.idDepartamento)) {
      res.status(404).json({ error: 'Not Found', message: 'Expensa no encontrada' });
      return;
    }

    const capitalPendiente = calcularCapitalPendiente(expensa);
    let mora = 0;
    let totalAdeudado = capitalPendiente;

    if (reglaActiva || Number(expensa.tasaInteresMora || 0) > 0) {
      const resultadoMora = calcularMoraExpensa({
        capitalPendiente,
        fechaVencimiento: expensa.fechaVencimiento,
        fechaReferencia: fechaReferenciaStr,
        regla: reglaActiva || {
          tipoCalculo: 'PORCENTAJE',
          tasaInteres: Number(expensa.tasaInteresMora || 0),
        },
        tasaInteresMora: Number(expensa.tasaInteresMora || 0),
      });
      mora = resultadoMora.moraAcumulada;
      totalAdeudado = resultadoMora.totalAdeudado;
    }

    const proximoPago = calcularProximoPago({
      expensa,
      reglaMora: reglaActiva,
      fechaReferencia: fechaReferenciaStr,
    });

    let planDetalle: Record<string, unknown> | null = null;
    if (expensa.planCobro) {
      let cuotasDetalle: Array<{ numeroCuota: number; monto: number }> = [];
      let montoCuota: number | null = null;
      let montoUltimaCuota: number | null = null;

      if (
        expensa.planCobro.modalidad === 'CUOTAS' &&
        expensa.planCobro.capitalPlan !== null &&
        expensa.planCobro.numCuotas !== null
      ) {
        try {
          const cuotasPlan = calcularCuotasPlan(Number(expensa.planCobro.capitalPlan), expensa.planCobro.numCuotas);
          montoCuota = cuotasPlan.montoCuota;
          montoUltimaCuota = cuotasPlan.montoUltimaCuota;
          cuotasDetalle = Array.from({ length: cuotasPlan.numCuotas }, (_, idx) => ({
            numeroCuota: idx + 1,
            monto: idx + 1 === cuotasPlan.numCuotas ? cuotasPlan.montoUltimaCuota : cuotasPlan.montoCuota,
          }));
        } catch {
          // datos del plan inválidos: se dejan cuotas vacías
        }
      } else {
        cuotasDetalle = [{ numeroCuota: 1, monto: round2(Number(expensa.monto)) }];
      }

      planDetalle = {
        tipo: expensa.planCobro.modalidad,
        metodo: expensa.planCobro.metodo,
        numCuotas: expensa.planCobro.numCuotas,
        capitalPlan: expensa.planCobro.capitalPlan !== null ? Number(expensa.planCobro.capitalPlan) : null,
        montoCuota,
        montoUltimaCuota,
        cuenta: expensa.planCobro.cuenta,
        cuotas: cuotasDetalle,
      };
    }

    const pagos = expensa.pagos.map((p) => ({
      idPago: p.idPago,
      fechaPago: p.fechaPago,
      montoPagado: round2(Number(p.montoPagado)),
      interesPagado: round2(Number(p.interesPagado)),
      metodoPago: p.metodoPago,
      referenciaQr: p.referenciaQr,
      pagador: p.pagador ? `${p.pagador.nombres} ${p.pagador.apellidos}`.trim() : null,
      cuenta: p.cuentaBancaria
        ? {
            idCuenta: p.cuentaBancaria.idCuenta,
            banco: p.cuentaBancaria.banco,
            numeroCuenta: p.cuentaBancaria.numeroCuenta,
          }
        : null,
    }));

    const anticiposAplicados = expensa.aplicacionesAnticipos
      .filter((a) => !a.pago || !a.pago.anulado)
      .map((a) => ({
        idAplicacion: a.idAplicacion,
        idPago: a.idPago,
        monto: round2(Number(a.monto)),
        fecha: a.fecha,
        fechaPago: a.pago?.fechaPago ?? null,
        metodoPago: a.pago?.metodoPago ?? null,
      }));

    res.json({
      data: {
        id: expensa.idExpensa,
        periodo: fechaYMDLaPaz(expensa.periodo),
        vencimiento: fechaYMDLaPaz(expensa.fechaVencimiento),
        monto: Number(expensa.monto),
        montoBase: expensa.montoBase !== null ? Number(expensa.montoBase) : null,
        montoAgua: Number(expensa.montoAgua),
        capitalPendiente,
        mora,
        totalAdeudado,
        estado: expensa.estado,
        departamento: {
          idDepartamento: expensa.departamento.idDepartamento,
          numero: expensa.departamento.numero,
          piso: expensa.departamento.piso ?? null,
          tipo: expensa.departamento.tipo?.nombre ?? null,
        },
        extras: expensa.extras.map((x) => ({
          idExtra: x.idExtra,
          concepto: x.concepto,
          descripcion: x.descripcion ?? null,
          monto: Number(x.monto),
        })),
        plan: planDetalle,
        pagos,
        anticiposAplicados,
        proximoPago,
      },
    });
  } catch (err) {
    responderError(err, res, next);
  }
});

// ── GET /api/v1/mi-cuenta/:idExpensa/recibo ──────────────────────────────────
// Recibo consolidado de una expensa del copropietario (mismo formato que GET /expensas/:id/recibo)
miCuentaRouter.get(
  '/:idExpensa/recibo',
  async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = parseInt(req.params.idExpensa, 10);
      if (isNaN(id) || id <= 0) {
        res.status(400).json({ error: 'Bad Request', message: 'ID inválido' });
        return;
      }

      const idUsuario = req.user?.idUsuario;
      if (!idUsuario) {
        res.status(401).json({ error: 'Unauthorized', message: 'Usuario no autenticado' });
        return;
      }

      const { idsDepartamento } = await obtenerDepartamentosUsuario(idUsuario);
      if (idsDepartamento.length === 0) {
        res.status(404).json({ error: 'Not Found', message: 'Expensa no encontrada' });
        return;
      }

      const { fecha } = req.query;
      let fechaReferencia = hoyLaPaz();
      if (fecha !== undefined) {
        if (typeof fecha !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(fecha.trim())) {
          res.status(400).json({
            error: 'Bad Request',
            message: 'Parámetro fecha inválido. Formato esperado: YYYY-MM-DD',
          });
          return;
        }
        const d = new Date(fecha.trim());
        if (isNaN(d.getTime())) {
          res.status(400).json({ error: 'Bad Request', message: 'Fecha inválida' });
          return;
        }
        fechaReferencia = fecha.trim();
      }

      const [expensa, pagosComprobante, reglaActiva] = await Promise.all([
        prisma.expensa.findUnique({
          where: { idExpensa: id },
          include: {
            departamento: {
              include: {
                propietario: {
                  select: { idPersona: true, nombres: true, apellidos: true, ciNit: true },
                },
                tipo: true,
              },
            },
            pagos: {
              where: { anulado: false },
              orderBy: { fechaPago: 'asc' },
              include: {
                pagador: {
                  select: { idPersona: true, nombres: true, apellidos: true, ciNit: true },
                },
                usuarioRegistro: { select: { nombreUsuario: true } },
                cuentaBancaria: { select: { banco: true, numeroCuenta: true } },
              },
              omit: { comprobanteUrl: true },
            },
            aplicacionesAnticipos: {
              include: {
                pago: {
                  omit: { comprobanteUrl: true },
                  include: {
                    pagador: { select: { idPersona: true, nombres: true, apellidos: true, ciNit: true } },
                  },
                },
              },
            },
            extras: {
              where: { anulado: false },
              orderBy: { fechaRegistro: 'asc' },
              select: { concepto: true, descripcion: true, monto: true },
            },
            planCobro: {
              select: { modalidad: true, metodo: true, numCuotas: true, capitalPlan: true, idCuenta: true },
            },
          },
        }),
        prisma.pago.findMany({
          where: { idExpensa: id, anulado: false, comprobanteUrl: { not: null } },
          select: { idPago: true },
        }),
        prisma.reglaMora.findFirst({
          where: { activa: true },
          orderBy: { fechaCreacion: 'desc' },
        }),
      ]);

      if (!expensa || !idsDepartamento.includes(expensa.idDepartamento)) {
        res.status(404).json({ error: 'Not Found', message: 'Expensa no encontrada' });
        return;
      }

      const capitalPendiente = calcularCapitalPendiente(expensa);
      const anticipoAplicado = round2(
        (expensa.aplicacionesAnticipos || [])
          .filter((a: any) => !a.pago || !a.pago.anulado)
          .reduce((acc: number, a: any) => acc + Number(a.monto || 0), 0)
      );

      let moraCalculada = 0;
      let mesesMora = 0;
      let totalAdeudado = capitalPendiente;

      if (reglaActiva || Number(expensa.tasaInteresMora || 0) > 0) {
        const resultadoMora = calcularMoraExpensa({
          capitalPendiente,
          fechaVencimiento: expensa.fechaVencimiento,
          fechaReferencia,
          regla: reglaActiva || {
            tipoCalculo: 'PORCENTAJE',
            tasaInteres: Number(expensa.tasaInteresMora || 0),
          },
          tasaInteresMora: Number(expensa.tasaInteresMora || 0),
        });
        moraCalculada = resultadoMora.moraAcumulada;
        mesesMora = resultadoMora.mesesMora;
        totalAdeudado = resultadoMora.totalAdeudado;
      }

      const pagosConComprobante = new Set(pagosComprobante.map((p) => p.idPago));

      const pagos = expensa.pagos.map((p, idx) => {
        const montoPagadoNum = round2(Number(p.montoPagado || 0));
        const interesPagadoNum = round2(Number(p.interesPagado || 0));
        return {
          idPago: p.idPago,
          orden: idx + 1,
          fechaPago: p.fechaPago,
          montoPagado: montoPagadoNum,
          interesPagado: interesPagadoNum,
          total: round2(montoPagadoNum + interesPagadoNum),
          metodoPago: p.metodoPago ?? null,
          referenciaQr: p.referenciaQr ?? null,
          tieneComprobante: pagosConComprobante.has(p.idPago),
          pagador: p.pagador
            ? {
                idPersona: p.pagador.idPersona,
                nombreCompleto: `${p.pagador.nombres} ${p.pagador.apellidos}`.trim(),
                ciNit: p.pagador.ciNit ?? null,
              }
            : null,
          registradoPor: p.usuarioRegistro ? p.usuarioRegistro.nombreUsuario : null,
          cuenta: p.cuentaBancaria
            ? {
                banco: p.cuentaBancaria.banco,
                numeroCuenta: p.cuentaBancaria.numeroCuenta,
              }
            : null,
        };
      });

      const capitalPagado = round2(expensa.pagos.reduce((acc, p) => acc + Number(p.montoPagado || 0), 0));
      const moraPagada = round2(expensa.pagos.reduce((acc, p) => acc + Number(p.interesPagado || 0), 0));
      const totalPagado = round2(capitalPagado + moraPagada);
      const anticipos = (expensa.aplicacionesAnticipos || [])
        .filter((a) => !a.pago || !a.pago.anulado)
        .map((a) => ({
          idPago: a.pago ? a.pago.idPago : null,
          monto: round2(Number(a.monto || 0)),
          fechaPago: a.pago ? a.pago.fechaPago : null,
          metodoPago: a.pago ? (a.pago.metodoPago ?? null) : null,
          pagador:
            a.pago && a.pago.pagador
              ? {
                  idPersona: a.pago.pagador.idPersona,
                  nombreCompleto: `${a.pago.pagador.nombres} ${a.pago.pagador.apellidos}`.trim(),
                  ciNit: a.pago.pagador.ciNit ?? null,
                }
              : null,
        }));
      const totalCobrado = round2(totalPagado + anticipoAplicado);

      const extras = (expensa.extras || []).map((x) => ({
        concepto: x.concepto,
        descripcion: x.descripcion ?? null,
        monto: Number(x.monto),
      }));
      const montoExtras = round2(extras.reduce((acc, x) => acc + x.monto, 0));

      const estadoCobro = capitalPendiente <= 0 ? 'Pagado' : 'Pendiente';
      const numeroRecibo = 'REC-' + String(id).padStart(6, '0');

      let planCobro: Record<string, unknown> | null = null;
      if (expensa.planCobro) {
        let montoCuota: number | null = null;
        let montoUltimaCuota: number | null = null;
        if (
          expensa.planCobro.modalidad === 'CUOTAS' &&
          expensa.planCobro.capitalPlan !== null &&
          expensa.planCobro.numCuotas !== null
        ) {
          try {
            const cuotas = calcularCuotasPlan(Number(expensa.planCobro.capitalPlan), expensa.planCobro.numCuotas);
            montoCuota = cuotas.montoCuota;
            montoUltimaCuota = cuotas.montoUltimaCuota;
          } catch {
            // datos del plan inválidos: se dejan los montos en null
          }
        }
        let cuotasPagadas = expensa.pagos.length;
        const nCuotas = expensa.planCobro.numCuotas;
        if (
          expensa.planCobro.modalidad === 'CUOTAS' &&
          expensa.planCobro.capitalPlan !== null &&
          nCuotas !== null &&
          montoCuota !== null &&
          montoCuota > 0
        ) {
          const pagadoDesdePlan = Math.max(0, round2(Number(expensa.planCobro.capitalPlan) - capitalPendiente));
          cuotasPagadas =
            capitalPendiente <= 0
              ? nCuotas
              : Math.min(nCuotas - 1, Math.floor((pagadoDesdePlan + 0.005) / montoCuota));
        }
        planCobro = {
          modalidad: expensa.planCobro.modalidad,
          metodo: expensa.planCobro.metodo,
          numCuotas: expensa.planCobro.numCuotas,
          capitalPlan: expensa.planCobro.capitalPlan !== null ? Number(expensa.planCobro.capitalPlan) : null,
          montoCuota,
          montoUltimaCuota,
          cuotasPagadas,
        };
      }

      const calculoProximo = calcularProximoPago({
        expensa,
        reglaMora: reglaActiva,
        fechaReferencia,
      });

      const proximoPago = calculoProximo
        ? {
            cuotaNumero: expensa.planCobro?.modalidad === 'CUOTAS' ? calculoProximo.numeroCuota : null,
            montoCapital: calculoProximo.capital,
            moraAsociada: calculoProximo.mora,
            total: calculoProximo.total,
          }
        : null;

      res.json({
        numeroRecibo,
        fechaReferencia,
        expensa: {
          idExpensa: expensa.idExpensa,
          periodo: expensa.periodo.toISOString().slice(0, 10),
          fechaVencimiento: expensa.fechaVencimiento.toISOString().slice(0, 10),
          monto: Number(expensa.monto),
          montoBase: expensa.montoBase !== null ? Number(expensa.montoBase) : null,
          montoAgua: Number(expensa.montoAgua),
          montoExtras,
          extras,
        },
        departamento: {
          idDepartamento: expensa.departamento.idDepartamento,
          numero: expensa.departamento.numero,
          piso: expensa.departamento.piso ?? null,
          areaM2: expensa.departamento.areaM2 !== null ? Number(expensa.departamento.areaM2) : null,
          tipo: expensa.departamento.tipo ? expensa.departamento.tipo.nombre : null,
        },
        propietario: expensa.departamento.propietario
          ? {
              idPersona: expensa.departamento.propietario.idPersona,
              nombreCompleto: `${expensa.departamento.propietario.nombres} ${expensa.departamento.propietario.apellidos}`.trim(),
              ciNit: expensa.departamento.propietario.ciNit ?? null,
            }
          : null,
        pagos,
        anticipos,
        totales: {
          capitalPagado,
          moraPagada,
          totalPagado,
          totalCobrado,
          anticipoAplicado,
          capitalPendiente,
          moraCalculada,
          mesesMora,
          totalAdeudado,
        },
        estadoCobro,
        planCobro,
        proximoPago,
      });
    } catch (err) {
      responderError(err, res, next);
    }
  }
);

// ── POST /api/v1/mi-cuenta/:idExpensa/pagos ──────────────────────────────────
// Registra el pago de la próxima cuota de una expensa del copropietario por QR de cobro o Transferencia
miCuentaRouter.post(
  '/:idExpensa/pagos',
  async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const idExpensa = parseInt(req.params.idExpensa, 10);
      if (isNaN(idExpensa) || idExpensa <= 0) {
        res.status(400).json({ error: 'Bad Request', message: 'ID de expensa inválido' });
        return;
      }

      const parsed = pagoCopropietarioSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: 'Validation Error',
          message: parsed.error.errors[0]?.message || 'Datos inválidos',
        });
        return;
      }

      const idUsuario = req.user?.idUsuario;
      if (!idUsuario) {
        res.status(401).json({ error: 'Unauthorized', message: 'Usuario no autenticado' });
        return;
      }

      const { idPersona, idsDepartamento } = await obtenerDepartamentosUsuario(idUsuario);
      if (!idPersona || idsDepartamento.length === 0) {
        res.status(404).json({ error: 'Not Found', message: 'Expensa no encontrada' });
        return;
      }

      const { metodo, referenciaQr, comprobanteUrl } = parsed.data;
      const refLimpia = referenciaQr.trim();
      const hoy = hoyLaPaz();
      const horaLaPaz = new Date().toLocaleTimeString('en-GB', { timeZone: 'America/La_Paz', hourCycle: 'h23' });
      const fechaPagoDate = new Date(`${hoy}T${horaLaPaz}-04:00`);

      let qrIdCuenta: number | null = null;
      if (metodo === 'QR') {
        const filasQr = await prisma.configuracionGlobal.findMany({
          where: { clave: { in: ['qr_cobro_imagen', 'qr_cobro_id_cuenta'] } },
        });
        const valorQr = filasQr.find((f) => f.clave === 'qr_cobro_imagen')?.valor;
        if (!valorQr || valorQr.trim().length === 0) {
          res.status(409).json({
            error: 'Conflict',
            message: 'El QR de cobro no está configurado',
          });
          return;
        }
        const rawCuentaQr = filasQr.find((f) => f.clave === 'qr_cobro_id_cuenta')?.valor;
        const idC = rawCuentaQr ? parseInt(rawCuentaQr, 10) : null;
        if (!idC || !Number.isInteger(idC) || idC <= 0) {
          res.status(409).json({
            error: 'Conflict',
            message: 'El QR de cobro no está configurado',
          });
          return;
        }
        const cuentaExiste = await prisma.cuentaBancaria.findUnique({ where: { idCuenta: idC } });
        if (!cuentaExiste) {
          res.status(409).json({
            error: 'Conflict',
            message: 'El QR de cobro no está configurado',
          });
          return;
        }
        qrIdCuenta = idC;
      }

      const persona = await prisma.persona.findUnique({
        where: { idPersona },
        select: { nombres: true, apellidos: true },
      });
      if (!persona) {
        res.status(404).json({ error: 'Not Found', message: 'Expensa no encontrada' });
        return;
      }
      const pagadorNombre = `${persona.nombres} ${persona.apellidos}`.trim();

      const data = await prisma.$transaction(async (tx) => {
        await tx.$queryRaw`SELECT id_expensa FROM edificio.expensas WHERE id_expensa = ${idExpensa} FOR UPDATE`;

        const [expensa, reglaActiva] = await Promise.all([
          tx.expensa.findUnique({
            where: { idExpensa },
            include: {
              departamento: true,
              pagos: { where: { anulado: false }, omit: { comprobanteUrl: true } },
              aplicacionesAnticipos: { include: { pago: { omit: { comprobanteUrl: true } } } },
              planCobro: true,
            },
          }),
          tx.reglaMora.findFirst({
            where: { activa: true },
            orderBy: { fechaCreacion: 'desc' },
          }),
        ]);

        if (!expensa || !idsDepartamento.includes(expensa.idDepartamento)) {
          throw new ErrorNegocio(404, 'Not Found', 'Expensa no encontrada');
        }

        if (metodo === 'Transferencia' && !expensa.planCobro?.idCuenta) {
          throw new ErrorNegocio(
            409,
            'Conflict',
            'La expensa no tiene una cuenta de cobro asignada para transferencia'
          );
        }

        const pagoExistenteRef = await tx.pago.findFirst({
          where: {
            idExpensa,
            referenciaQr: refLimpia,
            anulado: false,
          },
        });
        if (pagoExistenteRef) {
          throw new ErrorNegocio(409, 'Conflict', 'Ese N.º de comprobante de QR ya fue registrado en esta expensa');
        }

        if (expensa.estado === 'Pagado' || Number(expensa.saldoPendiente) <= 0) {
          throw new ErrorNegocio(409, 'Conflict', 'No hay próxima cuota pendiente para esta expensa');
        }

        const proximoPago = calcularProximoPago({
          expensa,
          reglaMora: reglaActiva,
          fechaReferencia: hoy,
        });
        if (!proximoPago) {
          throw new ErrorNegocio(409, 'Conflict', 'No hay próxima cuota pendiente para esta expensa');
        }

        const finalIdCuenta = metodo === 'QR' ? qrIdCuenta : (expensa.planCobro?.idCuenta ?? null);
        const montoPagado = proximoPago.capital;
        const interesPagado = proximoPago.mora;
        const montoTotal = proximoPago.total;

        const saldoActual = Number(expensa.saldoPendiente);
        const nuevoSaldo = Math.max(0, Math.round((saldoActual - montoPagado) * 100) / 100);
        const nuevoEstado = nuevoSaldo === 0 ? 'Pagado' : 'Parcial';

        const deptoNum = expensa.departamento?.numero || String(expensa.idDepartamento);
        const periodoStr =
          expensa.periodo instanceof Date ? fechaYMDLaPaz(expensa.periodo).slice(0, 7) : String(expensa.periodo).slice(0, 7);
        const concepto = `Cobro expensa Dpto ${deptoNum} - ${periodoStr}`;

        const pagoCreado = await tx.pago.create({
          data: {
            idExpensa,
            fechaPago: fechaPagoDate,
            idDepartamento: expensa.idDepartamento,
            idPersonaPagador: idPersona,
            montoPagado,
            interesPagado,
            metodoPago: metodo,
            esAnticipado: false,
            referenciaQr: refLimpia,
            idCuenta: finalIdCuenta || null,
            idMovimientoCaja: null,
            comprobanteUrl: comprobanteUrl || null,
            idUsuarioRegistro: idUsuario,
          },
        });

        const expActualizada = await tx.expensa.update({
          where: { idExpensa },
          data: {
            saldoPendiente: nuevoSaldo,
            estado: nuevoEstado,
          },
        });

        await registrarIngresoContableDePago(tx, {
          idPago: pagoCreado.idPago,
          montoTotal,
          fechaPago: pagoCreado.fechaPago,
          concepto,
          idCuenta: finalIdCuenta || null,
          metodoPago: metodo,
          referenciaQr: refLimpia,
          comprobanteUrl: comprobanteUrl || null,
          pagadorNombre,
          idUsuario,
        });

        await auditoriaService.registrarEvento({
          tablaAfectada: 'pagos',
          idRegistro: String(pagoCreado.idPago),
          accion: 'REGISTRAR_PAGO_COPROPIETARIO',
          resultado: 'EXITO',
          datosAnteriores: { saldoAnterior: saldoActual, estadoAnterior: expensa.estado },
          datosNuevos: { pago: pagoCreado, nuevoSaldo, nuevoEstado, cuota: proximoPago.numeroCuota },
          idUsuario,
          tx,
        });

        return {
          pago: pagoCreado,
          expensa: expActualizada,
          proximoPagoPagado: proximoPago,
        };
      }, FINANZAS_TX_OPTIONS);

      res.status(201).json({
        message: 'Pago registrado exitosamente',
        data,
      });
    } catch (err) {
      responderError(err, res, next);
    }
  }
);
