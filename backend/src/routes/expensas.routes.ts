// backend/src/routes/expensas.routes.ts
// HU04 — Gestión de Expensas, Generación Masiva, Pagos, Mora, Morosos, Estado de Cuenta y Auditoría

import { Router, Response, NextFunction, IRouter } from 'express';
import { prisma, Prisma } from '@edificio-xyz/database';
import { z } from 'zod';
import { authMiddleware, AuthRequest } from '../middlewares/auth.middleware';
import { authorizeRoles } from '../middlewares/role.middleware';
import { auditoriaService } from '../modules/auditoria';
import {
  calcularCapitalPendiente,
  calcularFechaVencimientoPeriodo,
  configurarReglaMora,
  obtenerReglasMora,
  ejecutarCalculoMora,
  formatearExpensaConConcepto,
  crearExtraExpensa,
  obtenerExtrasExpensa,
  anularExtraExpensa,
  sumarExtrasVigentes,
  calcularMontoTotalExpensa,
  consultarMoraExpensa,
  calcularMoraExpensa,
  fechaYMDLaPaz,
  aplicarAnticiposFIFO,
  obtenerListadoMorosos,
} from '../modules/expensas';
import { calcularCuotasPlan } from '../modules/expensas/plan-cobro.puro';

export const expensasRouter: IRouter = Router();
expensasRouter.use(authMiddleware);

// Helper para guardar registro de auditoría (CA10)
async function registrarAuditoria(
  req: AuthRequest,
  accion: string,
  tablaAfectada: string,
  idRegistro: string,
  datosAnteriores?: any,
  datosNuevos?: any,
  resultado: string = 'EXITO'
) {
  try {
    await prisma.auditoria.create({
      data: {
        tablaAfectada,
        idRegistro: String(idRegistro),
        accion,
        resultado,
        datosAnteriores: datosAnteriores ? JSON.parse(JSON.stringify(datosAnteriores)) : undefined,
        datosNuevos: datosNuevos ? JSON.parse(JSON.stringify(datosNuevos)) : undefined,
        idUsuario: req.user?.idUsuario || null,
        fechaHora: new Date(),
      },
    });
  } catch (err) {
    console.error('Error al guardar auditoría:', err);
  }
}

// ── Validation Schemas ────────────────────────────────────────────────────────
export const extraExpensaSchema = z.object({
  concepto: z.string().trim().min(1, 'El concepto es obligatorio').max(100, 'El concepto no puede exceder 100 caracteres'),
  descripcion: z.string().trim().max(200, 'La descripción no puede exceder 200 caracteres').nullable().optional(),
  monto: z.number({ invalid_type_error: 'El monto debe ser un número' }).positive('El monto debe ser mayor a cero'),
});

const expensaSchema = z.object({
  idDepartamento: z.number().int().positive(),
  periodo: z.string().regex(/^\d{4}-\d{2}(-\d{2})?$/, 'Formato: YYYY-MM o YYYY-MM-DD'),
  monto: z.number().positive().optional(),
  montoBase: z.number().positive().optional(),
  montoAgua: z.number().min(0).optional(),
  tasaInteresMora: z.number().min(0).max(100).optional(),
  fechaVencimiento: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Formato: YYYY-MM-DD').optional(),
  actualizarSiExiste: z.boolean().optional(),
});

const generarMasivoSchema = z.object({
  periodo: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Formato: YYYY-MM-DD'),
  fechaVencimiento: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Formato: YYYY-MM-DD').optional(),
  montoBase: z.number().positive().optional().default(500),
  tasaInteresMora: z.number().min(0).max(100).optional(),
  excluirDepartamentos: z.array(z.number().int()).optional().default([]),
  idDepartamentos: z.array(z.number().int()).optional(),
});

const pagoSchema = z.object({
  idDepartamento: z.number().int().positive().optional(),
  idExpensa: z.number().int().positive().nullable().optional(),
  idPersonaPagador: z.number().int().positive().optional(),
  montoPagado: z.number(),
  interesPagado: z.number().min(0).default(0),
  metodoPago: z.enum(['Efectivo', 'Transferencia', 'Cheque', 'QR']).optional(),
  esAnticipado: z.boolean().default(false),
  vigenteDesde: z
    .string()
    .regex(/^\d{4}-\d{2}-01$/, 'vigenteDesde debe tener formato YYYY-MM-01')
    .refine((val) => {
      const d = new Date(`${val}T00:00:00.000Z`);
      return !isNaN(d.getTime()) && d.toISOString().slice(0, 10) === val;
    }, 'vigenteDesde debe ser una fecha válida')
    .nullable()
    .optional(),
  idCuenta: z.number().int().positive().optional(),
  comprobanteUrl: z.string().max(2000000).refine((v) => v.length <= 500 || /^data:image\/(png|jpeg|webp);base64,/.test(v), 'El comprobante debe ser una imagen PNG, JPG o WebP').optional(),
  referenciaQr: z.string().trim().min(4).max(100).optional(),
  fechaPago: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'fechaPago debe tener formato YYYY-MM-DD')
    .refine((val) => {
      const d = new Date(`${val}T00:00:00.000Z`);
      return !isNaN(d.getTime()) && d.toISOString().slice(0, 10) === val;
    }, 'fechaPago debe ser una fecha válida')
    .optional(),
});

const aplicarAnticipoSchema = z.object({
  monto: z.number().positive().optional(),
});

const anularPagoSchema = z
  .object({
    motivo: z.string().trim().min(1, 'El motivo de anulación es obligatorio').optional(),
    motivoAnulacion: z.string().trim().min(1, 'El motivo de anulación es obligatorio').optional(),
  })
  .refine((data) => Boolean(data.motivo || data.motivoAnulacion), {
    message: 'El motivo de anulación es obligatorio',
    path: ['motivo'],
  });

const corregirPagoSchema = pagoSchema.extend({
  motivo: z.string().min(1, 'El motivo de corrección es obligatorio'),
});

export const reglaMoraSchema = z
  .object({
    tipoCalculo: z
      .preprocess((val) => (typeof val === 'string' ? val.toUpperCase() : val), z.enum(['PORCENTAJE', 'FIJO']))
      .optional(),
    tipo_calculo: z
      .preprocess((val) => (typeof val === 'string' ? val.toUpperCase() : val), z.enum(['PORCENTAJE', 'FIJO']))
      .optional(),
    tasaInteres: z
      .number()
      .min(0, 'La tasa de interés no puede ser negativa')
      .max(100, 'La tasa no puede exceder 100')
      .optional(),
    tasa_interes: z
      .number()
      .min(0, 'La tasa de interés no puede ser negativa')
      .max(100, 'La tasa no puede exceder 100')
      .optional(),
    montoFijo: z.number().min(0, 'El monto fijo no puede ser negativo').nullable().optional(),
    monto_fijo: z.number().min(0, 'El monto fijo no puede ser negativo').nullable().optional(),
    diaVencimiento: z
      .number()
      .int('Día inválido')
      .min(1, 'El día de vencimiento debe estar entre 1 y 31')
      .max(31, 'El día de vencimiento debe estar entre 1 y 31')
      .nullable()
      .optional(),
    dia_vencimiento: z
      .number()
      .int('Día inválido')
      .min(1, 'El día de vencimiento debe estar entre 1 y 31')
      .max(31, 'El día de vencimiento debe estar entre 1 y 31')
      .nullable()
      .optional(),
    diaGeneracion: z
      .number()
      .int('Día inválido')
      .min(1, 'El día de generación debe estar entre 1 y 31')
      .max(31, 'El día de generación debe estar entre 1 y 31')
      .nullable()
      .optional(),
    dia_generacion: z
      .number()
      .int('Día inválido')
      .min(1, 'El día de generación debe estar entre 1 y 31')
      .max(31, 'El día de generación debe estar entre 1 y 31')
      .nullable()
      .optional(),
    diasGracia: z.number().int().min(0, 'Los días de gracia no pueden ser negativos').optional().default(0),
    dias_gracia: z.number().int().min(0, 'Los días de gracia no pueden ser negativos').optional(),
  })
  .transform((val) => {
    const tipoCalculo = (val.tipoCalculo || val.tipo_calculo || 'PORCENTAJE') as 'PORCENTAJE' | 'FIJO';
    const tasaInteres = val.tasaInteres !== undefined ? val.tasaInteres : val.tasa_interes;
    const montoFijo = val.montoFijo !== undefined ? val.montoFijo : val.monto_fijo;
    const diaVencimiento = val.diaVencimiento !== undefined ? val.diaVencimiento : val.dia_vencimiento;
    const diaGeneracion = val.diaGeneracion !== undefined ? val.diaGeneracion : val.dia_generacion;
    const diasGracia = val.diasGracia !== undefined ? val.diasGracia : (val.dias_gracia ?? 0);
    return {
      tipoCalculo,
      tasaInteres,
      montoFijo: montoFijo !== undefined ? montoFijo : null,
      diaVencimiento: diaVencimiento !== undefined ? diaVencimiento : null,
      diaGeneracion: diaGeneracion !== undefined ? diaGeneracion : null,
      diasGracia,
    };
  })
  .superRefine((data, ctx) => {


    if (
      data.diaVencimiento !== null && data.diaVencimiento !== undefined &&
      data.diaGeneracion !== null && data.diaGeneracion !== undefined &&
      data.diaVencimiento < data.diaGeneracion
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['diaVencimiento'],
        message: 'El día de vencimiento no puede ser anterior al día de generación',
      });
    }


    if (data.tipoCalculo === 'FIJO') {
      if (data.montoFijo === null || data.montoFijo === undefined || data.montoFijo <= 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['montoFijo'],
          message: 'El tipo FIJO exige un monto_fijo mayor a cero',
        });
      }
    } else {
      if (data.tasaInteres === undefined || data.tasaInteres === null || data.tasaInteres <= 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['tasaInteres'],
          message: 'El tipo PORCENTAJE exige una tasa de interés mayor a cero',
        });
      }
    }
  });

