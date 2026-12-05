// backend/src/routes/cobro.routes.ts
// Cobro por QR: QR de cobro (configuracion_global) y proyección de deuda a una fecha

import { Router, Response, NextFunction, IRouter } from 'express';
import { prisma } from '@edificio-xyz/database';
import { z } from 'zod';
import { authMiddleware, AuthRequest } from '../middlewares/auth.middleware';
import { authorizeRoles } from '../middlewares/role.middleware';
import { auditoriaService } from '../modules/auditoria';
import { calcularCapitalPendiente, calcularMoraExpensa, calcularFechaVencimientoPeriodo } from '../modules/expensas';
import { repartirAnticiposEnCargos } from '../modules/expensas/anticipos.puro';
import { calcularCuotasPlan } from '../modules/expensas/plan-cobro.puro';

export const cobroRouter: IRouter = Router();
cobroRouter.use(authMiddleware);

const KEY_QR = 'qr_cobro_imagen';
const KEY_VIG = 'qr_cobro_vigente_hasta';
const KEY_CUENTA = 'qr_cobro_id_cuenta';
const MAX_QR_BYTES = 1.5 * 1024 * 1024;
const YMD = /^\d{4}-\d{2}-\d{2}$/;
const round2 = (n: number): number => Math.round(n * 100) / 100;
const hoyLaPaz = (): string => new Date().toLocaleDateString('en-CA', { timeZone: 'America/La_Paz' });
const dos = (n: number): string => String(n).padStart(2, '0');

class ErrorNegocio extends Error {
    constructor(public status: number, message: string) {
        super(message);
        Object.setPrototypeOf(this, ErrorNegocio.prototype);
    }
}

function responderError(err: unknown, res: Response, next: NextFunction): void {
    if (err instanceof ErrorNegocio) {
        res.status(err.status).json({ error: err.status === 404 ? 'Not Found' : 'Validation Error', message: err.message });
        return;
    }
    next(err);
}

function imagenValida(buf: Buffer): boolean {
    const png = buf.length > 12 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
    const jpg = buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
    const webp = buf.length > 12 && buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP';
    return png || jpg || webp;
}

// ── GET /cobro/qr — QR de cobro vigente ──────────────────────────────────────
cobroRouter.get(
    '/qr',
    authorizeRoles('Administrador', 'Directorio', 'Copropietario'),
    async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
        try {
            const filas = await prisma.configuracionGlobal.findMany({ where: { clave: { in: [KEY_QR, KEY_VIG, KEY_CUENTA] } } });
            const imagen = filas.find((f) => f.clave === KEY_QR)?.valor ?? null;
            const vigenteHasta = filas.find((f) => f.clave === KEY_VIG)?.valor || null;
            const rawCuenta = filas.find((f) => f.clave === KEY_CUENTA)?.valor;
            const parsedCuenta = rawCuenta ? parseInt(rawCuenta, 10) : null;
            const idCuenta = Number.isInteger(parsedCuenta) && (parsedCuenta as number) > 0 ? parsedCuenta : null;
            const puedeEditar = req.user?.rol?.toUpperCase() === 'ADMINISTRADOR';
            res.json({
                configurado: imagen !== null,
                imagen,
                vigenteHasta,
                idCuenta,
                vencido: vigenteHasta !== null && vigenteHasta < hoyLaPaz(),
                puedeEditar,
            });
        } catch (err) {
            next(err);
        }
    }
);

// ── PUT /cobro/qr — reemplaza el QR de cobro (solo Administrador) ─────────────
const qrSchema = z.object({
    imagen: z.string().min(100).optional(),
    vigenteHasta: z.string().regex(YMD).or(z.literal('')).optional(),
    idCuenta: z.preprocess((val) => (val !== undefined && val !== null && val !== '' ? Number(val) : undefined), z.number().int().positive({ message: 'Cuenta no valida' })).optional(),
});

