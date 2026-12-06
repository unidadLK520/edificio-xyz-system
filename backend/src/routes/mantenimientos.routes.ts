// backend/src/routes/mantenimientos.routes.ts
// Gestión de Mantenimientos (GET, POST, PUT, DELETE /api/v1/mantenimientos)

import { Router, Response, NextFunction, IRouter } from 'express';
import { prisma, Prisma } from '@edificio-xyz/database';
import { z } from 'zod';
import { authMiddleware, AuthRequest } from '../middlewares/auth.middleware';
import { authorizeRoles } from '../middlewares/role.middleware';
import { FINANZAS_TX_OPTIONS } from '../middlewares/finanzas-permissions.middleware';
import { auditoriaService } from '../modules/auditoria';
import {
  validarCambioEstado,
  puedeEditar,
  puedeEliminar,
} from '../modules/mantenimientos/mantenimiento.puro';

export const mantenimientosRouter: IRouter = Router();
mantenimientosRouter.use(authMiddleware);

const YMD = /^\d{4}-\d{2}-\d{2}$/;
const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;

const hoyLaPaz = (): string =>
  new Date().toLocaleDateString('en-CA', { timeZone: 'America/La_Paz' });

class ErrorNegocio extends Error {
  constructor(public status: number, message: string) {
    super(message);
    Object.setPrototypeOf(this, ErrorNegocio.prototype);
  }
}

function responderError(err: unknown, res: Response, next: NextFunction): void {
  if (err instanceof ErrorNegocio) {
    const errorLabel =
      err.status === 404
        ? 'Not Found'
        : err.status === 409
          ? 'Conflict'
          : 'Validation Error';
    res.status(err.status).json({ error: errorLabel, message: err.message });
    return;
  }
  next(err);
}

function parseFechaUTC(fecha: string): Date {
  const d = new Date(`${fecha}T00:00:00Z`);
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== fecha) {
    throw new ErrorNegocio(400, `Fecha inválida: ${fecha}. Usa formato YYYY-MM-DD`);
  }
  return d;
}

const fechaSchema = z
  .string()
  .regex(YMD, 'La fecha debe tener formato YYYY-MM-DD')
  .refine((val) => {
    const d = new Date(`${val}T00:00:00Z`);
    return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === val;
  }, 'Fecha calendario inválida');

const crearMantenimientoSchema = z.object({
  titulo: z
    .string({ required_error: 'El título es obligatorio' })
    .trim()
    .min(1, 'El título es obligatorio')
    .max(200, 'El título no puede exceder los 200 caracteres'),
  descripcion: z.string().trim().nullable().optional(),
  tipo: z.enum(['PREVENTIVO', 'CORRECTIVO'], {
    required_error: 'El tipo es obligatorio',
    invalid_type_error: 'El tipo debe ser PREVENTIVO o CORRECTIVO',
  }),
  fechaProgramada: fechaSchema,
  hora: z
    .string()
    .regex(HHMM, 'La hora debe tener formato HH:MM')
    .nullable()
    .optional(),
  fechaRealizada: fechaSchema.nullable().optional(),
  ubicacionTipo: z
    .enum(['DEPARTAMENTO', 'PARQUEO', 'BAULERA', 'AREA_COMUN'])
    .default('AREA_COMUN'),
  idDepartamento: z.number().int().positive().nullable().optional(),
  idParqueo: z.number().int().positive().nullable().optional(),
  idBaulera: z.number().int().positive().nullable().optional(),
  areaComun: z
    .string()
    .trim()
    .max(100, 'El área común no puede exceder los 100 caracteres')
    .nullable()
    .optional(),
  proveedor: z.string().trim().max(150).nullable().optional(),
  responsable: z.string().trim().max(150).nullable().optional(),
  costo: z
    .number({ invalid_type_error: 'El costo debe ser numérico' })
    .min(0, 'El costo debe ser mayor o igual a 0')
    .nullable()
    .optional(),
});