// ── GET /api/v1/expensas ─────────────────────────────────────────────────────
// CA05: Listar expensas con filtros por estado, departamento y período
expensasRouter.get(
  '/',
  authorizeRoles('Administrador', 'Directorio'),
  async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { estado, idDepartamento, periodo, vencida, tipo, fecha, page = '1', limit = '50' } = req.query;
      const ahora = new Date();

      let fechaReferenciaStr = fechaYMDLaPaz(ahora);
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
        fechaReferenciaStr = fecha.trim();
      }

      const where: Record<string, unknown> = {};
      if (estado && estado !== 'Todos') where.estado = String(estado);
      if (idDepartamento) where.idDepartamento = parseInt(String(idDepartamento));
      if (periodo) where.periodo = new Date(String(periodo));
      if (vencida === 'true') {
        where.fechaVencimiento = { lt: ahora };
        where.saldoPendiente = { gt: 0 };
      }
      if (tipo && typeof tipo === 'string' && tipo.trim() !== '') {
        where.departamento = {
          tipo: {
            nombre: { equals: tipo.trim(), mode: 'insensitive' },
          },
        };
      }

      const pageNum = Math.max(1, parseInt(String(page)) || 1);
      const limitNum = Math.max(1, parseInt(String(limit)) || 50);
      const skip = (pageNum - 1) * limitNum;

      const orderBy: any =
        tipo && typeof tipo === 'string' && tipo.trim() !== ''
          ? [{ departamento: { tipo: { nombre: 'asc' } } }, { departamento: { numero: 'asc' } }]
          : [{ periodo: 'desc' }, { idDepartamento: 'asc' }];

      const [expensas, total, reglaActiva] = await Promise.all([
        prisma.expensa.findMany({
          where,
          skip,
          take: limitNum,
          orderBy,
          include: {
            departamento: {
              include: {
                propietario: { select: { idPersona: true, nombres: true, apellidos: true, ciNit: true, telefono: true } },
                tipo: true,
              },
            },
            pagos: {
              where: { anulado: false },
              orderBy: { fechaPago: 'desc' },
              include: { usuarioRegistro: { select: { nombreUsuario: true } } },
              omit: { comprobanteUrl: true },
            },
            aplicacionesAnticipos: {
              include: { pago: true },
            },
            extras: {
              where: { anulado: false },
              orderBy: { fechaRegistro: 'asc' },
              select: {
                idExtra: true,
                concepto: true,
                descripcion: true,
                monto: true,
              },
            },
            planCobro: { select: { modalidad: true, metodo: true, numCuotas: true, capitalPlan: true, idCuenta: true } },
            _count: { select: { pagos: true } },
          },
        }),
        prisma.expensa.count({ where }),
        prisma.reglaMora.findFirst({
          where: { activa: true },
          orderBy: { fechaCreacion: 'desc' },
        }),
      ]);

      const expensasConVencida = expensas.map((e) => {
        const formateada = formatearExpensaConConcepto(e, e.departamento?.tipo?.nombre);
        const extrasVigentes = (e.extras || []).map((x: any) => ({
          idExtra: x.idExtra,
          concepto: x.concepto,
          descripcion: x.descripcion ?? null,
          monto: Number(x.monto),
        }));
        const montoExtras = Math.round(extrasVigentes.reduce((acc: number, x: any) => acc + x.monto, 0) * 100) / 100;

        const capitalPendiente = calcularCapitalPendiente(e);
        const anticipoAplicado = Math.round(
          (e.aplicacionesAnticipos || [])
            .filter((a: any) => !a.pago || !a.pago.anulado)
            .reduce((acc: number, a: any) => acc + Number(a.monto || 0), 0) * 100
        ) / 100;
        let moraCalculada = 0;
        let mesesMora = 0;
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
          moraCalculada = resultadoMora.moraAcumulada;
          mesesMora = resultadoMora.mesesMora;
          totalAdeudado = resultadoMora.totalAdeudado;
        }

        let proximoCuotaNumero: number | null = null;
      let proximoCapital = capitalPendiente;
      let planCobro: Record<string, unknown> | null = null;
        if (e.planCobro) {
          let montoCuota: number | null = null;
          let montoUltimaCuota: number | null = null;
          if (e.planCobro.modalidad === 'CUOTAS' && e.planCobro.capitalPlan !== null && e.planCobro.numCuotas !== null) {
            try {
              const cuotas = calcularCuotasPlan(Number(e.planCobro.capitalPlan), e.planCobro.numCuotas);
              montoCuota = cuotas.montoCuota;
              montoUltimaCuota = cuotas.montoUltimaCuota;
            } catch {
              // datos del plan inválidos: se dejan los montos en null
            }
          }
          planCobro = {
            modalidad: e.planCobro.modalidad,
            metodo: e.planCobro.metodo,
            numCuotas: e.planCobro.numCuotas,
            capitalPlan: e.planCobro.capitalPlan !== null ? Number(e.planCobro.capitalPlan) : null,
            montoCuota,
            montoUltimaCuota,
            idCuenta: e.planCobro.idCuenta,
          };
        }

        return {
          ...formateada,
          montoExtras,
          extras: extrasVigentes,
          capitalPendiente,
          anticipoAplicado,
          moraCalculada,
          mesesMora,
          totalAdeudado,
          vencida: new Date(e.fechaVencimiento) < ahora && Number(e.saldoPendiente) > 0,
          estadoCobro: capitalPendiente <= 0 ? 'Pagado' : 'Pendiente',
          planCobro,
        };
      });

      res.json({
        data: expensasConVencida,
        meta: {
          total,
          page: pageNum,
          limit: limitNum,
          totalPages: Math.ceil(total / limitNum),
        },
      });
    } catch (err) {
      next(err);
    }
  }
);

// ── GET /api/v1/expensas/morosos ─────────────────────────────────────────────
// CA07: Listado de morosos y deudas vencidas por departamento
// Query param opcional: fechaCorte=YYYY-MM-DD  → muestra deuda acumulada HASTA ese mes inclusive
expensasRouter.get(
  '/morosos',
  authorizeRoles('Administrador', 'Directorio'),
  async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { fechaCorte } = req.query;
      let fechaLimite: Date | undefined;
      if (typeof fechaCorte === 'string' && fechaCorte.trim() !== '') {
        const corte = fechaCorte.trim();
        const d = new Date(`${corte}T23:59:59.999Z`);
        if (isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== corte) {
          res.status(400).json({ error: 'Validation Error', message: 'fechaCorte debe ser una fecha válida con formato YYYY-MM-DD' });
          return;
        }
        fechaLimite = d;
      }
      res.json(await obtenerListadoMorosos(fechaLimite));
    } catch (err) {
      next(err);
    }
  }
);

// ── GET /api/v1/expensas/estado-cuenta/:idDepartamento ───────────────────────
// CA08: Estado de cuenta completo y ordenado por departamento
expensasRouter.get(
  '/estado-cuenta/:idDepartamento',
  authorizeRoles('Administrador', 'Directorio', 'Copropietario'),
  async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const idDepartamento = parseInt(req.params.idDepartamento);
      if (isNaN(idDepartamento)) {
        res.status(400).json({ error: 'Bad Request', message: 'ID de departamento inválido' });
        return;
      }

      // Si el rol es Copropietario, solo puede consultar su departamento con asignación activa vigente (uq_ocupante_activo)
      const userRole = req.user?.rol?.toUpperCase();
      if (userRole === 'COPROPIETARIO') {
        let tieneAsignacionActiva = false;
        if (req.user?.idUsuario) {
          const usuario = await prisma.usuario.findUnique({
            where: { idUsuario: req.user.idUsuario },
            select: { idPersona: true },
          });

          if (usuario?.idPersona) {
            const ocupacionActiva = await prisma.ocupanteDepartamento.findFirst({
              where: {
                idDepartamento,
                idPersona: usuario.idPersona,
                fechaFin: null,
              },
            });

            if (ocupacionActiva) {
              tieneAsignacionActiva = true;
            }
          }
        }

        if (!tieneAsignacionActiva) {
          res.status(403).json({
            error: 'Forbidden',
            message: 'No tiene permisos para consultar el estado de cuenta de este departamento',
          });
          return;
        }
      }

      const departamento = await prisma.departamento.findUnique({
        where: { idDepartamento },
        include: { propietario: true, tipo: true },
      });

      if (!departamento) {
        res.status(404).json({ error: 'Not Found', message: 'Departamento no encontrado' });
        return;
      }

      // Consulta de ocupante actual activo
      const ocupacionActiva = await prisma.ocupanteDepartamento.findFirst({
        where: {
          idDepartamento,
          fechaFin: null,
        },
        include: { persona: true },
        orderBy: { fechaInicio: 'desc' },
      });

      // Query params opcionales para filtros
      const { periodo, desde, hasta, estado } = req.query as {
        periodo?: string;
        desde?: string;
        hasta?: string;
        estado?: string;
      };

      // Construcción dinámica de filtros para Expensas
      const expensaWhere: any = { idDepartamento };
      if (estado && typeof estado === 'string' && estado.trim() !== '' && estado.toLowerCase() !== 'todos') {
        expensaWhere.estado = { equals: estado.trim(), mode: 'insensitive' };
      }

      let periodoDateGte: Date | undefined;
      let periodoDateLte: Date | undefined;

      if (periodo && typeof periodo === 'string' && periodo.trim() !== '') {
        const pTrim = periodo.trim();
        if (/^\d{4}-\d{2}$/.test(pTrim)) {
          const [y, m] = pTrim.split('-').map(Number);
          periodoDateGte = new Date(Date.UTC(y, m - 1, 1, 0, 0, 0));
          periodoDateLte = new Date(Date.UTC(y, m, 0, 23, 59, 59, 999));
        } else {
          const parsed = new Date(pTrim);
          if (!isNaN(parsed.getTime())) {
            periodoDateGte = new Date(Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth(), 1, 0, 0, 0));
            periodoDateLte = new Date(Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth() + 1, 0, 23, 59, 59, 999));
          }
        }
      }

      if (desde && typeof desde === 'string' && desde.trim() !== '') {
        const d = new Date(desde.trim());
        if (!isNaN(d.getTime())) {
          periodoDateGte = periodoDateGte ? (d > periodoDateGte ? d : periodoDateGte) : d;
        }
      }

      if (hasta && typeof hasta === 'string' && hasta.trim() !== '') {
        const h = new Date(hasta.trim());
        if (!isNaN(h.getTime())) {
          // Si no tiene hora explícita, cubrir todo el día
          h.setUTCHours(23, 59, 59, 999);
          periodoDateLte = periodoDateLte ? (h < periodoDateLte ? h : periodoDateLte) : h;
        }
      }

      if (periodoDateGte || periodoDateLte) {
        expensaWhere.periodo = {};
        if (periodoDateGte) expensaWhere.periodo.gte = periodoDateGte;
        if (periodoDateLte) expensaWhere.periodo.lte = periodoDateLte;
      }

      // Construcción dinámica de filtros para Pagos
      const pagoWhere: any = { idDepartamento };
      if (periodoDateGte || periodoDateLte) {
        pagoWhere.fechaPago = {};
        if (periodoDateGte) pagoWhere.fechaPago.gte = periodoDateGte;
        if (periodoDateLte) pagoWhere.fechaPago.lte = periodoDateLte;
      }

      const [expensas, pagos, anticipos] = await Promise.all([
        prisma.expensa.findMany({
          where: expensaWhere,
          orderBy: { periodo: 'desc' },
          include: {
            pagos: { where: { anulado: false }, include: { pagador: true }, omit: { comprobanteUrl: true } },
            aplicacionesAnticipos: { include: { pago: true } },
          },
        }),
        // Devuelve pagos según filtro con pagador para trazabilidad completa
        prisma.pago.findMany({
          where: pagoWhere,
          orderBy: { fechaPago: 'desc' },
          include: {
            expensa: { select: { periodo: true, estado: true } },
            pagador: true,
          },
        }),
        prisma.pago.findMany({
          where: { idDepartamento, esAnticipado: true, anulado: false },
          include: { aplicacionesAnticipo: true, pagador: true },
          orderBy: { fechaPago: 'desc' },
        }),
      ]);

      const expensasConCapital = expensas.map((e) => {
        const conConcepto = formatearExpensaConConcepto(e, departamento.tipo?.nombre);
        return {
          ...conConcepto,
          capitalPendiente: calcularCapitalPendiente(e),
        };
      });

      const anticiposConSaldo = anticipos.map((ant) => {
        const totalAplicado = ant.aplicacionesAnticipo.reduce(
          (acc, ap) => acc + Number(ap.monto),
          0
        );
        const saldoDisponible = Math.max(0, Math.round((Number(ant.montoPagado) - totalAplicado) * 100) / 100);
        return {
          ...ant,
          totalAplicado,
          saldoDisponible,
        };
      });

      const anticiposDisponibles = anticiposConSaldo.filter((a) => a.saldoDisponible > 0);
      const totalAnticipos = anticiposConSaldo.reduce((acc, a) => acc + Number(a.montoPagado), 0);
      const totalAnticiposDisponibles = anticiposDisponibles.reduce((acc, a) => acc + a.saldoDisponible, 0);

      const totalObligaciones = expensasConCapital.reduce((acc, e) => acc + Number(e.monto), 0);
      // Solo pagos vigentes (no anulados) cuentan para el total pagado
      const totalPagado = pagos.filter((p) => !p.anulado).reduce((acc, p) => acc + Number(p.montoPagado), 0);
      const saldoPendienteTotal = expensasConCapital.reduce((acc, e) => acc + Number(e.saldoPendiente), 0);

      // Historial unificado cronológico (Línea de tiempo de movimientos financieros)
      const movimientos = [
        ...expensasConCapital.map((e) => ({
          id: `EXP-${e.idExpensa}`,
          idReferencia: e.idExpensa,
          tipo: 'OBLIGACION' as const,
          fecha: e.periodo,
          periodo: e.periodo,
          concepto: e.concepto,
          monto: Number(e.monto),
          debe: Number(e.monto),
          haber: 0,
          saldoPendiente: Number(e.saldoPendiente),
          vencimiento: e.fechaVencimiento,
          estado: e.estado,
          montoMora: Number(e.montoMora || 0),
          tasaInteresMora: Number(e.tasaInteresMora || 0),
          capitalPendiente: e.capitalPendiente,
        })),
        ...pagos.map((p) => ({
          id: `PAG-${p.idPago}`,
          idReferencia: p.idPago,
          tipo: p.esAnticipado ? ('ANTICIPO' as const) : ('PAGO' as const),
          fecha: p.fechaPago,
          periodo: p.expensa?.periodo || null,
          concepto: p.esAnticipado
            ? 'Pago Anticipado a Favor'
            : p.anulado
              ? `Pago Anulado: ${p.motivoAnulacion || 'Sin motivo'}`
              : `Pago de Expensa (${p.metodoPago || 'Efectivo'})`,
          monto: Number(p.montoPagado),
          debe: 0,
          haber: p.anulado ? 0 : Number(p.montoPagado),
          saldoPendiente: 0,
          metodo: p.metodoPago,
          anulado: p.anulado,
          fechaPago: p.fechaPago,
          pagador: p.pagador ? `${p.pagador.nombres} ${p.pagador.apellidos || ''}`.trim() : null,
          comprobanteUrl: p.comprobanteUrl,
        })),
      ].sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime());

      const sinMovimientos = expensas.length === 0 && pagos.length === 0;

      const departamentoCompleto = {
        ...departamento,
        ocupanteActual: ocupacionActiva
          ? {
            idOcupacion: ocupacionActiva.idOcupacion,
            tipoOcupante: ocupacionActiva.tipoOcupante,
            fechaInicio: ocupacionActiva.fechaInicio,
            persona: ocupacionActiva.persona
              ? {
                idPersona: ocupacionActiva.persona.idPersona,
                nombres: ocupacionActiva.persona.nombres,
                apellidos: ocupacionActiva.persona.apellidos,
                ciNit: ocupacionActiva.persona.ciNit,
                telefono: ocupacionActiva.persona.telefono,
                correo: ocupacionActiva.persona.correo,
              }
              : null,
          }
          : null,
      };

      res.json({
        departamento: departamentoCompleto,
        filtrosAplicados: {
          periodo: periodo || null,
          desde: desde || null,
          hasta: hasta || null,
          estado: estado || null,
        },
        sinMovimientos,
        resumen: {
          totalObligaciones,
          totalPagado,
          saldoPendienteTotal,
          totalAnticipos,
          totalAnticiposDisponibles,
          estadoGlobal:
            saldoPendienteTotal > 0
              ? expensas.some((e) => e.estado === 'Moroso')
                ? 'Moroso'
                : 'Deuda Pendiente'
              : 'Al Día',
        },
        movimientos,
        expensas: expensasConCapital,
        pagos,
        anticipos: anticiposConSaldo,
        anticiposDisponibles,
      });
    } catch (err) {
      next(err);
    }
  }
);

