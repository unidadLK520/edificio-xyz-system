// backend/src/routes/agenda.routes.ts
// Gestión de Agenda (GET, POST, PUT, DELETE /api/v1/agenda)

import { Router, Response, NextFunction, IRouter } from 'express';
import { prisma } from '@edificio-xyz/database';
import { z } from 'zod';
import { authMiddleware, AuthRequest } from '../middlewares/auth.middleware';
import { authorizeRoles } from '../middlewares/role.middleware';
import { FINANZAS_TX_OPTIONS } from '../middlewares/finanzas-permissions.middleware';
import { auditoriaService } from '../modules/auditoria';
import { combinarAgenda } from '../modules/agenda/agenda.puro';

export const agendaRouter: IRouter = Router();
agendaRouter.use(authMiddleware);

const YMD = /^\d{4}-\d{2}-\d{2}$/;
const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;
const MAX_RANGO_DIAS = 93;
const MS_POR_DIA = 1000 * 60 * 60 * 24;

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

function parseFechaUTC(fecha: string, nombreCampo = 'fecha'): Date {
  if (!YMD.test(fecha)) {
    throw new ErrorNegocio(400, `El parámetro ${nombreCampo} debe tener formato YYYY-MM-DD`);
  }
  const d = new Date(`${fecha}T00:00:00Z`);
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== fecha) {
    throw new ErrorNegocio(400, `Fecha calendario inválida en ${nombreCampo}: ${fecha}`);
  }
  return d;
}

const fechaSchema = z
  .string({ required_error: 'La fecha es obligatoria' })
  .regex(YMD, 'La fecha debe tener formato YYYY-MM-DD')
  .refine((val) => {
    const d = new Date(`${val}T00:00:00Z`);
    return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === val;
  }, 'Fecha calendario inválida');

const crearEventoSchema = z.object({
  titulo: z
    .string({ required_error: 'El título es obligatorio' })
    .trim()
    .min(1, 'El título es obligatorio')
    .max(200, 'El título no puede exceder los 200 caracteres'),
  fecha: fechaSchema,
  hora: z
    .string()
    .regex(HHMM, 'La hora debe tener formato HH:MM')
    .nullable()
    .optional(),
  categoria: z.enum(['ASAMBLEA', 'REUNION'], {
    required_error: 'La categoría es obligatoria',
    invalid_type_error: 'La categoría debe ser ASAMBLEA o REUNION',
  }),
  descripcion: z.string().trim().nullable().optional(),
  responsable: z
    .string()
    .trim()
    .max(150, 'El responsable no puede exceder los 150 caracteres')
    .nullable()
    .optional(),
});

const actualizarEventoSchema = crearEventoSchema.partial();

// ── GET /api/v1/agenda ───────────────────────────────────────────────────────
agendaRouter.get(
  '/',
  authorizeRoles('Administrador', 'Directorio', 'Copropietario'),
  async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const desdeRaw = typeof req.query.desde === 'string' ? req.query.desde.trim() : '';
      const hastaRaw = typeof req.query.hasta === 'string' ? req.query.hasta.trim() : '';

      if (!desdeRaw || !hastaRaw) {
        throw new ErrorNegocio(
          400,
          'Los parámetros desde y hasta son obligatorios en formato YYYY-MM-DD'
        );
      }

      const desdeDate = parseFechaUTC(desdeRaw, 'desde');
      const hastaDate = parseFechaUTC(hastaRaw, 'hasta');

      if (desdeDate.getTime() > hastaDate.getTime()) {
        throw new ErrorNegocio(400, 'La fecha desde no puede ser mayor a la fecha hasta');
      }

      const diffDias = (hastaDate.getTime() - desdeDate.getTime()) / MS_POR_DIA;
      if (diffDias > MAX_RANGO_DIAS) {
        throw new ErrorNegocio(
          400,
          `El rango máximo permitido es de ${MAX_RANGO_DIAS} días`
        );
      }

      const [eventos, mantenimientos] = await Promise.all([
        prisma.agendaEvento.findMany({
          where: {
            fecha: { gte: desdeDate, lte: hastaDate },
          },
        }),
        prisma.mantenimiento.findMany({
          where: {
            fechaProgramada: { gte: desdeDate, lte: hastaDate },
          },
        }),
      ]);

      const data = combinarAgenda(eventos, mantenimientos);
      res.json({
        data,
        meta: {
          desde: desdeRaw,
          hasta: hastaRaw,
          total: data.length,
        },
      });
    } catch (err) {
      responderError(err, res, next);
    }
  }
);