const actualizarMantenimientoSchema = z.object({
  titulo: z
    .string()
    .trim()
    .min(1, 'El título no puede estar vacío')
    .max(200, 'El título no puede exceder los 200 caracteres')
    .optional(),
  descripcion: z.string().trim().nullable().optional(),
  tipo: z.enum(['PREVENTIVO', 'CORRECTIVO']).optional(),
  estado: z.enum(['PROGRAMADO', 'EN_PROCESO', 'COMPLETADO', 'CANCELADO']).optional(),
  fechaProgramada: fechaSchema.optional(),
  hora: z
    .string()
    .regex(HHMM, 'La hora debe tener formato HH:MM')
    .nullable()
    .optional(),
  fechaRealizada: fechaSchema.nullable().optional(),
  ubicacionTipo: z.enum(['DEPARTAMENTO', 'PARQUEO', 'BAULERA', 'AREA_COMUN']).optional(),
  idDepartamento: z.number().int().positive().nullable().optional(),
  idParqueo: z.number().int().positive().nullable().optional(),
  idBaulera: z.number().int().positive().nullable().optional(),
  areaComun: z
    .string()
    .trim()
    .max(100, 'El área común no puede exceder los 100 caracteres')
    .nullable()
    .optional(),
  proveedor: z.string().trim().max(150).nullable().optional(),
  responsable: z.string().trim().max(150).nullable().optional(),
  costo: z
    .number({ invalid_type_error: 'El costo debe ser numérico' })
    .min(0, 'El costo debe ser mayor o igual a 0')
    .nullable()
    .optional(),
});

interface MantenimientoRow {
  idMantenimiento: number;
  titulo: string;
  descripcion: string | null;
  tipo: string;
  estado: string;
  fechaProgramada: Date;
  hora: string | null;
  fechaRealizada: Date | null;
  ubicacionTipo: string;
  idDepartamento: number | null;
  idParqueo: number | null;
  idBaulera: number | null;
  areaComun: string | null;
  proveedor: string | null;
  responsable: string | null;
  costo: Prisma.Decimal | null;
  idUsuarioRegistro: number | null;
  fechaCreacion: Date;
  fechaActualizacion: Date;
}

function serializarMantenimiento(m: MantenimientoRow) {
  return {
    idMantenimiento: m.idMantenimiento,
    titulo: m.titulo,
    descripcion: m.descripcion,
    tipo: m.tipo,
    estado: m.estado,
    fechaProgramada: m.fechaProgramada.toISOString().slice(0, 10),
    hora: m.hora,
    fechaRealizada: m.fechaRealizada ? m.fechaRealizada.toISOString().slice(0, 10) : null,
    ubicacionTipo: m.ubicacionTipo,
    idDepartamento: m.idDepartamento,
    idParqueo: m.idParqueo,
    idBaulera: m.idBaulera,
    areaComun: m.areaComun,
    proveedor: m.proveedor,
    responsable: m.responsable,
    costo: m.costo !== null ? Number(m.costo) : null,
    idUsuarioRegistro: m.idUsuarioRegistro,
    fechaCreacion: m.fechaCreacion,
    fechaActualizacion: m.fechaActualizacion,
  };
}