cobroRouter.put(
    '/qr',
    authorizeRoles('Administrador'),
    async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
        try {
            const r = qrSchema.safeParse(req.body);
            if (!r.success) {
                res.status(400).json({ error: 'Validation Error', message: 'Datos inválidos', details: r.error.flatten().fieldErrors });
                return;
            }

            const qrExistente = await prisma.configuracionGlobal.findUnique({ where: { clave: KEY_QR } });
            const tieneImagenPrevia = Boolean(qrExistente && qrExistente.valor && qrExistente.valor.length > 0);

            if (!tieneImagenPrevia && !r.data.imagen) {
                throw new ErrorNegocio(400, 'Debes seleccionar una imagen para el QR de cobro');
            }

            if (!r.data.idCuenta) {
                throw new ErrorNegocio(400, 'Cuenta no valida');
            }

            const cuenta = await prisma.cuentaBancaria.findUnique({ where: { idCuenta: r.data.idCuenta } });
            if (!cuenta || ('activa' in cuenta && !(cuenta as any).activa)) {
                throw new ErrorNegocio(400, 'Cuenta no valida');
            }

            let buf: Buffer | null = null;
            if (r.data.imagen) {
                const m = /^data:image\/(?:png|jpeg|webp);base64,([A-Za-z0-9+/=]+)$/.exec(r.data.imagen);
                if (!m) throw new ErrorNegocio(400, 'La imagen debe ser PNG, JPG o WebP');
                buf = Buffer.from(m[1], 'base64');
                if (buf.length === 0 || buf.length > MAX_QR_BYTES) throw new ErrorNegocio(400, 'La imagen no puede superar 1,5 MB');
                if (!imagenValida(buf)) throw new ErrorNegocio(400, 'El archivo no es una imagen válida');
            }

            const ops: any[] = [
                prisma.configuracionGlobal.upsert({
                    where: { clave: KEY_CUENTA },
                    update: { valor: String(r.data.idCuenta) },
                    create: { clave: KEY_CUENTA, valor: String(r.data.idCuenta), descripcion: 'ID de la cuenta donde se acreditan los cobros por QR' },
                }),
            ];

            if (r.data.vigenteHasta !== undefined) {
                const vigencia = r.data.vigenteHasta ?? '';
                ops.push(
                    prisma.configuracionGlobal.upsert({
                        where: { clave: KEY_VIG },
                        update: { valor: vigencia },
                        create: { clave: KEY_VIG, valor: vigencia, descripcion: 'Fecha límite de vigencia del QR de cobro (YYYY-MM-DD)' },
                    })
                );
            }

            if (r.data.imagen) {
                ops.push(
                    prisma.configuracionGlobal.upsert({
                        where: { clave: KEY_QR },
                        update: { valor: r.data.imagen },
                        create: { clave: KEY_QR, valor: r.data.imagen, descripcion: 'Imagen del QR de cobro (data URI)' },
                    })
                );
            }

            await prisma.$transaction(ops);

            await auditoriaService.registrarEvento({
                tablaAfectada: 'configuracion_global',
                idRegistro: KEY_QR,
                accion: 'ACTUALIZAR_QR_COBRO',
                resultado: 'EXITO',
                datosNuevos: { idCuenta: r.data.idCuenta, vigenteHasta: r.data.vigenteHasta ?? null, bytes: buf ? buf.length : null },
                idUsuario: req.user?.idUsuario ?? null,
            });
            res.json({ message: 'QR de cobro actualizado' });
        } catch (err) {
            responderError(err, res, next);
        }
    }
);

// ── GET /cobro/proyeccion/:idDepartamento?fecha=&aguaMensual= — deuda a una fecha (solo lectura) ─
interface Cargo {
    tipo: 'EXISTENTE' | 'PROYECTADA';
    idExpensa: number | null;
    periodo: string;
    fechaVencimiento: string;
    capital: number;
    agua: number;
    anticipo: number;
    anticipoAplicado: number;
    mesesMora: number;
    mora: number;
    total: number;
}

const proyeccionQuery = z.object({
    fecha: z.string().regex(YMD).optional(),
    aguaMensual: z.coerce.number().min(0).max(100000).default(0),
});