// ── GET /api/v1/expensas/reglas-mora ─────────────────────────────────────────
// CA09: Consultar regla de mora activa e historial completo
expensasRouter.get(
  '/reglas-mora',
  authorizeRoles('Administrador', 'Directorio'),
  async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const resultado = await obtenerReglasMora();
      res.json(resultado);
    } catch (err) {
      next(err);
    }
  }
);

// ── POST /api/v1/expensas/reglas-mora ────────────────────────────────────────
// CA09, CA10: Configurar nueva regla de mora activa (desactiva anterior de forma atómica y audita)
expensasRouter.post(
  '/reglas-mora',
  authorizeRoles('Administrador', 'Directorio'),
  async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const parsed = reglaMoraSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: 'Validation Error',
          message: 'Parámetros de regla de mora inválidos',
          details: parsed.error.flatten().fieldErrors,
        });
        return;
      }

      const { tipoCalculo, tasaInteres, montoFijo, diaVencimiento, diaGeneracion, diasGracia } = parsed.data;
      const nuevaRegla = await configurarReglaMora({
        tipoCalculo,
        tasaInteres,
        montoFijo,
        diaVencimiento,
        diaGeneracion,
        diasGracia,
        idUsuario: req.user?.idUsuario || null,
      });

      res.status(201).json({
        message: 'Regla de mora configurada exitosamente',
        regla: nuevaRegla,
      });
    } catch (err) {
      next(err);
    }
  }
);

// ── GET /api/v1/expensas/montos-tipo ─────────────────────────────────────────
// Lectura de tipos de departamento y sus montos de expensa configurados
expensasRouter.get(
  '/montos-tipo',
  authorizeRoles('Administrador', 'Directorio'),
  async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const tipos = await prisma.tipoDepartamento.findMany({
        orderBy: { idTipo: 'asc' },
      });
      res.json({
        data: tipos.map((t) => ({
          idTipo: t.idTipo,
          nombre: t.nombre,
          montoExpensa: Number(t.montoExpensa),
        })),
      });
    } catch (err) {
      next(err);
    }
  }
);

// ── PUT /api/v1/expensas/montos-tipo ─────────────────────────────────────────
// Actualización de montos de expensa por tipo con validación > 0 y auditoría CONFIGURAR_MONTO_EXPENSA
expensasRouter.put(
  '/montos-tipo',
  authorizeRoles('Administrador', 'Directorio'),
  async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      let items: Array<{ idTipo?: number; nombre?: string; monto: number }> = [];

      if (Array.isArray(req.body)) {
        items = req.body.map((item) => ({
          idTipo: item.idTipo,
          nombre: item.nombre,
          monto: Number(item.monto !== undefined ? item.monto : item.montoExpensa),
        }));
      } else if (req.body && Array.isArray(req.body.tipos)) {
        items = req.body.tipos.map((item: any) => ({
          idTipo: item.idTipo,
          nombre: item.nombre,
          monto: Number(item.monto !== undefined ? item.monto : item.montoExpensa),
        }));
      } else if (req.body && (req.body.idTipo !== undefined || req.body.nombre !== undefined)) {
        items = [
          {
            idTipo: req.body.idTipo,
            nombre: req.body.nombre,
            monto: Number(req.body.monto !== undefined ? req.body.monto : req.body.montoExpensa),
          },
        ];
      } else {
        res.status(400).json({
          error: 'Validation Error',
          message: 'Debe especificar al menos un tipo de departamento a actualizar (idTipo o nombre y monto)',
        });
        return;
      }

      if (items.length === 0) {
        res.status(400).json({
          error: 'Validation Error',
          message: 'La lista de tipos a actualizar está vacía',
        });
        return;
      }

      // Validar montos > 0
      for (const item of items) {
        if (item.monto === undefined || isNaN(item.monto) || item.monto <= 0) {
          res.status(400).json({
            error: 'Validation Error',
            message: 'El monto de la expensa debe ser mayor a cero',
          });
          return;
        }
        if (item.idTipo === undefined && !item.nombre) {
          res.status(400).json({
            error: 'Validation Error',
            message: 'Debe especificar idTipo o nombre para identificar el tipo',
          });
          return;
        }
      }

      // Actualizar en transacción con auditoría individual para cada tipo
      const actualizados = await prisma.$transaction(async (tx) => {
        const resultados: any[] = [];

        for (const item of items) {
          const tipoActual = await tx.tipoDepartamento.findFirst({
            where: item.idTipo !== undefined ? { idTipo: item.idTipo } : { nombre: item.nombre },
          });

          if (!tipoActual) {
            throw {
              statusCode: 404,
              code: 'NOT_FOUND',
              message: `Tipo de departamento ${item.idTipo || item.nombre} no encontrado`,
            };
          }

          const datosAnteriores = {
            idTipo: tipoActual.idTipo,
            nombre: tipoActual.nombre,
            montoExpensa: Number(tipoActual.montoExpensa),
          };

          const tipoNuevo = await tx.tipoDepartamento.update({
            where: { idTipo: tipoActual.idTipo },
            data: { montoExpensa: item.monto },
          });

          const datosNuevos = {
            idTipo: tipoNuevo.idTipo,
            nombre: tipoNuevo.nombre,
            montoExpensa: Number(tipoNuevo.montoExpensa),
          };

          await tx.auditoria.create({
            data: {
              tablaAfectada: 'tipos_departamento',
              idRegistro: String(tipoNuevo.idTipo),
              accion: 'CONFIGURAR_MONTO_EXPENSA',
              resultado: 'EXITO',
              datosAnteriores,
              datosNuevos,
              idUsuario: req.user?.idUsuario || null,
              fechaHora: new Date(),
            },
          });

          resultados.push(datosNuevos);
        }

        return resultados;
      }, { timeout: 30000, maxWait: 15000 });

      res.json({
        message: 'Montos de expensa por tipo actualizados exitosamente',
        actualizados,
      });
    } catch (err: any) {
      if (err.statusCode) {
        res.status(err.statusCode).json({
          error: err.code || 'Bad Request',
          message: err.message,
        });
        return;
      }
      next(err);
    }
  }
);

// ── GET /api/v1/expensas/:id ─────────────────────────────────────────────────
// CA05: Detalle de una expensa específica con sus pagos y saldos
expensasRouter.get(
  '/:id',
  authorizeRoles('Administrador', 'Directorio'),
  async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        res.status(400).json({ error: 'Bad Request', message: 'ID inválido' });
        return;
      }

      const expensa = await prisma.expensa.findUnique({
        where: { idExpensa: id },
        include: {
          departamento: {
            include: {
              propietario: { select: { nombres: true, apellidos: true, telefono: true, correo: true, ciNit: true } },
              tipo: true,
            },
          },
          pagos: {
            orderBy: { fechaPago: 'desc' },
            include: {
              usuarioRegistro: { select: { nombreUsuario: true } },
              cuentaBancaria: { select: { banco: true, numeroCuenta: true } },
            },
            omit: { comprobanteUrl: true },
          },
          aplicacionesAnticipos: {
            include: {
              pago: true,
            },
          },
        },
      });

      if (!expensa) {
        res.status(404).json({ error: 'Not Found', message: 'Expensa no encontrada' });
        return;
      }

      const ahora = new Date();
      const vencida = new Date(expensa.fechaVencimiento) < ahora && Number(expensa.saldoPendiente) > 0;

      const expensaFormateada = formatearExpensaConConcepto(
        expensa,
        expensa.departamento?.tipo?.nombre
      );

      res.json({
        ...expensaFormateada,
        vencida,
      });
    } catch (err) {
      next(err);
    }
  }
);