async function validarUbicacionCoherente(ubicacion: {
  ubicacionTipo: string;
  idDepartamento: number | null;
  idParqueo: number | null;
  idBaulera: number | null;
}): Promise<void> {
  const { ubicacionTipo, idDepartamento, idParqueo, idBaulera } = ubicacion;

  if (ubicacionTipo === 'DEPARTAMENTO') {
    if (!idDepartamento || idParqueo !== null || idBaulera !== null) {
      throw new ErrorNegocio(
        400,
        'Para ubicación DEPARTAMENTO debes indicar solo idDepartamento'
      );
    }
    const depto = await prisma.departamento.findUnique({ where: { idDepartamento } });
    if (!depto) {
      throw new ErrorNegocio(404, `Departamento con ID ${idDepartamento} no encontrado`);
    }
    return;
  }

  if (ubicacionTipo === 'PARQUEO') {
    if (!idParqueo || idDepartamento !== null || idBaulera !== null) {
      throw new ErrorNegocio(400, 'Para ubicación PARQUEO debes indicar solo idParqueo');
    }
    const parqueo = await prisma.parqueo.findUnique({ where: { idParqueo } });
    if (!parqueo) {
      throw new ErrorNegocio(404, `Parqueo con ID ${idParqueo} no encontrado`);
    }
    return;
  }

  if (ubicacionTipo === 'BAULERA') {
    if (!idBaulera || idDepartamento !== null || idParqueo !== null) {
      throw new ErrorNegocio(400, 'Para ubicación BAULERA debes indicar solo idBaulera');
    }
    const baulera = await prisma.baulera.findUnique({ where: { idBaulera } });
    if (!baulera) {
      throw new ErrorNegocio(404, `Baulera con ID ${idBaulera} no encontrada`);
    }
    return;
  }

  if (ubicacionTipo === 'AREA_COMUN') {
    if (idDepartamento !== null || idParqueo !== null || idBaulera !== null) {
      throw new ErrorNegocio(
        400,
        'Para ubicación AREA_COMUN no debes enviar idDepartamento, idParqueo ni idBaulera'
      );
    }
  }
}

// ── GET /api/v1/mantenimientos ───────────────────────────────────────────────
mantenimientosRouter.get(
  '/',
  authorizeRoles('Administrador', 'Directorio'),
  async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { estado, tipo, desde, hasta } = req.query;
      const where: Prisma.MantenimientoWhereInput = {};

      if (estado && String(estado).trim() !== '') {
        where.estado = String(estado).trim();
      }
      if (tipo && String(tipo).trim() !== '') {
        where.tipo = String(tipo).trim();
      }
      if ((desde && String(desde).trim() !== '') || (hasta && String(hasta).trim() !== '')) {
        const fechaFilter: Prisma.DateTimeFilter = {};
        if (desde && String(desde).trim() !== '') {
          const desdeStr = String(desde).trim();
          if (!YMD.test(desdeStr)) {
            throw new ErrorNegocio(400, 'El filtro desde debe tener formato YYYY-MM-DD');
          }
          fechaFilter.gte = parseFechaUTC(desdeStr);
        }
        if (hasta && String(hasta).trim() !== '') {
          const hastaStr = String(hasta).trim();
          if (!YMD.test(hastaStr)) {
            throw new ErrorNegocio(400, 'El filtro hasta debe tener formato YYYY-MM-DD');
          }
          fechaFilter.lte = parseFechaUTC(hastaStr);
        }
        where.fechaProgramada = fechaFilter;
      }

      const lista = await prisma.mantenimiento.findMany({
        where,
        orderBy: [{ fechaProgramada: 'asc' }, { idMantenimiento: 'asc' }],
        take: 200,
      });

      const data = lista.map(serializarMantenimiento);
      res.json({
        data,
        meta: { total: data.length },
      });
    } catch (err) {
      responderError(err, res, next);
    }
  }
);

// ── GET /api/v1/mantenimientos/:id ───────────────────────────────────────────
mantenimientosRouter.get(
  '/:id',
  authorizeRoles('Administrador', 'Directorio'),
  async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = parseInt(req.params.id, 10);
      if (Number.isNaN(id) || id <= 0) {
        throw new ErrorNegocio(400, 'ID de mantenimiento inválido');
      }

      const mantenimiento = await prisma.mantenimiento.findUnique({
        where: { idMantenimiento: id },
      });
      if (!mantenimiento) {
        throw new ErrorNegocio(404, `Mantenimiento con ID ${id} no encontrado`);
      }

      res.json({ data: serializarMantenimiento(mantenimiento) });
    } catch (err) {
      responderError(err, res, next);
    }
  }
);