cobroRouter.get(
    '/proyeccion/:idDepartamento',
    authorizeRoles('Administrador', 'Directorio'),
    async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
        try {
            const idDepartamento = Number(req.params.idDepartamento);
            if (!Number.isInteger(idDepartamento) || idDepartamento <= 0) throw new ErrorNegocio(400, 'ID de departamento inválido');
            const q = proyeccionQuery.safeParse(req.query);
            if (!q.success) throw new ErrorNegocio(400, 'Parámetros inválidos (fecha YYYY-MM-DD y aguaMensual numérico)');

            const hoy = hoyLaPaz();
            const fecha = q.data.fecha ?? hoy;
            const fechaD = new Date(`${fecha}T00:00:00Z`);
            if (Number.isNaN(fechaD.getTime()) || fechaD.toISOString().slice(0, 10) !== fecha) throw new ErrorNegocio(400, 'Fecha inválida');
            const tope = new Date(`${hoy}T00:00:00Z`);
            tope.setUTCMonth(tope.getUTCMonth() + 24);
            if (fechaD > tope) throw new ErrorNegocio(400, 'La fecha no puede superar 24 meses desde hoy');
            const aguaMensual = round2(q.data.aguaMensual);

            const [depto, regla, existentes, anticipos] = await Promise.all([
                prisma.departamento.findUnique({
                    where: { idDepartamento },
                    select: { numero: true, tipo: { select: { montoExpensa: true } } },
                }),
                prisma.reglaMora.findFirst({ where: { activa: true }, orderBy: { fechaCreacion: 'desc' } }),
                prisma.expensa.findMany({
                    where: { idDepartamento },
                    orderBy: { periodo: 'asc' },
                    include: {
                        pagos: { where: { anulado: false }, omit: { comprobanteUrl: true } },
                        aplicacionesAnticipos: { include: { pago: { omit: { comprobanteUrl: true } } } },
                    },
                }),
                prisma.pago.findMany({
                    where: { idDepartamento, esAnticipado: true, anulado: false, idExpensa: null },
                    select: {
                        idPago: true,
                        fechaPago: true,
                        vigenteDesde: true,
                        montoPagado: true,
                        aplicacionesAnticipo: { select: { monto: true } },
                    },
                    orderBy: [{ fechaPago: 'asc' }, { idPago: 'asc' }],
                }),
            ]);
            if (!depto) throw new ErrorNegocio(404, 'Departamento no encontrado');

            const cargos: Cargo[] = [];
            let ultimoPeriodo: string | null = null;

            // 1) Expensas ya emitidas con saldo, con su mora a la fecha elegida
            for (const e of existentes) {
                const periodo = e.periodo.toISOString().slice(0, 10);
                if (!ultimoPeriodo || periodo > ultimoPeriodo) ultimoPeriodo = periodo;
                if (periodo > fecha) continue;
                const capital = calcularCapitalPendiente(e);
                const anticipoAplicado = round2(
                    (e.aplicacionesAnticipos || [])
                        .filter((a) => !a.pago || !a.pago.anulado)
                        .reduce((acc, a) => acc + Number(a.monto || 0), 0)
                );
                if (capital <= 0 && anticipoAplicado <= 0) continue;
                let mesesMora = 0;
                let mora = 0;
                if (capital > 0 && (regla || Number(e.tasaInteresMora || 0) > 0)) {
                    const m = calcularMoraExpensa({
                        capitalPendiente: capital,
                        fechaVencimiento: e.fechaVencimiento,
                        fechaReferencia: fecha,
                        regla: regla || { tipoCalculo: 'PORCENTAJE', tasaInteres: Number(e.tasaInteresMora || 0) },
                        tasaInteresMora: Number(e.tasaInteresMora || 0),
                    });
                    mesesMora = m.mesesMora;
                    mora = m.moraAcumulada;
                }
                cargos.push({
                    tipo: 'EXISTENTE',
                    idExpensa: e.idExpensa,
                    periodo,
                    fechaVencimiento: e.fechaVencimiento.toISOString().slice(0, 10),
                    capital,
                    agua: 0,
                    anticipo: 0,
                    anticipoAplicado,
                    mesesMora,
                    mora,
                    total: round2(capital + mora),
                });
            }

            // 2) Períodos futuros aún no emitidos (cuota del tipo + agua estimada)
            const anticiposLista = anticipos.map((p) => {
                const aplicado = p.aplicacionesAnticipo.reduce((s, ap) => s + Number(ap.monto), 0);
                return {
                    saldo: Math.max(0, round2(Number(p.montoPagado) - aplicado)),
                    vigenteDesde: p.vigenteDesde ? p.vigenteDesde.toISOString().slice(0, 10) : null,
                };
            });

            const avisos: string[] = ['No incluye cuotas extra de períodos aún no emitidos.'];
            const montoBase = depto.tipo ? Number(depto.tipo.montoExpensa) : null;
            const diaVenc = regla?.diaVencimiento ?? null;
            let restantesAnticipos = anticiposLista.map((a) => a.saldo);

            if (montoBase === null) {
                avisos.push('El departamento no tiene tipo asignado: no se proyectan períodos futuros.');
            } else if (!regla || diaVenc === null) {
                avisos.push('No hay una regla de mora activa con día de vencimiento: no se proyectan períodos futuros.');
            } else {
                const [uy, um] = (ultimoPeriodo ?? hoy).split('-').map(Number);
                let y = ultimoPeriodo ? (um === 12 ? uy + 1 : uy) : uy;
                let mes = ultimoPeriodo ? (um === 12 ? 1 : um + 1) : um;
                const proyectadasBase: Array<{ periodo: string; capital: number; vencimiento: Date }> = [];
                for (let i = 0; i < 36; i++) {
                    const periodo = `${y}-${dos(mes)}-01`;
                    const diasMes = new Date(Date.UTC(y, mes, 0)).getUTCDate();
                    const generacion = regla.diaGeneracion ? `${y}-${dos(mes)}-${dos(Math.min(regla.diaGeneracion, diasMes))}` : periodo;
                    if (generacion > fecha) break;
                    proyectadasBase.push({
                        periodo,
                        capital: round2(montoBase + aguaMensual),
                        vencimiento: calcularFechaVencimientoPeriodo(periodo, diaVenc, null),
                    });
                    mes += 1;
                    if (mes > 12) {
                        mes = 1;
                        y += 1;
                    }
                }

                const reparto = repartirAnticiposEnCargos(anticiposLista, proyectadasBase);
                restantesAnticipos = reparto.restantes;

                for (const c of reparto.cargos) {
                    const baseMora = Math.max(0, round2(c.capital - c.anticipo));
                    const m = calcularMoraExpensa({
                        capitalPendiente: baseMora,
                        fechaVencimiento: c.vencimiento,
                        fechaReferencia: fecha,
                        regla,
                        tasaInteresMora: 0,
                    });
                    cargos.push({
                        tipo: 'PROYECTADA',
                        idExpensa: null,
                        periodo: c.periodo,
                        fechaVencimiento: c.vencimiento.toISOString().slice(0, 10),
                        capital: c.capital,
                        agua: aguaMensual,
                        anticipo: c.anticipo,
                        anticipoAplicado: 0,
                        mesesMora: m.mesesMora,
                        mora: m.moraAcumulada,
                        total: round2(c.capital - c.anticipo + m.moraAcumulada),
                    });
                }
                if (cargos.some((c) => c.tipo === 'PROYECTADA')) {
                    avisos.push(
                        aguaMensual > 0
                            ? `Los períodos proyectados incluyen una estimación de agua de Bs. ${aguaMensual.toFixed(2)} por mes.`
                            : 'El consumo de agua de períodos futuros aún no está registrado: indica una estimación mensual para incluirlo.'
                    );
                }
            }

            // 3) Anticipos a favor y totales
            const capitalTotal = round2(cargos.reduce((a, c) => a + c.capital, 0));
            const moraTotal = round2(cargos.reduce((a, c) => a + c.mora, 0));
            const anticiposAFavor = Math.max(0, round2(anticiposLista.reduce((a, p) => a + p.saldo, 0)));
            const anticiposAplicados = round2(cargos.reduce((a, c) => a + c.anticipo, 0));
            const restante = Math.max(0, round2(restantesAnticipos.reduce((a, r) => a + r, 0)));
            const aplicadoEnEmitidas = round2(
                cargos.filter((c) => c.tipo === 'EXISTENTE').reduce((a, c) => a + c.anticipoAplicado, 0)
            );
            const ultimoConAnticipo = [...cargos].reverse().find((c) => c.anticipo > 0 || c.anticipoAplicado > 0);
            const cubreHasta = ultimoConAnticipo ? ultimoConAnticipo.periodo : null;
            if (anticiposAFavor > 0 && anticiposAplicados === 0 && anticiposLista.some((a) => a.saldo > 0 && a.vigenteDesde !== null)) {
                avisos.push('Tiene un anticipo a favor que aún no está vigente en el rango proyectado.');
            }
            const ultima = existentes.length > 0 ? existentes[existentes.length - 1] : null;

            res.json({
                idDepartamento,
                departamentoNumero: depto.numero,
                fecha,
                cargos,
                anticiposAFavor,
                anticipo: {
                    restante,
                    cubreHasta,
                    aplicadoEnEmitidas,
                },
                aguaSugerida: ultima ? Number(ultima.montoAgua) : null,
                totales: {
                    capital: capitalTotal,
                    mora: moraTotal,
                    anticipos: anticiposAplicados,
                    totalAPagar: Math.max(0, round2(capitalTotal + moraTotal - anticiposAplicados)),
                },
                avisos,
            });
        } catch (err) {
            responderError(err, res, next);
        }
    }
);// ── GET /cobro/pagadores/:idDepartamento — propietario y ocupantes vigentes ──
cobroRouter.get(
    '/pagadores/:idDepartamento',
    authorizeRoles('Administrador', 'Directorio'),
    async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
        try {
            const idDepartamento = Number(req.params.idDepartamento);
            if (!Number.isInteger(idDepartamento) || idDepartamento <= 0) throw new ErrorNegocio(400, 'ID de departamento inválido');
            const hoy = new Date(`${hoyLaPaz()}T00:00:00Z`);
            const depto = await prisma.departamento.findUnique({
                where: { idDepartamento },
                select: {
                    propietario: { select: { idPersona: true, nombres: true, apellidos: true } },
                    ocupantes: {
                        where: { OR: [{ fechaFin: null }, { fechaFin: { gte: hoy } }] },
                        select: { tipoOcupante: true, persona: { select: { idPersona: true, nombres: true, apellidos: true } } },
                    },
                },
            });
            if (!depto) throw new ErrorNegocio(404, 'Departamento no encontrado');

            const vistos = new Set<number>();
            const pagadores: { idPersona: number; nombre: string; rol: 'Propietario' | 'Ocupante' }[] = [];
            const agregar = (p: { idPersona: number; nombres: string; apellidos: string | null }, rol: 'Propietario' | 'Ocupante'): void => {
                if (vistos.has(p.idPersona)) return;
                vistos.add(p.idPersona);
                pagadores.push({ idPersona: p.idPersona, nombre: `${p.nombres} ${p.apellidos ?? ''}`.trim(), rol });
            };
            if (depto.propietario) agregar(depto.propietario, 'Propietario');
            for (const o of depto.ocupantes) agregar(o.persona, o.tipoOcupante === 'Propietario' ? 'Propietario' : 'Ocupante');
            pagadores.sort((a, b) => (a.rol === b.rol ? 0 : a.rol === 'Propietario' ? -1 : 1));

            res.json({ pagadores });
        } catch (err) {
            responderError(err, res, next);
        }
    }
);