// ── POST /api/v1/expensas/:id/extras ─────────────────────────────────────────
// Registrar cargo extra en una expensa con recálculo de total/saldo y auditoría
expensasRouter.post(
  '/:id/extras',
  authorizeRoles('Administrador'),
  async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id) || id <= 0) {
        res.status(400).json({ error: 'Bad Request', message: 'ID de expensa inválido' });
        return;
      }

      const parsed = extraExpensaSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: 'Validation Error',
          message: 'Parámetros del cargo extra inválidos',
          details: parsed.error.flatten().fieldErrors,
        });
        return;
      }

      const { concepto, descripcion, monto } = parsed.data;
      const resultado = await crearExtraExpensa({
        idExpensa: id,
        concepto,
        descripcion,
        monto,
        idUsuario: req.user?.idUsuario || null,
      });

      res.status(201).json(resultado);
    } catch (err: any) {
      if (err.statusCode) {
        res.status(err.statusCode).json({
          error: err.code || 'Error',
          message: err.message,
        });
        return;
      }
      next(err);
    }
  }
);

// ── GET /api/v1/expensas/:id/recibo ──────────────────────────────────────────
// Recibo consolidado de una expensa con todos sus pagos reales y totales
expensasRouter.get(
  '/:id/recibo',
  authorizeRoles('Administrador', 'Directorio'),
  async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id) || id <= 0) {
        res.status(400).json({ error: 'Bad Request', message: 'ID inválido' });
        return;
      }

      const { fecha } = req.query;
      let fechaReferencia = fechaYMDLaPaz(new Date());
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

      if (!expensa) {
        res.status(404).json({ error: 'Not Found', message: 'Expensa no encontrada' });
        return;
      }

      const round2 = (n: number): number => Math.round(n * 100) / 100;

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

      let proximoCuotaNumero: number | null = null;
      let proximoCapital = capitalPendiente;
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
          const siguiente = Math.min(nCuotas, cuotasPagadas + 1);
          proximoCuotaNumero = siguiente;
          proximoCapital = siguiente >= nCuotas ? capitalPendiente : Math.min(montoCuota, capitalPendiente);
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

      let moraAsociada = moraCalculada;
      if (capitalPendiente > 0 && proximoCapital < capitalPendiente) {
        moraAsociada = round2((moraCalculada * proximoCapital) / capitalPendiente);
      }
      const proximoPago =
        capitalPendiente > 0
          ? {
              cuotaNumero: proximoCuotaNumero,
              montoCapital: round2(proximoCapital),
              moraAsociada: round2(moraAsociada),
              total: round2(proximoCapital + moraAsociada),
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
      next(err);
    }
  }
);

// ── GET /api/v1/expensas/:id/mora ────────────────────────────────────────────
// Consulta de cálculo y proyección analítica de mora en tiempo real para una expensa
expensasRouter.get(
  '/:id/mora',
  authorizeRoles('Administrador', 'Directorio'),
  async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id) || id <= 0) {
        res.status(400).json({ error: 'Bad Request', message: 'ID de expensa inválido' });
        return;
      }

      const { fecha, meses } = req.query;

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
      }

      let mesesNum: number | undefined = undefined;
      if (meses !== undefined) {
        mesesNum = parseInt(String(meses), 10);
        if (isNaN(mesesNum) || mesesNum < 0 || String(meses).trim() !== String(mesesNum)) {
          res.status(400).json({
            error: 'Bad Request',
            message: 'Parámetro meses inválido. Debe ser un entero positivo o cero.',
          });
          return;
        }
        if (mesesNum > 24) {
          mesesNum = 24;
        }
      }

      const resultado = await consultarMoraExpensa({
        idExpensa: id,
        fecha: typeof fecha === 'string' ? fecha.trim() : undefined,
        meses: mesesNum,
      });

      res.status(200).json(resultado);
    } catch (err: any) {
      if (err.statusCode) {
        res.status(err.statusCode).json({
          error: err.code || 'Error',
          message: err.message,
        });
        return;
      }
      next(err);
    }
  }
);

// ── GET /api/v1/expensas/:id/extras ──────────────────────────────────────────
// Consultar todos los cargos extras (vigentes y anulados) de una expensa
expensasRouter.get(
  '/:id/extras',
  authorizeRoles('Administrador', 'Directorio'),
  async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id) || id <= 0) {
        res.status(400).json({ error: 'Bad Request', message: 'ID de expensa inválido' });
        return;
      }

      const resultado = await obtenerExtrasExpensa(id);
      res.status(200).json(resultado);
    } catch (err: any) {
      if (err.statusCode) {
        res.status(err.statusCode).json({
          error: err.code || 'Error',
          message: err.message,
        });
        return;
      }
      next(err);
    }
  }
);

// ── PUT /api/v1/expensas/:id ─────────────────────────────────────────────────
// Edición directa de montos individuales de una expensa (montoBase, montoAgua, fechaVencimiento)
expensasRouter.put(
  '/:id',
  authorizeRoles('Administrador', 'Directorio'),
  async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id) || id <= 0) {
        res.status(400).json({ error: 'Bad Request', message: 'ID de expensa inválido' });
        return;
      }

      const existente = await prisma.expensa.findUnique({
        where: { idExpensa: id },
        include: { extras: true, departamento: true },
      });

      if (!existente) {
        res.status(404).json({ error: 'Not Found', message: 'Expensa no encontrada' });
        return;
      }

      const { montoBase, montoAgua, fechaVencimiento } = req.body;

      const baseFinal = montoBase !== undefined ? Number(montoBase) : Number(existente.montoBase || 0);
      const aguaFinal = montoAgua !== undefined ? Number(montoAgua) : Number(existente.montoAgua || 0);
      const totalFinal = calcularMontoTotalExpensa(baseFinal, aguaFinal, existente.extras);

      const expensaActualizada = await prisma.$transaction(async (tx) => {
        await tx.expensa.update({
          where: { idExpensa: id },
          data: {
            monto: totalFinal,
            montoBase: baseFinal,
            montoAgua: aguaFinal,
            ...(fechaVencimiento ? { fechaVencimiento: new Date(fechaVencimiento) } : {}),
          },
        });
        await recalcularSaldoExpensa(tx, id);
        return await tx.expensa.findUnique({
          where: { idExpensa: id },
          include: { departamento: true, extras: true },
        });
      });

      await registrarAuditoria(
        req,
        'ACTUALIZAR_EXPENSA',
        'expensas',
        id.toString(),
        existente,
        expensaActualizada
      );

      res.status(200).json({
        message: 'Expensa actualizada exitosamente',
        data: expensaActualizada,
      });
    } catch (err) {
      next(err);
    }
  }
);

// ── DELETE /api/v1/expensas/:id/extras/:idExtra ──────────────────────────────
// Anular un cargo extra (soft-delete anulado=true) con recálculo de total/saldo y auditoría
expensasRouter.delete(
  '/:id/extras/:idExtra',
  authorizeRoles('Administrador'),
  async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = parseInt(req.params.id);
      const idExtra = parseInt(req.params.idExtra);
      if (isNaN(id) || id <= 0 || isNaN(idExtra) || idExtra <= 0) {
        res.status(400).json({ error: 'Bad Request', message: 'IDs de expensa o extra inválidos' });
        return;
      }

      const resultado = await anularExtraExpensa(id, idExtra, req.user?.idUsuario || null);
      res.status(200).json(resultado);
    } catch (err: any) {
      if (err.statusCode) {
        res.status(err.statusCode).json({
          error: err.code || 'Error',
          message: err.message,
        });
        return;
      }
      next(err);
    }
  }
);

// ── POST /api/v1/expensas/generar-masivo ─────────────────────────────────────
// CA1, CA2, CA10: Generación masiva de expensas con reglas de exclusión y auditoría
expensasRouter.post(
  '/generar-masivo',
  authorizeRoles('Administrador', 'Directorio'),
  async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const parsed = generarMasivoSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: 'Validation Error',
          message: 'Parámetros de generación masiva inválidos',
          details: parsed.error.flatten().fieldErrors,
        });
        return;
      }

      const { periodo, fechaVencimiento, montoBase, tasaInteresMora, excluirDepartamentos, idDepartamentos } = parsed.data;
      // Normalizar periodo al primer día del mes en formato UTC para evitar discrepancias de zona horaria
      const [pYear, pMonth] = periodo.split('-');
      const periodoNormalizado = `${pYear}-${pMonth}-01`;
      const periodoDate = new Date(`${periodoNormalizado}T00:00:00.000Z`);
      const vencimientoDate = new Date(`${fechaVencimiento}T00:00:00.000Z`);

      // CA2: Obtener unidades aplicables (excluir departamentos especificados o filtrar por idDepartamentos)
      const { generadas, excepciones, advertencias } = await prisma.$transaction(async (tx) => {
        const whereClause: any = {};
        if (excluirDepartamentos && excluirDepartamentos.length > 0) {
          whereClause.idDepartamento = { notIn: excluirDepartamentos };
        }
        if (idDepartamentos && idDepartamentos.length > 0) {
          whereClause.idDepartamento = {
            ...(whereClause.idDepartamento || {}),
            in: idDepartamentos,
          };
        }

        const departamentos = await tx.departamento.findMany({
          where: whereClause,
          include: {
            tipo: true,
          },
        });

        // Consultar expensas existentes para el período en una sola consulta
        const expensasExistentes = await tx.expensa.findMany({
          where: { periodo: periodoDate },
          select: { idDepartamento: true },
        });
        const deptosConExpensa = new Set(expensasExistentes.map((e) => e.idDepartamento));

        // Consultar montos de agua existentes para el período en una sola consulta
        const montosExistentes = await tx.montoAgua.findMany({
          where: { periodo: periodoDate },
          select: { idDepartamento: true, montoAgua: true },
        });
        const montosMap = new Map<number, number>(
          montosExistentes.map((m) => [m.idDepartamento, Number(m.montoAgua)])
        );

        // Copiar tasa de la regla activa a expensas.tasa_interes_mora
        const reglaActiva = await tx.reglaMora.findFirst({
          where: { activa: true },
          orderBy: { fechaCreacion: 'desc' },
        });
        const tasaAplicar = tasaInteresMora !== undefined ? tasaInteresMora : (reglaActiva ? Number(reglaActiva.tasaInteres) : 0);

        // CA4: fecha de vencimiento = dia_vencimiento del período (tope: último día del mes); sin regla, comportamiento actual
        const vencimientoDateFinal = calcularFechaVencimientoPeriodo(
          periodo,
          reglaActiva?.diaVencimiento,
          fechaVencimiento
        );

        const generadasArr: any[] = [];
        const excepcionesArr: any[] = [];
        const advertenciasArr: any[] = [];

        for (const depto of departamentos) {
          // Si el departamento no tiene tipo asignado, va a excepciones
          if (!depto.tipo) {
            excepcionesArr.push({
              idDepartamento: depto.idDepartamento,
              numero: depto.numero,
              motivo: 'El departamento no tiene un tipo asignado en tipos_departamento',
            });
            continue;
          }

          // Verificar si ya existe expensa para el departamento en este período
          if (deptosConExpensa.has(depto.idDepartamento)) {
            excepcionesArr.push({
              idDepartamento: depto.idDepartamento,
              numero: depto.numero,
              motivo: 'Expensa ya fue generada previamente para este período',
            });
            continue;
          }

          // Monto base del tipo de departamento y monto de agua si tiene monto registrado
          const montoBase = Number(depto.tipo.montoExpensa);
          const montoAguaRegistrado = montosMap.get(depto.idDepartamento);
          let montoAgua = 0;
          if (montoAguaRegistrado !== undefined) {
            montoAgua = montoAguaRegistrado;
          } else {
            advertenciasArr.push({
              idDepartamento: depto.idDepartamento,
              numero: depto.numero,
              advertencia: 'Sin monto de agua registrado para el período; se emitió únicamente con monto base',
            });
          }

          const montoTotal = calcularMontoTotalExpensa(montoBase, montoAgua, []);

          const nuevaExpensa = await tx.expensa.create({
            data: {
              idDepartamento: depto.idDepartamento,
              periodo: periodoDate,
              montoBase: montoBase,
              montoAgua: montoAgua,
              monto: montoTotal,
              saldoPendiente: montoTotal,
              tasaInteresMora: tasaAplicar,
              fechaVencimiento: vencimientoDateFinal,
              estado: 'Pendiente',
            },
          });

          // Aplicación automática FIFO de anticipos disponibles en la misma transacción
          const expensaConAnticipos = await aplicarAnticiposFIFO(tx, nuevaExpensa, req.user?.idUsuario);
          const expensaFormateada = formatearExpensaConConcepto(
            expensaConAnticipos,
            depto.tipo.nombre
          );
          generadasArr.push(expensaFormateada);
        }

        // Auditoría dentro de la misma transacción
        await auditoriaService.registrarEvento({
          tablaAfectada: 'expensas',
          idRegistro: `PERIODO-${periodo}`,
          accion: 'GENERACION_MASIVA_EXPENSAS',
          resultado: 'EXITO',
          datosNuevos: {
            periodo,
            generadasCount: generadasArr.length,
            excepcionesCount: excepcionesArr.length,
            advertenciasCount: advertenciasArr.length,
          },
          idUsuario: req.user?.idUsuario || null,
          tx,
        });

        return { generadas: generadasArr, excepciones: excepcionesArr, advertencias: advertenciasArr };
      }, { timeout: 120000, maxWait: 30000 });

      res.status(201).json({
        message: `Se generaron ${generadas.length} expensas para el período ${periodo}`,
        generadasCount: generadas.length,
        excepcionesCount: excepciones.length,
        advertenciasCount: advertencias.length,
        excepciones,
        advertencias,
      });
    } catch (err) {
      next(err);
    }
  }
);