// ── POST /api/v1/mantenimientos ──────────────────────────────────────────────
mantenimientosRouter.post(
  '/',
  authorizeRoles('Administrador', 'Directorio'),
  async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const parsed = crearMantenimientoSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: 'Validation Error',
          message: 'Datos inválidos para registrar el mantenimiento',
          details: parsed.error.flatten().fieldErrors,
        });
        return;
      }

      const d = parsed.data;
      const idDepartamento = d.idDepartamento ?? null;
      const idParqueo = d.idParqueo ?? null;
      const idBaulera = d.idBaulera ?? null;

      await validarUbicacionCoherente({
        ubicacionTipo: d.ubicacionTipo,
        idDepartamento,
        idParqueo,
        idBaulera,
      });

      const idUsuarioRegistro = req.user?.idUsuario ?? null;

      const creado = await prisma.$transaction(async (tx) => {
        const nuevo = await tx.mantenimiento.create({
          data: {
            titulo: d.titulo,
            descripcion: d.descripcion ?? null,
            tipo: d.tipo,
            estado: 'PROGRAMADO',
            fechaProgramada: parseFechaUTC(d.fechaProgramada),
            hora: d.hora ?? null,
            fechaRealizada: d.fechaRealizada ? parseFechaUTC(d.fechaRealizada) : null,
            ubicacionTipo: d.ubicacionTipo,
            idDepartamento,
            idParqueo,
            idBaulera,
            areaComun: d.areaComun ?? null,
            proveedor: d.proveedor ?? null,
            responsable: d.responsable ?? null,
            costo: d.costo !== undefined && d.costo !== null ? d.costo : null,
            idUsuarioRegistro,
          },
        });

        const serializado = serializarMantenimiento(nuevo);

        await auditoriaService.registrarEvento({
          tablaAfectada: 'mantenimientos',
          idRegistro: String(nuevo.idMantenimiento),
          accion: 'CREAR_MANTENIMIENTO',
          resultado: 'EXITO',
          datosNuevos: serializado,
          idUsuario: idUsuarioRegistro,
          tx,
        });

        return serializado;
      }, FINANZAS_TX_OPTIONS);

      res.status(201).json({
        message: 'Mantenimiento registrado exitosamente',
        data: creado,
      });
    } catch (err) {
      responderError(err, res, next);
    }
  }
);