// ── GET /cobro/comprobante/:idPago — imagen del comprobante de un pago ──
cobroRouter.get(
    '/comprobante/:idPago',
    authorizeRoles('Administrador', 'Directorio'),
    async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
        try {
            const idPago = Number(req.params.idPago);
            if (!Number.isInteger(idPago) || idPago <= 0) throw new ErrorNegocio(400, 'ID de pago inválido');
            const pago = await prisma.pago.findUnique({ where: { idPago }, select: { comprobanteUrl: true } });
            if (!pago || !pago.comprobanteUrl) throw new ErrorNegocio(404, 'El pago no tiene comprobante');
            res.json({ imagen: pago.comprobanteUrl });
        } catch (err) {
            responderError(err, res, next);
        }
    }
);

// ── GET / PUT /cobro/plan/:idExpensa — plan de cobro de una expensa ──────────
function formatearRespuestaPlan(plan: any, editable: boolean) {
    let montoCuota: number | null = null;
    let montoUltimaCuota: number | null = null;
    if (plan && plan.modalidad === 'CUOTAS' && plan.capitalPlan !== null && plan.numCuotas !== null) {
        const cuotas = calcularCuotasPlan(Number(plan.capitalPlan), plan.numCuotas);
        montoCuota = cuotas.montoCuota;
        montoUltimaCuota = cuotas.montoUltimaCuota;
    }

    return {
        configurado: Boolean(plan),
        plan: plan
            ? {
                  idPlan: plan.idPlan,
                  modalidad: plan.modalidad,
                  metodo: plan.metodo,
                  numCuotas: plan.numCuotas,
                  capitalPlan: plan.capitalPlan !== null ? Number(plan.capitalPlan) : null,
                  montoCuota,
                  montoUltimaCuota,
                  idCuenta: plan.idCuenta,
                  cuenta: plan.cuenta
                      ? {
                            idCuenta: plan.cuenta.idCuenta,
                            banco: plan.cuenta.banco,
                            numeroCuenta: plan.cuenta.numeroCuenta,
                            tipoCuenta: plan.cuenta.tipoCuenta,
                        }
                      : null,
                  fechaCreacion: plan.fechaCreacion,
                  fechaActualizacion: plan.fechaActualizacion,
              }
            : null,
        editable,
        motivoNoEditable: editable ? null : 'La expensa ya tiene pagos registrados',
    };
}