// ── POST /api/v1/expensas/calcular-mora ──────────────────────────────────────
// CA6, CA09, CA10: Cálculo idempotente de mora sobre expensas vencidas con auditoría transaccional
expensasRouter.post(
  '/calcular-mora',
  authorizeRoles('Administrador', 'Directorio'),
  async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const idDepartamentos = Array.isArray(req.body?.idDepartamentos)
        ? req.body.idDepartamentos.map(Number).filter((n: number) => !isNaN(n))
        : undefined;

      const resultado = await ejecutarCalculoMora({
        idUsuario: req.user?.idUsuario || null,
        origen: 'MANUAL',
        idDepartamentos: idDepartamentos && idDepartamentos.length > 0 ? idDepartamentos : undefined,
      });

      res.json({
        message: resultado.mensaje,
        actualizadasCount: resultado.actualizadasCount,
      });
    } catch (err: any) {
      if (err.statusCode) {
        res.status(err.statusCode).json({
          error: err.code || 'Bad Request',
          code: err.code,
          message: err.message,
        });
        return;
      }
      next(err);
    }
  }
);

// ── POST /api/v1/expensas ────────────────────────────────────────────────────
// CA1, CA10: Crear expensa individual con aplicación automática FIFO de anticipos
expensasRouter.post(
  '/',
  authorizeRoles('Administrador', 'Directorio'),
  async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = expensaSchema.safeParse(req.body);
      if (!result.success) {
        res.status(400).json({
          error: 'Validation Error',
          message: 'Datos inválidos',
          details: result.error.flatten().fieldErrors,
        });
        return;
      }

      const {
        idDepartamento,
        periodo,
        monto,
        montoBase: inputMontoBase,
        montoAgua: inputMontoAgua,
        tasaInteresMora,
        fechaVencimiento,
        actualizarSiExiste,
      } = result.data;
      const [pYear, pMonth] = periodo.split('-');
      const periodoNormalizado = `${pYear}-${pMonth}-01`;
      const periodoDate = new Date(`${periodoNormalizado}T00:00:00.000Z`);
      const vencimientoDate = fechaVencimiento ? new Date(`${fechaVencimiento}T00:00:00.000Z`) : undefined;

      // Verificar si ya existe expensa para este departamento en este período
      const existente = await prisma.expensa.findFirst({
        where: {
          idDepartamento,
          periodo: periodoDate,
        },
        include: {
          departamento: { select: { numero: true } },
          extras: true,
        },
      });

      if (existente) {
        if (actualizarSiExiste) {
          const baseFinal =
            inputMontoBase !== undefined ? Number(inputMontoBase) : Number(existente.montoBase || 0);
          const aguaFinal =
            inputMontoAgua !== undefined ? Number(inputMontoAgua) : Number(existente.montoAgua || 0);
          // Nota de compatibilidad: se preserva la lógica de extras vigentes sumándolos al total
          const totalFinal = calcularMontoTotalExpensa(baseFinal, aguaFinal, existente.extras);

          const updated = await prisma.$transaction(async (tx) => {
            await tx.expensa.update({
              where: { idExpensa: existente.idExpensa },
              data: {
                montoBase: baseFinal,
                montoAgua: aguaFinal,
                monto: totalFinal,
                fechaVencimiento: vencimientoDate || existente.fechaVencimiento,
              },
            });
            await recalcularSaldoExpensa(tx, existente.idExpensa);
            return await tx.expensa.findUniqueOrThrow({
              where: { idExpensa: existente.idExpensa },
              include: {
                departamento: { select: { numero: true } },
              },
            });
          });

          await auditoriaService.registrarEvento({
            tablaAfectada: 'expensas',
            idRegistro: String(updated.idExpensa),
            accion: 'ACTUALIZAR_EXPENSA_INDIVIDUAL',
            resultado: 'EXITO',
            datosAnteriores: existente,
            datosNuevos: updated,
            idUsuario: req.user?.idUsuario || null,
          });

          res.status(200).json({
            ...formatearExpensaConConcepto(updated),
            message: `Expensa individual de Dpto ${existente.departamento.numero} actualizada exitosamente (Base Bs. ${baseFinal}, Agua Bs. ${aguaFinal}, Total Bs. ${totalFinal}).`,
          });
          return;
        }

        res.status(409).json({
          error: 'Conflict',
          message: `Ya existe una expensa registrada para el departamento en el período ${pYear}-${pMonth}. Active la opción "Actualizar expensa existente" para modificarla o seleccione otro período.`,
          idExpensaExistente: existente.idExpensa,
        });
        return;
      }

      const { expensaFinal, advertencias } = await prisma.$transaction(async (tx) => {
        // Copiar tasa de la regla activa a expensas.tasa_interes_mora si no se especifica explícitamente
        const reglaActiva = await tx.reglaMora.findFirst({
          where: { activa: true },
          orderBy: { fechaCreacion: 'desc' },
        });
        const tasaAplicar = tasaInteresMora !== undefined ? tasaInteresMora : (reglaActiva ? Number(reglaActiva.tasaInteres) : 0);
        const vencimientoDateFinal = calcularFechaVencimientoPeriodo(
          periodo,
          reglaActiva?.diaVencimiento,
          fechaVencimiento
        );

        // Obtener departamento y su tipo
        const depto = await tx.departamento.findUnique({
          where: { idDepartamento },
          include: { tipo: true },
        });

        // Buscar monto de agua para el período
        const montoReg = await tx.montoAgua.findFirst({
          where: { idDepartamento, periodo: periodoDate },
        });

        const advertenciasArr: string[] = [];
        let montoAgua = 0;
        if (inputMontoAgua !== undefined) {
          montoAgua = Number(inputMontoAgua);
        } else if (montoReg) {
          montoAgua = Number(montoReg.montoAgua);
        } else {
          advertenciasArr.push('Sin monto de agua registrado para el período; se emitió únicamente con monto base');
        }

        // Monto base: del input si se proporciona, sino del tipo si existe, o monto directo
        let montoBase = 0;
        if (inputMontoBase !== undefined) {
          montoBase = Number(inputMontoBase);
        } else if (depto?.tipo) {
          montoBase = Number(depto.tipo.montoExpensa);
        } else if (monto !== undefined) {
          montoBase = Number(monto);
        }

        // Monto total = monto_base + monto_agua (+ extras)
        let montoTotal: number;
        if (inputMontoBase !== undefined || depto?.tipo) {
          montoTotal = calcularMontoTotalExpensa(montoBase, montoAgua, []);
        } else if (monto !== undefined) {
          montoTotal = (montoReg || inputMontoAgua !== undefined)
            ? calcularMontoTotalExpensa(monto, montoAgua, [])
            : Number(monto);
        } else {
          montoTotal = calcularMontoTotalExpensa(montoBase, montoAgua, []);
        }

        const expensaCreada = await tx.expensa.create({
          data: {
            idDepartamento,
            periodo: periodoDate,
            montoBase,
            montoAgua,
            monto: montoTotal,
            tasaInteresMora: tasaAplicar,
            fechaVencimiento: vencimientoDateFinal,
            saldoPendiente: montoTotal,
            estado: 'Pendiente',
          },
          include: {
            departamento: { select: { numero: true } },
          },
        });

        // Aplicación automática FIFO de anticipos en la misma transacción
        const expensaProcesada = await aplicarAnticiposFIFO(tx, expensaCreada, req.user?.idUsuario);

        // CA10: Auditoría
        await auditoriaService.registrarEvento({
          tablaAfectada: 'expensas',
          idRegistro: String(expensaProcesada.idExpensa),
          accion: 'CREAR_EXPENSA',
          resultado: 'EXITO',
          datosNuevos: expensaProcesada,
          idUsuario: req.user?.idUsuario || null,
          tx,
        });

        const expensaFormateada = formatearExpensaConConcepto(
          expensaProcesada,
          depto?.tipo?.nombre
        );

        return { expensaFinal: expensaFormateada, advertencias: advertenciasArr };
      }, { timeout: 30000, maxWait: 15000 });

      res.status(201).json({
        ...expensaFinal,
        advertencias,
      });
    } catch (err: any) {
      if (err.code === 'P2002') {
        res.status(409).json({
          error: 'Conflict',
          message: 'Ya existe una expensa registrada para el departamento en este período',
        });
        return;
      }
      next(err);
    }
  }
);

class ErrorNegocio extends Error {
  statusCode: number;
  constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
    Object.setPrototypeOf(this, ErrorNegocio.prototype);
  }
}