// ── POST /api/v1/agenda ──────────────────────────────────────────────────────
agendaRouter.post(
  '/',
  authorizeRoles('Administrador', 'Directorio'),
  async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const parsed = crearEventoSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: 'Validation Error',
          message: 'Datos inválidos para registrar el evento de agenda',
          details: parsed.error.flatten().fieldErrors,
        });
        return;
      }

      const d = parsed.data;
      const idUsuarioRegistro = req.user?.idUsuario ?? null;

      const creado = await prisma.$transaction(async (tx) => {
        const nuevo = await tx.agendaEvento.create({
          data: {
            titulo: d.titulo,
            fecha: parseFechaUTC(d.fecha, 'fecha'),
            hora: d.hora ?? null,
            categoria: d.categoria,
            descripcion: d.descripcion ?? null,
            responsable: d.responsable ?? null,
            idUsuarioRegistro,
          },
        });

        const eventoSerializado = combinarAgenda([nuevo], [])[0];

        await auditoriaService.registrarEvento({
          tablaAfectada: 'agenda_eventos',
          idRegistro: String(nuevo.idEvento),
          accion: 'CREAR_EVENTO_AGENDA',
          resultado: 'EXITO',
          datosNuevos: {
            idEvento: nuevo.idEvento,
            titulo: nuevo.titulo,
            fecha: nuevo.fecha.toISOString().slice(0, 10),
            hora: nuevo.hora,
            categoria: nuevo.categoria,
            descripcion: nuevo.descripcion,
            responsable: nuevo.responsable,
          },
          idUsuario: idUsuarioRegistro,
          tx,
        });

        return eventoSerializado;
      }, FINANZAS_TX_OPTIONS);

      res.status(201).json({
        message: 'Evento de agenda creado exitosamente',
        data: creado,
      });
    } catch (err) {
      responderError(err, res, next);
    }
  }
);

// ── PUT /api/v1/agenda/:id ───────────────────────────────────────────────────
agendaRouter.put(
  '/:id',
  authorizeRoles('Administrador', 'Directorio'),
  async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = parseInt(req.params.id, 10);
      if (Number.isNaN(id) || id <= 0) {
        throw new ErrorNegocio(400, 'ID de evento inválido');
      }

      const parsed = actualizarEventoSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: 'Validation Error',
          message: 'Datos inválidos para actualizar el evento de agenda',
          details: parsed.error.flatten().fieldErrors,
        });
        return;
      }

      const existente = await prisma.agendaEvento.findUnique({
        where: { idEvento: id },
      });
      if (!existente) {
        throw new ErrorNegocio(404, `Evento de agenda con ID ${id} no encontrado`);
      }

      const d = parsed.data;
      const datosAnteriores = {
        idEvento: existente.idEvento,
        titulo: existente.titulo,
        fecha: existente.fecha.toISOString().slice(0, 10),
        hora: existente.hora,
        categoria: existente.categoria,
        descripcion: existente.descripcion,
        responsable: existente.responsable,
      };
      const idUsuario = req.user?.idUsuario ?? null;

      const actualizado = await prisma.$transaction(async (tx) => {
        const updated = await tx.agendaEvento.update({
          where: { idEvento: id },
          data: {
            titulo: d.titulo !== undefined ? d.titulo : undefined,
            fecha: d.fecha !== undefined ? parseFechaUTC(d.fecha, 'fecha') : undefined,
            hora: d.hora !== undefined ? d.hora : undefined,
            categoria: d.categoria !== undefined ? d.categoria : undefined,
            descripcion: d.descripcion !== undefined ? d.descripcion : undefined,
            responsable: d.responsable !== undefined ? d.responsable : undefined,
          },
        });

        await auditoriaService.registrarEvento({
          tablaAfectada: 'agenda_eventos',
          idRegistro: String(updated.idEvento),
          accion: 'ACTUALIZAR_EVENTO_AGENDA',
          resultado: 'EXITO',
          datosAnteriores,
          datosNuevos: {
            idEvento: updated.idEvento,
            titulo: updated.titulo,
            fecha: updated.fecha.toISOString().slice(0, 10),
            hora: updated.hora,
            categoria: updated.categoria,
            descripcion: updated.descripcion,
            responsable: updated.responsable,
          },
          idUsuario,
          tx,
        });

        return combinarAgenda([updated], [])[0];
      }, FINANZAS_TX_OPTIONS);

      res.json({
        message: 'Evento de agenda actualizado exitosamente',
        data: actualizado,
      });
    } catch (err) {
      responderError(err, res, next);
    }
  }
);

// ── DELETE /api/v1/agenda/:id ────────────────────────────────────────────────
agendaRouter.delete(
  '/:id',
  authorizeRoles('Administrador'),
  async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = parseInt(req.params.id, 10);
      if (Number.isNaN(id) || id <= 0) {
        throw new ErrorNegocio(400, 'ID de evento inválido');
      }

      const existente = await prisma.agendaEvento.findUnique({
        where: { idEvento: id },
      });
      if (!existente) {
        throw new ErrorNegocio(404, `Evento de agenda con ID ${id} no encontrado`);
      }

      const datosAnteriores = {
        idEvento: existente.idEvento,
        titulo: existente.titulo,
        fecha: existente.fecha.toISOString().slice(0, 10),
        hora: existente.hora,
        categoria: existente.categoria,
        descripcion: existente.descripcion,
        responsable: existente.responsable,
      };
      const idUsuario = req.user?.idUsuario ?? null;

      await prisma.$transaction(async (tx) => {
        await tx.agendaEvento.delete({
          where: { idEvento: id },
        });

        await auditoriaService.registrarEvento({
          tablaAfectada: 'agenda_eventos',
          idRegistro: String(id),
          accion: 'ELIMINAR_EVENTO_AGENDA',
          resultado: 'EXITO',
          datosAnteriores,
          idUsuario,
          tx,
        });
      }, FINANZAS_TX_OPTIONS);

      res.json({
        message: 'Evento de agenda eliminado exitosamente',
      });
    } catch (err) {
      responderError(err, res, next);
    }
  }
);