cobroRouter.get(
    '/plan/:idExpensa',
    authorizeRoles('Administrador', 'Directorio'),
    async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
        try {
            const idExpensa = Number(req.params.idExpensa);
            if (!Number.isInteger(idExpensa) || idExpensa <= 0) {
                res.status(400).json({ error: 'Bad Request', message: 'ID de expensa inválido' });
                return;
            }

            const expensa = await prisma.expensa.findUnique({
                where: { idExpensa },
                include: {
                    pagos: { where: { anulado: false }, omit: { comprobanteUrl: true } },
                    aplicacionesAnticipos: { include: { pago: { omit: { comprobanteUrl: true } } } },
                },
            });
            if (!expensa) throw new ErrorNegocio(404, 'Expensa no encontrada');

            const tienePagos = expensa.pagos.length > 0;
            const tieneAnticipos = expensa.aplicacionesAnticipos.some((a) => !a.pago || !a.pago.anulado);

            const plan = await prisma.planCobroExpensa.findUnique({
                where: { idExpensa },
                include: {
                    cuenta: { select: { idCuenta: true, banco: true, numeroCuenta: true, tipoCuenta: true } },
                },
            });

            const editable = !plan || (!tienePagos && !tieneAnticipos);
            res.json(formatearRespuestaPlan(plan, editable));
        } catch (err) {
            responderError(err, res, next);
        }
    }
);