// Helper para registrar el ingreso contable y su destino (banco / caja)
export async function registrarIngresoContableDePago(
  tx: Prisma.TransactionClient,
  params: {
    idPago: number;
    montoTotal: number;
    fechaPago: Date;
    concepto: string;
    idCuenta?: number | null;
    metodoPago?: string | null;
    referenciaQr?: string | null;
    comprobanteUrl?: string | null;
    pagadorNombre?: string | null;
    idUsuario?: number | null;
  }
) {
  let catExpensa = await tx.categoriaMovimiento.findFirst({
    where: {
      tipo: 'Ingreso',
      nombre: { contains: 'Expensa', mode: 'insensitive' },
    },
  });
  if (!catExpensa) {
    catExpensa = await tx.categoriaMovimiento.findFirst({
      where: { tipo: 'Ingreso' },
    });
  }
  if (!catExpensa) {
    catExpensa = await tx.categoriaMovimiento.findFirst();
  }
  if (!catExpensa) {
    throw new ErrorNegocio(422, 'No existe la categoría de ingreso requerida');
  }

  const mov = await tx.movimiento.create({
    data: {
      tipo: 'Ingreso',
      idCategoria: catExpensa.idCategoria,
      monto: params.montoTotal,
      descripcion: params.concepto,
      fecha: params.fechaPago,
      comprobanteUrl: params.comprobanteUrl || null,
      tercero: params.pagadorNombre || null,
      nroFactura: params.referenciaQr || null,
      metodoPago: params.metodoPago || (params.idCuenta ? 'Transferencia' : 'Efectivo'),
      idUsuarioRegistro: params.idUsuario || null,
      idPago: params.idPago,
      anulado: false,
    },
  });

  await auditoriaService.registrarEvento({
    tablaAfectada: 'movimientos',
    idRegistro: mov.idMovimiento.toString(),
    accion: 'CREAR_MOVIMIENTO',
    resultado: 'EXITO',
    datosNuevos: mov,
    idUsuario: params.idUsuario || null,
    tx,
  });

  if (params.idCuenta) {
    await tx.movimientoBancario.create({
      data: {
        idCuenta: params.idCuenta,
        idMovimiento: mov.idMovimiento,
        monto: params.montoTotal,
        tipo: 'Deposito',
        fecha: params.fechaPago,
        concepto: params.concepto,
        referencia: params.referenciaQr || null,
        idUsuarioRegistro: params.idUsuario || null,
      },
    });
  }

  return mov;
}

// ── POST /api/v1/expensas/:id/pagos ──────────────────────────────────────────
// CA03, CA04, CA10: Registrar pago (o anticipo si idExpensa es null) con auditoría
expensasRouter.post(
  '/:id/pagos',
  authorizeRoles('Administrador', 'Directorio'),
  async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      // RN10: idPersonaPagador es obligatorio (422 si falta o la persona no existe, también en anticipos)
      const rawPagador = req.body?.idPersonaPagador;
      if (rawPagador === undefined || rawPagador === null || !Number.isInteger(Number(rawPagador)) || Number(rawPagador) <= 0) {
        res.status(422).json({
          error: 'Unprocessable Entity',
          message: 'El idPersonaPagador es obligatorio y debe ser un número entero positivo',
        });
        return;
      }

      const idPersonaPagador = Number(rawPagador);
      const personaExiste = await prisma.persona.findUnique({
        where: { idPersona: idPersonaPagador },
      });

      if (!personaExiste) {
        res.status(422).json({
          error: 'Unprocessable Entity',
          message: `La persona pagadora con ID ${idPersonaPagador} no existe`,
        });
        return;
      }

      const result = pagoSchema.safeParse(req.body);
      if (!result.success) {
        res.status(400).json({
          error: 'Validation Error',
          message: 'Datos inválidos',
          details: result.error.flatten().fieldErrors,
        });
        return;
      }
      const { montoPagado, interesPagado, metodoPago, esAnticipado, vigenteDesde, idCuenta, comprobanteUrl, referenciaQr, idExpensa, idDepartamento: idDeptoBody } = result.data;
      // Fecha de pago opcional: se combina con la hora actual de La Paz (UTC-4 fijo, sin horario de verano)
      let fechaPagoDate: Date | undefined;
      if (result.data.fechaPago && result.data.fechaPago !== fechaYMDLaPaz(new Date())) {
        const horaLaPaz = new Date().toLocaleTimeString('en-GB', { timeZone: 'America/La_Paz', hourCycle: 'h23' });
        fechaPagoDate = new Date(`${result.data.fechaPago}T${horaLaPaz}-04:00`);
      }
      let vigenteDesdeDate: Date | null = null;
      if (esAnticipado) {
        const primerDiaMesActualStr = `${fechaYMDLaPaz(new Date()).slice(0, 7)}-01`;
        const vigenteDesdeStr = vigenteDesde || primerDiaMesActualStr;
        if (vigenteDesdeStr < primerDiaMesActualStr) {
          res.status(400).json({
            error: 'Validation Error',
            message: 'La vigencia del anticipo no puede ser anterior al mes actual',
          });
          return;
        }
        vigenteDesdeDate = new Date(`${vigenteDesdeStr}T00:00:00.000Z`);
      }
      const paramId = req.params.id;
      const parsedId = parseInt(paramId);

      // Resolución de cuenta: si metodoPago es 'QR' y el body no trae idCuenta, tomarla de configuracion_global 'qr_cobro_id_cuenta'
      let finalIdCuenta = idCuenta || null;
      if (metodoPago === 'QR' && !finalIdCuenta) {
        const confCuenta = await prisma.configuracionGlobal.findUnique({
          where: { clave: 'qr_cobro_id_cuenta' },
        });
        const idC = confCuenta?.valor ? parseInt(confCuenta.valor, 10) : null;
        if (!idC || !Number.isInteger(idC) || idC <= 0) {
          res.status(400).json({
            error: 'Bad Request',
            message: 'Falta configurar la cuenta que recibe el QR',
          });
          return;
        }
        finalIdCuenta = idC;
      }

      if (finalIdCuenta) {
        const cuentaExiste = await prisma.cuentaBancaria.findUnique({ where: { idCuenta: finalIdCuenta } });
        if (!cuentaExiste) {
          res.status(400).json({
            error: 'Bad Request',
            message: 'La cuenta seleccionada no existe',
          });
          return;
        }
      }

      // Validación de comprobante QR duplicado (punto 3)
      if (referenciaQr && referenciaQr.trim().length > 0) {
        const refLimpia = referenciaQr.trim();
        const pagoExistenteRef = await prisma.pago.findFirst({
          where: {
            referenciaQr: refLimpia,
            anulado: false,
          },
        });
        if (pagoExistenteRef) {
          res.status(409).json({
            error: 'Conflict',
            code: 'REFERENCIA_QR_DUPLICADA',
            message: 'Ese N.º de comprobante ya fue registrado',
          });
          return;
        }
      }

      const pagadorNombre = `${personaExiste.nombres} ${personaExiste.apellidos}`.trim();
      const montoTotal = Number((Number(montoPagado) + Number(interesPagado ?? 0)).toFixed(2));

      // Si idExpensa en el body es explícitamente null o la ruta se invoca para registrar anticipo sin expensa
      const esAnticipoSinExpensa = idExpensa === null || (paramId === 'anticipo' && idExpensa === undefined);

      if (esAnticipoSinExpensa) {
        if (!esAnticipado) {
          res.status(400).json({
            error: 'Validation Error',
            message: 'esAnticipado debe ser true cuando idExpensa es null',
          });
          return;
        }

        let targetDepartamentoId = idDeptoBody;
        if (!targetDepartamentoId && !isNaN(parsedId) && parsedId > 0) {
          const exp = await prisma.expensa.findUnique({ where: { idExpensa: parsedId } });
          if (exp) {
            targetDepartamentoId = exp.idDepartamento;
          } else {
            const depto = await prisma.departamento.findUnique({ where: { idDepartamento: parsedId } });
            if (depto) targetDepartamentoId = depto.idDepartamento;
          }
        }

        if (!targetDepartamentoId) {
          res.status(400).json({
            error: 'Validation Error',
            message: 'idDepartamento es requerido para registrar un anticipo sin expensa',
          });
          return;
        }

        const depto = await prisma.departamento.findUnique({ where: { idDepartamento: targetDepartamentoId } });
        const deptoNum = depto?.numero || String(targetDepartamentoId);
        const concepto = `Cobro anticipo expensa Dpto ${deptoNum}`;

        const pagoAnticipado = await prisma.$transaction(async (tx) => {
          let idMovimientoCaja: number | null = null;
          if (!finalIdCuenta && metodoPago === 'Efectivo') {
            const nuevoCaja = await tx.caja.create({
              data: {
                tipo: 'Ingreso',
                monto: montoTotal,
                concepto,
                fecha: new Date(),
                idUsuarioRegistro: req.user?.idUsuario || null,
                anulado: false,
              },
            });
            idMovimientoCaja = nuevoCaja.idMovimientoCaja;
          }

          const pago = await tx.pago.create({
            data: {
              idExpensa: null,
              idDepartamento: targetDepartamentoId,
              idPersonaPagador,
              montoPagado,
              interesPagado: interesPagado ?? 0,
              metodoPago: metodoPago || 'Efectivo',
              esAnticipado: true,
              vigenteDesde: vigenteDesdeDate,
              referenciaQr: referenciaQr?.trim() || null,
              idCuenta: finalIdCuenta || null,
              idMovimientoCaja,
              comprobanteUrl: comprobanteUrl || null,
              idUsuarioRegistro: req.user?.idUsuario || null,
            },
          });

          await auditoriaService.registrarEvento({
            tablaAfectada: 'pagos',
            idRegistro: String(pago.idPago),
            accion: 'REGISTRO_ANTICIPO',
            resultado: 'EXITO',
            datosNuevos: { pago },
            idUsuario: req.user?.idUsuario || null,
            tx,
          });

          await registrarIngresoContableDePago(tx, {
            idPago: pago.idPago,
            montoTotal,
            fechaPago: pago.fechaPago,
            concepto,
            idCuenta: finalIdCuenta || null,
            metodoPago: metodoPago || 'Efectivo',
            referenciaQr: referenciaQr?.trim() || null,
            comprobanteUrl: comprobanteUrl || null,
            pagadorNombre,
            idUsuario: req.user?.idUsuario || null,
          });

          return pago;
        }, { timeout: 30000, maxWait: 15000 });

        res.status(201).json({
          message: 'Pago anticipado registrado exitosamente sin asignar a expensa',
          pago: pagoAnticipado,
        });
        return;
      }

      // Flujo normal de pago sobre una expensa existente
      const expensaId = idExpensa !== undefined && idExpensa !== null ? idExpensa : parsedId;
      if (isNaN(expensaId) || expensaId <= 0) {
        res.status(400).json({ error: 'Bad Request', message: 'ID de expensa inválido' });
        return;
      }

      const expensa = await prisma.expensa.findUnique({
        where: { idExpensa: expensaId },
        include: { departamento: true },
      });
      if (!expensa) {
        res.status(404).json({ error: 'Not Found', message: 'Expensa no encontrada' });
        return;
      }

      if (montoPagado <= 0) {
        res.status(422).json({
          error: 'Unprocessable Entity',
          message: 'El monto pagado debe ser mayor a cero',
        });
        return;
      }

      if (expensa.estado === 'Pagado' || Number(expensa.saldoPendiente) <= 0) {
        res.status(422).json({
          error: 'Unprocessable Entity',
          message: 'La expensa ya se encuentra totalmente pagada',
        });
        return;
      }

      const saldoActual = Number(expensa.saldoPendiente);
      if (montoPagado > saldoActual) {
        res.status(422).json({
          error: 'Unprocessable Entity',
          message: `El monto pagado (${montoPagado}) no puede exceder el saldo pendiente (${saldoActual})`,
        });
        return;
      }

      const nuevoSaldo = Math.max(0, Math.round((saldoActual - montoPagado) * 100) / 100);
      const nuevoEstado = nuevoSaldo === 0 ? 'Pagado' : 'Parcial';

      const deptoNum = expensa.departamento?.numero || String(expensa.idDepartamento);
      const periodoStr = expensa.periodo instanceof Date ? fechaYMDLaPaz(expensa.periodo).slice(0, 7) : String(expensa.periodo).slice(0, 7);
      const concepto = `Cobro expensa Dpto ${deptoNum} - ${periodoStr}`;

      const { pago, expensaActualizada } = await prisma.$transaction(async (tx) => {
        let idMovimientoCaja: number | null = null;
        if (!finalIdCuenta && metodoPago === 'Efectivo') {
          const nuevoCaja = await tx.caja.create({
            data: {
              tipo: 'Ingreso',
              monto: montoTotal,
              concepto,
              fecha: fechaPagoDate ?? new Date(),
              idUsuarioRegistro: req.user?.idUsuario || null,
              anulado: false,
            },
          });
          idMovimientoCaja = nuevoCaja.idMovimientoCaja;
        }

        const pagoCreado = await tx.pago.create({
          data: {
            idExpensa: expensaId,
            fechaPago: fechaPagoDate,
            idDepartamento: expensa.idDepartamento,
            idPersonaPagador,
            montoPagado,
            interesPagado: interesPagado ?? 0,
            metodoPago: metodoPago || 'Efectivo',
            esAnticipado: esAnticipado ?? false,
            referenciaQr: referenciaQr?.trim() || null,
            idCuenta: finalIdCuenta || null,
            idMovimientoCaja,
            comprobanteUrl: comprobanteUrl || null,
            idUsuarioRegistro: req.user?.idUsuario || null,
          },
        });

        const expActualizada = await tx.expensa.update({
          where: { idExpensa: expensaId },
          data: {
            saldoPendiente: nuevoSaldo,
            estado: nuevoEstado,
          },
        });

        await auditoriaService.registrarEvento({
          tablaAfectada: 'pagos',
          idRegistro: String(pagoCreado.idPago),
          accion: 'REGISTRO_PAGO_EXPENSA',
          resultado: 'EXITO',
          datosAnteriores: { saldoAnterior: saldoActual, estadoAnterior: expensa.estado },
          datosNuevos: { pago: pagoCreado, nuevoSaldo, nuevoEstado },
          idUsuario: req.user?.idUsuario || null,
          tx,
        });

        await registrarIngresoContableDePago(tx, {
          idPago: pagoCreado.idPago,
          montoTotal,
          fechaPago: pagoCreado.fechaPago,
          concepto,
          idCuenta: finalIdCuenta || null,
          metodoPago: metodoPago || 'Efectivo',
          referenciaQr: referenciaQr?.trim() || null,
          comprobanteUrl: comprobanteUrl || null,
          pagadorNombre,
          idUsuario: req.user?.idUsuario || null,
        });

        return { pago: pagoCreado, expensaActualizada: expActualizada };
      }, { timeout: 30000, maxWait: 15000 });

      res.status(201).json({
        message: 'Pago registrado exitosamente',
        pago,
        expensa: expensaActualizada,
      });
    } catch (err) {
      next(err);
    }
  }
);