// ── PUT /api/v1/mantenimientos/:id ───────────────────────────────────────────
mantenimientosRouter.put(
  '/:id',
  authorizeRoles('Administrador', 'Directorio'),
  async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = parseInt(req.params.id, 10);
      if (Number.isNaN(id) || id <= 0) {
        throw new ErrorNegocio(400, 'ID de mantenimiento inválido');
      }

      const parsed = actualizarMantenimientoSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: 'Validation Error',
          message: 'Datos inválidos para actualizar el mantenimiento',
          details: parsed.error.flatten().fieldErrors,
        });
        return;
      }

      const existente = await prisma.mantenimiento.findUnique({
        where: { idMantenimiento: id },
      });
      if (!existente) {
        throw new ErrorNegocio(404, `Mantenimiento con ID ${id} no encontrado`);
      }

      if (!puedeEditar(existente.estado)) {
        throw new ErrorNegocio(
          409,
          `No se puede editar un mantenimiento en estado ${existente.estado}`
        );
      }

      const d = parsed.data;

      if (d.estado !== undefined) {
        const validacion = validarCambioEstado(existente.estado, d.estado);
        if (!validacion.ok) {
          throw new ErrorNegocio(409, validacion.mensaje);
        }
      }

      const cambioTipoUbicacion =
        d.ubicacionTipo !== undefined && d.ubicacionTipo !== existente.ubicacionTipo;
      const ubicacionTipoFinal = d.ubicacionTipo ?? existente.ubicacionTipo;

      const idDepartamentoFinal =
        d.idDepartamento !== undefined
          ? d.idDepartamento
          : cambioTipoUbicacion
            ? null
            : existente.idDepartamento;
      const idParqueoFinal =
        d.idParqueo !== undefined
          ? d.idParqueo
          : cambioTipoUbicacion
            ? null
            : existente.idParqueo;
      const idBauleraFinal =
        d.idBaulera !== undefined
          ? d.idBaulera
          : cambioTipoUbicacion
            ? null
            : existente.idBaulera;

      await validarUbicacionCoherente({
        ubicacionTipo: ubicacionTipoFinal,
        idDepartamento: idDepartamentoFinal,
        idParqueo: idParqueoFinal,
        idBaulera: idBauleraFinal,
      });

      let fechaRealizadaData: Date | null | undefined = undefined;
      if (d.fechaRealizada !== undefined) {
        fechaRealizadaData = d.fechaRealizada ? parseFechaUTC(d.fechaRealizada) : null;
      } else if (d.estado === 'COMPLETADO' && !existente.fechaRealizada) {
        fechaRealizadaData = parseFechaUTC(hoyLaPaz());
      }

      const datosAnteriores = serializarMantenimiento(existente);
      const idUsuario = req.user?.idUsuario ?? null;

      const actualizado = await prisma.$transaction(async (tx) => {
        const updated = await tx.mantenimiento.update({
          where: { idMantenimiento: id },
          data: {
            titulo: d.titulo !== undefined ? d.titulo : undefined,
            descripcion: d.descripcion !== undefined ? d.descripcion : undefined,
            tipo: d.tipo !== undefined ? d.tipo : undefined,
            estado: d.estado !== undefined ? d.estado : undefined,
            fechaProgramada:
              d.fechaProgramada !== undefined ? parseFechaUTC(d.fechaProgramada) : undefined,
            hora: d.hora !== undefined ? d.hora : undefined,
            fechaRealizada: fechaRealizadaData,
            ubicacionTipo: ubicacionTipoFinal,
            idDepartamento: idDepartamentoFinal,
            idParqueo: idParqueoFinal,
            idBaulera: idBauleraFinal,
            areaComun: d.areaComun !== undefined ? d.areaComun : undefined,
            proveedor: d.proveedor !== undefined ? d.proveedor : undefined,
            responsable: d.responsable !== undefined ? d.responsable : undefined,
            costo: d.costo !== undefined ? d.costo : undefined,
            fechaActualizacion: new Date(),
          },
        });

        const datosNuevos = serializarMantenimiento(updated);

        await auditoriaService.registrarEvento({
          tablaAfectada: 'mantenimientos',
          idRegistro: String(updated.idMantenimiento),
          accion: 'ACTUALIZAR_MANTENIMIENTO',
          resultado: 'EXITO',
          datosAnteriores,
          datosNuevos,
          idUsuario,
          tx,
        });

        return datosNuevos;
      }, FINANZAS_TX_OPTIONS);

      res.json({
        message: 'Mantenimiento actualizado exitosamente',
        data: actualizado,
      });
    } catch (err) {
      responderError(err, res, next);
    }
  }
);

// ── DELETE /api/v1/mantenimientos/:id ────────────────────────────────────────
mantenimientosRouter.delete(
  '/:id',
  authorizeRoles('Administrador'),
  async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = parseInt(req.params.id, 10);
      if (Number.isNaN(id) || id <= 0) {
        throw new ErrorNegocio(400, 'ID de mantenimiento inválido');
      }

      const existente = await prisma.mantenimiento.findUnique({
        where: { idMantenimiento: id },
      });
      if (!existente) {
        throw new ErrorNegocio(404, `Mantenimiento con ID ${id} no encontrado`);
      }

      if (!puedeEliminar(existente.estado)) {
        throw new ErrorNegocio(
          409,
          `No se puede eliminar un mantenimiento en estado ${existente.estado}; si ya no corresponde, se debe cancelar.`
        );
      }

      const datosAnteriores = serializarMantenimiento(existente);
      const idUsuario = req.user?.idUsuario ?? null;

      await prisma.$transaction(async (tx) => {
        await tx.mantenimiento.delete({
          where: { idMantenimiento: id },
        });

        await auditoriaService.registrarEvento({
          tablaAfectada: 'mantenimientos',
          idRegistro: String(id),
          accion: 'ELIMINAR_MANTENIMIENTO',
          resultado: 'EXITO',
          datosAnteriores,
          idUsuario,
          tx,
        });
      }, FINANZAS_TX_OPTIONS);

      res.json({
        message: 'Mantenimiento eliminado exitosamente',
      });
    } catch (err) {
      responderError(err, res, next);
    }
  }
);