const planCobroSchema = z.object({
    modalidad: z.enum(['TOTAL', 'CUOTAS']),
    metodo: z.enum(['QR', 'TRANSFERENCIA', 'EFECTIVO']),
    numCuotas: z.number().int().min(2).max(24).nullable().optional(),
    idCuenta: z.number().int().positive().nullable().optional(),
});

cobroRouter.put(
    '/plan/:idExpensa',
    authorizeRoles('Administrador', 'Directorio'),
    async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
        try {
            const idExpensa = Number(req.params.idExpensa);
            if (!Number.isInteger(idExpensa) || idExpensa <= 0) {
                res.status(400).json({ error: 'Bad Request', message: 'ID de expensa inválido' });
                return;
            }

            const r = planCobroSchema.safeParse(req.body);
            if (!r.success) {
                res.status(400).json({ error: 'Validation Error', message: 'Datos inválidos', details: r.error.flatten().fieldErrors });
                return;
            }

            const expensa = await prisma.expensa.findUnique({
                where: { idExpensa },
                include: {
                    pagos: { where: { anulado: false }, omit: { comprobanteUrl: true } },
                    aplicacionesAnticipos: { include: { pago: { omit: { comprobanteUrl: true } } } },
                },
            });
            if (!expensa) throw new ErrorNegocio(404, 'Expensa no encontrada');

            const tienePagos = expensa.pagos.length > 0;
            const tieneAnticipos = expensa.aplicacionesAnticipos.some((a) => !a.pago || !a.pago.anulado);
            const planExistente = await prisma.planCobroExpensa.findUnique({ where: { idExpensa }, select: { idPlan: true } });
            if (planExistente && (tienePagos || tieneAnticipos)) {
                throw new ErrorNegocio(409, 'La expensa ya tiene pagos registrados; no se puede cambiar el tipo de cobro');
            }

            const capitalPendiente = calcularCapitalPendiente(expensa);
            if (capitalPendiente <= 0) {
                throw new ErrorNegocio(422, 'La expensa ya está pagada');
            }

            const { modalidad, metodo, numCuotas, idCuenta } = r.data;
            if (modalidad === 'CUOTAS' && (numCuotas === undefined || numCuotas === null)) {
                throw new ErrorNegocio(400, 'Indica en cuántas cuotas se pagará (de 2 a 24)');
            }
            if (modalidad === 'TOTAL' && numCuotas !== undefined && numCuotas !== null) {
                throw new ErrorNegocio(400, 'El pago total no lleva cantidad de cuotas');
            }
            if (metodo === 'TRANSFERENCIA' && (idCuenta === undefined || idCuenta === null)) {
                throw new ErrorNegocio(400, 'Selecciona la cuenta bancaria que recibe la transferencia');
            }
            if ((metodo === 'QR' || metodo === 'EFECTIVO') && idCuenta !== undefined && idCuenta !== null) {
                throw new ErrorNegocio(400, 'Solo la transferencia lleva una cuenta bancaria propia');
            }

            if (idCuenta !== undefined && idCuenta !== null) {
                const cuenta = await prisma.cuentaBancaria.findUnique({ where: { idCuenta } });
                if (!cuenta) throw new ErrorNegocio(400, 'La cuenta seleccionada no existe');
            }

            if (metodo === 'QR') {
                const filasQr = await prisma.configuracionGlobal.findMany({ where: { clave: { in: [KEY_QR, KEY_CUENTA] } } });
                const valorQr = filasQr.find((f) => f.clave === KEY_QR)?.valor;
                if (!valorQr || valorQr.trim().length === 0) {
                    throw new ErrorNegocio(400, 'Primero configura el QR de cobro');
                }
                const rawCuentaQr = filasQr.find((f) => f.clave === KEY_CUENTA)?.valor;
                const parsedCuentaQr = rawCuentaQr ? parseInt(rawCuentaQr, 10) : null;
                if (!parsedCuentaQr || !Number.isInteger(parsedCuentaQr) || parsedCuentaQr <= 0) {
                    throw new ErrorNegocio(400, 'Falta configurar la cuenta que recibe el QR');
                }
                const cuentaQr = await prisma.cuentaBancaria.findUnique({ where: { idCuenta: parsedCuentaQr } });
                if (!cuentaQr) {
                    throw new ErrorNegocio(400, 'Falta configurar la cuenta que recibe el QR');
                }
            }

            const capitalPlan = modalidad === 'CUOTAS' ? round2(capitalPendiente) : null;
            if (modalidad === 'CUOTAS') {
                try {
                    calcularCuotasPlan(capitalPlan as number, numCuotas as number);
                } catch (e: any) {
                    throw new ErrorNegocio(400, e?.message || 'Datos inválidos para calcular cuotas');
                }
            }

            const planAnterior = await prisma.planCobroExpensa.findUnique({ where: { idExpensa } });
            const idCuentaGuardar = metodo === 'TRANSFERENCIA' ? (idCuenta ?? null) : null;
            const numCuotasGuardar = modalidad === 'CUOTAS' ? (numCuotas ?? null) : null;

            await prisma.planCobroExpensa.upsert({
                where: { idExpensa },
                create: {
                    idExpensa,
                    modalidad,
                    metodo,
                    numCuotas: numCuotasGuardar,
                    capitalPlan,
                    idCuenta: idCuentaGuardar,
                    idUsuarioRegistro: req.user?.idUsuario ?? null,
                },
                update: {
                    modalidad,
                    metodo,
                    numCuotas: numCuotasGuardar,
                    capitalPlan,
                    idCuenta: idCuentaGuardar,
                    fechaActualizacion: new Date(),
                },
            });

            const planGuardado = await prisma.planCobroExpensa.findUnique({
                where: { idExpensa },
                include: {
                    cuenta: { select: { idCuenta: true, banco: true, numeroCuenta: true, tipoCuenta: true } },
                },
            });

            await auditoriaService.registrarEvento({
                tablaAfectada: 'planes_cobro_expensa',
                idRegistro: String(idExpensa),
                accion: planAnterior ? 'ACTUALIZAR_PLAN_COBRO_EXPENSA' : 'CREAR_PLAN_COBRO_EXPENSA',
                resultado: 'EXITO',
                ...(planAnterior ? { datosAnteriores: planAnterior } : {}),
                datosNuevos: planGuardado,
                idUsuario: req.user?.idUsuario ?? null,
            });

            res.json(formatearRespuestaPlan(planGuardado, true));
        } catch (err) {
            responderError(err, res, next);
        }
    }
);