// ── POST /api/v1/expensas/:id/aplicar-anticipo/:idPago ───────────────────────
// CA04, CA10: Aplicación manual de un anticipo específico a una expensa
expensasRouter.post(
  '/:id/aplicar-anticipo/:idPago',
  authorizeRoles('Administrador', 'Directorio'),
  async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const idExpensa = parseInt(req.params.id);
      const idPago = parseInt(req.params.idPago);

      if (isNaN(idExpensa) || isNaN(idPago)) {
        res.status(400).json({ error: 'Bad Request', message: 'IDs de expensa o pago inválidos' });
        return;
      }

      const parsed = aplicarAnticipoSchema.safeParse(req.body || {});
      if (!parsed.success) {
        res.status(400).json({
          error: 'Validation Error',
          message: 'Datos de aplicación de anticipo inválidos',
          details: parsed.error.flatten().fieldErrors,
        });
        return;
      }

      const montoDeseado = parsed.data?.monto;

      const resultado = await prisma.$transaction(async (tx) => {
        const expensa = await tx.expensa.findUnique({
          where: { idExpensa },
        });

        if (!expensa) {
          const err: any = new Error('Expensa no encontrada');
          err.statusCode = 404;
          err.code = 'EXPENSA_NO_ENCONTRADA';
          throw err;
        }

        const anticipo = await tx.pago.findUnique({
          where: { idPago },
          include: { aplicacionesAnticipo: true },
        });

        if (!anticipo || !anticipo.esAnticipado || anticipo.anulado) {
          const err: any = new Error('El pago especificado no es un anticipo válido o está anulado');
          err.statusCode = 400;
          err.code = 'ANTICIPO_INVALIDO';
          throw err;
        }

        if (anticipo.idDepartamento !== expensa.idDepartamento) {
          const err: any = new Error('El anticipo no pertenece al mismo departamento de la expensa');
          err.statusCode = 400;
          err.code = 'DEPARTAMENTO_NO_COINCIDE';
          throw err;
        }

        if (anticipo.vigenteDesde && expensa.periodo.toISOString().slice(0, 10) < anticipo.vigenteDesde.toISOString().slice(0, 10)) {
          const vigStr = anticipo.vigenteDesde.toISOString().slice(0, 7);
          const err: any = new Error(`El anticipo aún no está vigente para este período (vigente desde ${vigStr})`);
          err.statusCode = 400;
          err.code = 'ANTICIPO_NO_VIGENTE';
          throw err;
        }

        const totalAplicado = anticipo.aplicacionesAnticipo.reduce(
          (acc, ap) => acc + Number(ap.monto),
          0
        );
        const saldoDisponible = Math.max(0, Math.round((Number(anticipo.montoPagado) - totalAplicado) * 100) / 100);

        if (saldoDisponible <= 0) {
          const err: any = new Error('El anticipo no tiene saldo disponible');
          err.statusCode = 400;
          err.code = 'ANTICIPO_SIN_SALDO';
          throw err;
        }

        const saldoPendienteExpensa = Number(expensa.saldoPendiente);
        if (saldoPendienteExpensa <= 0) {
          const err: any = new Error('La expensa ya no cuenta con saldo pendiente');
          err.statusCode = 400;
          err.code = 'EXPENSA_SIN_SALDO_PENDIENTE';
          throw err;
        }

        let montoAAplicar = saldoDisponible;
        if (montoDeseado !== undefined) {
          if (montoDeseado > saldoDisponible) {
            const err: any = new Error(`El monto solicitado (${montoDeseado}) excede el saldo disponible del anticipo (${saldoDisponible})`);
            err.statusCode = 400;
            err.code = 'MONTO_EXCEDE_ANTICIPO';
            throw err;
          }
          if (montoDeseado > saldoPendienteExpensa) {
            const err: any = new Error(`El monto solicitado (${montoDeseado}) excede el saldo pendiente de la expensa (${saldoPendienteExpensa})`);
            err.statusCode = 400;
            err.code = 'MONTO_EXCEDE_EXPENSA';
            throw err;
          }
          montoAAplicar = montoDeseado;
        } else {
          montoAAplicar = Math.min(saldoPendienteExpensa, saldoDisponible);
        }

        montoAAplicar = Math.round(montoAAplicar * 100) / 100;

        const aplicacion = await tx.aplicacionAnticipo.create({
          data: {
            idPago: anticipo.idPago,
            idExpensa: expensa.idExpensa,
            monto: montoAAplicar,
            idUsuarioRegistro: req.user?.idUsuario || null,
          },
        });

        const nuevoSaldo = Math.max(0, Math.round((saldoPendienteExpensa - montoAAplicar) * 100) / 100);
        const nuevoEstado = nuevoSaldo === 0 ? 'Pagado' : 'Parcial';

        const expensaActualizada = await tx.expensa.update({
          where: { idExpensa },
          data: {
            saldoPendiente: nuevoSaldo,
            estado: nuevoEstado,
          },
        });

        const saldoDisponibleRestante = Math.max(0, Math.round((saldoDisponible - montoAAplicar) * 100) / 100);

        await auditoriaService.registrarEvento({
          tablaAfectada: 'aplicaciones_anticipos',
          idRegistro: String(aplicacion.idAplicacion),
          accion: 'APLICACION_ANTICIPO_MANUAL',
          resultado: 'EXITO',
          datosNuevos: {
            idAplicacion: aplicacion.idAplicacion,
            idPago: anticipo.idPago,
            idExpensa: expensa.idExpensa,
            montoAplicado: montoAAplicar,
            saldoDisponibleRestante,
            saldoPendienteExpensa: nuevoSaldo,
          },
          idUsuario: req.user?.idUsuario || null,
          tx,
        });

        return {
          aplicacion,
          expensa: expensaActualizada,
          saldoDisponibleRestante,
        };
      }, { timeout: 30000, maxWait: 15000 });

      res.status(200).json({
        message: 'Anticipo aplicado exitosamente a la expensa',
        ...resultado,
      });
    } catch (err: any) {
      if (err.statusCode) {
        res.status(err.statusCode).json({
          error: err.code || 'Error',
          code: err.code,
          message: err.message,
        });
        return;
      }
      next(err);
    }
  }
);

// ── Helpers internos para Anulación y Recálculo de Pagos ────────────────────
async function recalcularSaldoExpensa(
  tx: Prisma.TransactionClient,
  idExpensa: number
) {
  const expensa = await tx.expensa.findUnique({
    where: { idExpensa },
    include: {
      pagos: {
        where: { anulado: false },
        omit: { comprobanteUrl: true },
      },
      aplicacionesAnticipos: {
        include: { pago: true },
      },
    },
  });

  if (!expensa) return null;

  const capitalPendiente = calcularCapitalPendiente(expensa);
  const montoMora = Number(expensa.montoMora || 0);
  const nuevoSaldo = Math.max(0, Math.round((capitalPendiente + montoMora) * 100) / 100);

  let nuevoEstado = 'Pendiente';
  if (nuevoSaldo === 0) {
    nuevoEstado = 'Pagado';
  } else if (capitalPendiente < Number(expensa.monto)) {
    nuevoEstado = 'Parcial';
  } else if (montoMora > 0 || expensa.fechaVencimiento < new Date()) {
    nuevoEstado = 'Moroso';
  } else {
    nuevoEstado = 'Pendiente';
  }

  return await tx.expensa.update({
    where: { idExpensa },
    data: {
      saldoPendiente: nuevoSaldo,
      estado: nuevoEstado,
    },
  });
}

interface AnulacionPagoResult {
  pagoAnulado: any;
  expensaActualizada: any;
}

async function anularPagoInterno(
  tx: Prisma.TransactionClient,
  idPago: number,
  idUsuario: number | null | undefined,
  motivo: string
): Promise<AnulacionPagoResult> {
  const pagoExistente = await tx.pago.findUnique({
    where: { idPago },
    include: { expensa: true },
  });

  if (!pagoExistente) {
    const error: any = new Error('Pago no encontrado');
    error.statusCode = 404;
    error.code = 'PAGO_NO_ENCONTRADO';
    throw error;
  }

  if (pagoExistente.anulado) {
    const error: any = new Error('El pago ya se encuentra anulado');
    error.statusCode = 409;
    error.code = 'PAGO_YA_ANULADO';
    throw error;
  }

  const pagoAnulado = await tx.pago.update({
    where: { idPago },
    data: {
      anulado: true,
      fechaAnulacion: new Date(),
      idUsuarioAnulacion: idUsuario || null,
      motivoAnulacion: motivo,
    },
  });

  // Revertir ingreso contable vinculado si existe (punto 2)
  const movVinculado = await tx.movimiento.findFirst({
    where: { idPago },
  });

  if (movVinculado && !movVinculado.anulado) {
    const movAnulado = await tx.movimiento.update({
      where: { idMovimiento: movVinculado.idMovimiento },
      data: {
        anulado: true,
        fechaAnulacion: new Date(),
        idUsuarioAnulacion: idUsuario || null,
        motivoAnulacion: motivo,
      },
    });

    await auditoriaService.registrarEvento({
      tablaAfectada: 'movimientos',
      idRegistro: movVinculado.idMovimiento.toString(),
      accion: 'ANULACION_MOVIMIENTO',
      resultado: 'EXITO',
      datosAnteriores: movVinculado,
      datosNuevos: movAnulado,
      idUsuario: idUsuario || null,
      tx,
    });

    await tx.movimientoBancario.deleteMany({
      where: { idMovimiento: movVinculado.idMovimiento },
    });
  }

  // Revertir movimiento de caja chica si el pago tuvo uno
  if (pagoExistente.idMovimientoCaja) {
    const cajaExistente = await tx.caja.findUnique({
      where: { idMovimientoCaja: pagoExistente.idMovimientoCaja },
    });
    if (cajaExistente && !cajaExistente.anulado) {
      await tx.caja.update({
        where: { idMovimientoCaja: pagoExistente.idMovimientoCaja },
        data: {
          anulado: true,
          fechaAnulacion: new Date(),
          idUsuarioAnulacion: idUsuario || null,
          motivoAnulacion: motivo,
        },
      });
    }
  }

  const expensaActualizada = pagoExistente.idExpensa
    ? await recalcularSaldoExpensa(tx, pagoExistente.idExpensa)
    : null;

  // CA10: Auditoría oficial dentro de la misma transacción
  await auditoriaService.registrarEvento({
    tablaAfectada: 'pagos',
    idRegistro: String(idPago),
    accion: 'ANULACION_PAGO',
    resultado: 'EXITO',
    datosAnteriores: {
      anulado: pagoExistente.anulado,
      montoPagado: Number(pagoExistente.montoPagado),
      idExpensa: pagoExistente.idExpensa,
      saldoPendienteExpensa: pagoExistente.expensa ? Number(pagoExistente.expensa.saldoPendiente) : null,
    },
    datosNuevos: {
      anulado: true,
      motivoAnulacion: motivo,
      idUsuarioAnulacion: idUsuario || null,
      saldoPendienteExpensa: expensaActualizada ? Number(expensaActualizada.saldoPendiente) : null,
    },
    idUsuario: idUsuario || null,
    tx,
  });

  return { pagoAnulado, expensaActualizada };
}

// ── DELETE /api/v1/expensas/pagos/:idPago ────────────────────────────────────
// CA09, CA10: Anular pago con soft-delete, recálculo de saldo y auditoría
expensasRouter.delete(
  '/pagos/:idPago',
  authorizeRoles('Administrador', 'Directorio'),
  async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const idPago = parseInt(req.params.idPago);
      if (isNaN(idPago) || idPago <= 0) {
        res.status(400).json({ error: 'Bad Request', message: 'ID de pago inválido' });
        return;
      }

      const result = anularPagoSchema.safeParse(req.body);
      if (!result.success) {
        res.status(400).json({
          error: 'Validation Error',
          message: result.error.errors[0]?.message || 'Datos de anulación inválidos',
          details: result.error.flatten().fieldErrors,
        });
        return;
      }

      const motivo = (result.data.motivo || result.data.motivoAnulacion)!.trim();
      const idUsuario = req.user?.idUsuario;

      const { pagoAnulado, expensaActualizada } = await prisma.$transaction(async (tx) => {
        return await anularPagoInterno(tx, idPago, idUsuario, motivo);
      }, { timeout: 30000, maxWait: 15000 });

      res.json({
        message: 'Pago anulado exitosamente y saldo recalculado',
        pagoAnulado,
        expensa: expensaActualizada,
      });
    } catch (err: any) {
      if (err.statusCode) {
        res.status(err.statusCode).json({
          error: err.code || 'Error',
          code: err.code,
          message: err.message,
        });
        return;
      }
      next(err);
    }
  }
);

// ── PATCH /api/v1/expensas/pagos/:idPago/corregir ────────────────────────────
// CA09, CA10: Corregir pago (anulación del original y registro del nuevo corregido)
expensasRouter.patch(
  '/pagos/:idPago/corregir',
  authorizeRoles('Administrador', 'Directorio'),
  async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const idPago = parseInt(req.params.idPago);
      if (isNaN(idPago)) {
        res.status(400).json({ error: 'Bad Request', message: 'ID de pago inválido' });
        return;
      }

      // RN10: idPersonaPagador es obligatorio (422 si falta o la persona no existe)
      const rawPagador = req.body?.idPersonaPagador;
      if (rawPagador === undefined || rawPagador === null || !Number.isInteger(Number(rawPagador)) || Number(rawPagador) <= 0) {
        res.status(422).json({
          error: 'Unprocessable Entity',
          message: 'El idPersonaPagador es obligatorio y debe ser un número entero positivo',
        });
        return;
      }

      const idPersonaPagador = Number(rawPagador);
      const personaExiste = await prisma.persona.findUnique({
        where: { idPersona: idPersonaPagador },
      });

      if (!personaExiste) {
        res.status(422).json({
          error: 'Unprocessable Entity',
          message: `La persona pagadora con ID ${idPersonaPagador} no existe`,
        });
        return;
      }

      const result = corregirPagoSchema.safeParse(req.body);
      if (!result.success) {
        res.status(400).json({
          error: 'Validation Error',
          message: 'Datos de corrección inválidos',
          details: result.error.flatten().fieldErrors,
        });
        return;
      }

      const { motivo, montoPagado, interesPagado, metodoPago, esAnticipado, idCuenta, comprobanteUrl, referenciaQr } = result.data;
      if (montoPagado <= 0) {
        res.status(422).json({
          error: 'Unprocessable Entity',
          message: 'El monto pagado debe ser mayor a cero',
        });
        return;
      }

      const idUsuario = req.user?.idUsuario;

      const { pagoAnulado, nuevoPago, expensaFinal } = await prisma.$transaction(async (tx) => {
        // 1. Anular el pago original reutilizando la lógica interna
        const { pagoAnulado, expensaActualizada } = await anularPagoInterno(tx, idPago, idUsuario, motivo);

        // Si el pago pertenece a una expensa, validar contra el saldo sin el pago original
        if (pagoAnulado.idExpensa && expensaActualizada) {
          const saldoSinPagoOriginal = Number(expensaActualizada.saldoPendiente);
          if (saldoSinPagoOriginal <= 0) {
            const err: any = new Error('La expensa ya se encuentra totalmente pagada');
            err.statusCode = 422;
            err.code = 'EXPENSA_YA_PAGADA';
            throw err;
          }
          if (montoPagado > saldoSinPagoOriginal) {
            const err: any = new Error(
              `El monto pagado (${montoPagado}) no puede exceder el saldo pendiente (${saldoSinPagoOriginal})`
            );
            err.statusCode = 422;
            err.code = 'MONTO_EXCEDE_SALDO';
            throw err;
          }
        }

        // 2. Crear el nuevo pago vinculado al original
        const depto = await tx.departamento.findUnique({ where: { idDepartamento: pagoAnulado.idDepartamento } });
        const deptoNum = depto?.numero || String(pagoAnulado.idDepartamento);
        let periodoStr = 'Periodo';
        if (pagoAnulado.idExpensa) {
          const exp = await tx.expensa.findUnique({ where: { idExpensa: pagoAnulado.idExpensa } });
          if (exp) {
            periodoStr = exp.periodo instanceof Date ? fechaYMDLaPaz(exp.periodo).slice(0, 7) : String(exp.periodo).slice(0, 7);
          }
        }
        const conceptoNuevo = `Cobro expensa Dpto ${deptoNum} - ${periodoStr}`;
        const montoTotalNuevo = Number((Number(montoPagado) + Number(interesPagado ?? 0)).toFixed(2));

        let idMovimientoCajaNuevo: number | null = null;
        if (!idCuenta && metodoPago === 'Efectivo') {
          const nuevoCaja = await tx.caja.create({
            data: {
              tipo: 'Ingreso',
              monto: montoTotalNuevo,
              concepto: conceptoNuevo,
              fecha: new Date(),
              idUsuarioRegistro: idUsuario || null,
              anulado: false,
            },
          });
          idMovimientoCajaNuevo = nuevoCaja.idMovimientoCaja;
        }

        const nuevoPago = await tx.pago.create({
          data: {
            idExpensa: pagoAnulado.idExpensa,
            idDepartamento: pagoAnulado.idDepartamento,
            idPersonaPagador,
            montoPagado,
            interesPagado: interesPagado ?? 0,
            metodoPago: metodoPago || 'Efectivo',
            esAnticipado: esAnticipado ?? false,
            referenciaQr: referenciaQr?.trim() || null,
            idCuenta: idCuenta || null,
            idMovimientoCaja: idMovimientoCajaNuevo,
            comprobanteUrl: comprobanteUrl || null,
            idUsuarioRegistro: idUsuario || null,
            idPagoOriginal: pagoAnulado.idPago,
          },
        });

        // 3. Recalcular saldo de la expensa con el nuevo pago incluido
        const expensaFinal = pagoAnulado.idExpensa
          ? await recalcularSaldoExpensa(tx, pagoAnulado.idExpensa)
          : null;

        // Registrar ingreso contable para el nuevo pago
        const personaP = await tx.persona.findUnique({ where: { idPersona: idPersonaPagador } });
        const pagadorNombre = personaP ? `${personaP.nombres} ${personaP.apellidos}`.trim() : null;

        await registrarIngresoContableDePago(tx, {
          idPago: nuevoPago.idPago,
          montoTotal: montoTotalNuevo,
          fechaPago: nuevoPago.fechaPago,
          concepto: conceptoNuevo,
          idCuenta: idCuenta || null,
          metodoPago: metodoPago || 'Efectivo',
          referenciaQr: referenciaQr?.trim() || null,
          comprobanteUrl: comprobanteUrl || null,
          pagadorNombre,
          idUsuario: idUsuario || null,
        });

        // 4. Registrar auditoría del pago corregido
        await auditoriaService.registrarEvento({
          tablaAfectada: 'pagos',
          idRegistro: String(nuevoPago.idPago),
          accion: 'CORRECCION_PAGO',
          resultado: 'EXITO',
          datosAnteriores: { idPagoOriginal: pagoAnulado.idPago },
          datosNuevos: {
            idPago: nuevoPago.idPago,
            montoPagado,
            idExpensa: nuevoPago.idExpensa,
            saldoPendienteExpensa: expensaFinal ? Number(expensaFinal.saldoPendiente) : null,
          },
          idUsuario: idUsuario || null,
          tx,
        });

        return { pagoAnulado, nuevoPago, expensaFinal };
      }, { timeout: 30000, maxWait: 15000 });

      res.json({
        message: 'Pago corregido exitosamente',
        pagoAnulado,
        nuevoPago,
        expensa: expensaFinal,
      });
    } catch (err: any) {
      if (err.statusCode) {
        res.status(err.statusCode).json({
          error: err.code || 'Error',
          code: err.code,
          message: err.message,
        });
        return;
      }
      next(err);
    }
  }
);
