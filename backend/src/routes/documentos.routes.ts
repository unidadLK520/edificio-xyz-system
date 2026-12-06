// backend/src/routes/documentos.routes.ts
// Gestión Documental Digital (Req. 11)
// Endpoints:
//   GET    /api/v1/documentos      — listar documentos con filtros por tipo y búsqueda
//   POST   /api/v1/documentos      — registrar/subir documento con auditoría
//   PUT    /api/v1/documentos/:id  — actualizar metadatos o archivo de un documento
//   DELETE /api/v1/documentos/:id  — eliminar documento con auditoría

import { Router, Response, NextFunction, IRouter } from 'express';
import { prisma } from '@edificio-xyz/database';
import { z } from 'zod';
import { authMiddleware, AuthRequest } from '../middlewares/auth.middleware';
import { authorizeRoles } from '../middlewares/role.middleware';
import { FINANZAS_TX_OPTIONS } from '../middlewares/finanzas-permissions.middleware';
import { auditoriaService } from '../modules/auditoria';

export const documentosRouter: IRouter = Router();
documentosRouter.use(authMiddleware);

const MAX_URL_LENGTH = 8 * 1024 * 1024; // Soporta URLs externas y archivos DataURL base64 de hasta ~5MB

const crearDocumentoSchema = z.object({
  tipoDocumento: z
    .string({ required_error: 'El tipo de documento es obligatorio' })
    .trim()
    .min(1, 'El tipo de documento es obligatorio')
    .max(30, 'El tipo de documento no puede exceder 30 caracteres'),
  nombre: z
    .string({ required_error: 'El nombre del documento es obligatorio' })
    .trim()
    .min(1, 'El nombre del documento es obligatorio')
    .max(200, 'El nombre no puede exceder 200 caracteres'),
  urlArchivo: z
    .string({ required_error: 'El archivo o enlace del documento es obligatorio' })
    .trim()
    .min(1, 'Debe adjuntar un archivo o ingresar una URL válida')
    .max(MAX_URL_LENGTH, 'El archivo adjunto excede el tamaño máximo permitido'),
  descripcion: z.string().trim().max(2000).optional().nullable(),
});

const actualizarDocumentoSchema = crearDocumentoSchema.partial();

// ── GET /api/v1/documentos ───────────────────────────────────────────────────
documentosRouter.get(
  '/',
  async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { tipo, buscar } = req.query;
      const where: any = {};

      if (tipo && String(tipo).trim() !== '' && String(tipo) !== 'Todos') {
        where.tipoDocumento = String(tipo).trim();
      }

      if (buscar && String(buscar).trim() !== '') {
        const term = String(buscar).trim();
        where.OR = [
          { nombre: { contains: term, mode: 'insensitive' } },
          { descripcion: { contains: term, mode: 'insensitive' } },
          { tipoDocumento: { contains: term, mode: 'insensitive' } },
        ];
      }

      const documentos = await prisma.documento.findMany({
        where,
        orderBy: { fechaSubida: 'desc' },
        include: {
          usuarioSubida: {
            select: {
              idUsuario: true,
              nombreUsuario: true,
            },
          },
        },
      });

      res.json({
        data: documentos,
        meta: { total: documentos.length },
      });
    } catch (error) {
      next(error);
    }
  }
);

// ── POST /api/v1/documentos ──────────────────────────────────────────────────
documentosRouter.post(
  '/',
  authorizeRoles('Administrador', 'Directorio'),
  async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const parsed = crearDocumentoSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: 'Validation Error',
          message: 'Datos inválidos para registrar el documento',
          details: parsed.error.flatten().fieldErrors,
        });
        return;
      }

      const { tipoDocumento, nombre, urlArchivo, descripcion } = parsed.data;
      const idUsuarioSubida = req.user?.idUsuario || null;

      const doc = await prisma.$transaction(async (tx) => {
        const creado = await tx.documento.create({
          data: {
            tipoDocumento,
            nombre,
            urlArchivo,
            descripcion: descripcion || null,
            idUsuarioSubida,
          },
          include: {
            usuarioSubida: {
              select: {
                idUsuario: true,
                nombreUsuario: true,
              },
            },
          },
        });

        await auditoriaService.registrarEvento({
          tablaAfectada: 'documentos',
          idRegistro: String(creado.idDocumento),
          accion: 'CREAR_DOCUMENTO',
          resultado: 'EXITO',
          datosNuevos: {
            idDocumento: creado.idDocumento,
            tipoDocumento: creado.tipoDocumento,
            nombre: creado.nombre,
            esArchivoLocal: creado.urlArchivo.startsWith('data:'),
          },
          idUsuario: idUsuarioSubida,
          tx,
        });

        return creado;
      }, FINANZAS_TX_OPTIONS);

      res.status(201).json({
        message: 'Documento registrado exitosamente en el repositorio digital',
        data: doc,
      });
    } catch (error) {
      next(error);
    }
  }
);

// ── PUT /api/v1/documentos/:id ───────────────────────────────────────────────
documentosRouter.put(
  '/:id',
  authorizeRoles('Administrador', 'Directorio'),
  async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const idDocumento = parseInt(req.params.id, 10);
      if (isNaN(idDocumento) || idDocumento <= 0) {
        res.status(400).json({ error: 'Bad Request', message: 'ID de documento inválido' });
        return;
      }

      const parsed = actualizarDocumentoSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: 'Validation Error',
          message: 'Datos inválidos para actualizar el documento',
          details: parsed.error.flatten().fieldErrors,
        });
        return;
      }

      const existente = await prisma.documento.findUnique({ where: { idDocumento } });
      if (!existente) {
        res.status(404).json({ error: 'Not Found', message: 'Documento no encontrado' });
        return;
      }

      const idUsuario = req.user?.idUsuario || null;

      const actualizado = await prisma.$transaction(async (tx) => {
        const updated = await tx.documento.update({
          where: { idDocumento },
          data: {
            ...(parsed.data.tipoDocumento !== undefined ? { tipoDocumento: parsed.data.tipoDocumento } : {}),
            ...(parsed.data.nombre !== undefined ? { nombre: parsed.data.nombre } : {}),
            ...(parsed.data.urlArchivo !== undefined ? { urlArchivo: parsed.data.urlArchivo } : {}),
            ...(parsed.data.descripcion !== undefined ? { descripcion: parsed.data.descripcion } : {}),
          },
          include: {
            usuarioSubida: {
              select: {
                idUsuario: true,
                nombreUsuario: true,
              },
            },
          },
        });

        await auditoriaService.registrarEvento({
          tablaAfectada: 'documentos',
          idRegistro: String(idDocumento),
          accion: 'ACTUALIZAR_DOCUMENTO',
          resultado: 'EXITO',
          datosAnteriores: {
            tipoDocumento: existente.tipoDocumento,
            nombre: existente.nombre,
            descripcion: existente.descripcion,
          },
          datosNuevos: {
            tipoDocumento: updated.tipoDocumento,
            nombre: updated.nombre,
            descripcion: updated.descripcion,
          },
          idUsuario,
          tx,
        });

        return updated;
      }, FINANZAS_TX_OPTIONS);

      res.json({
        message: 'Documento actualizado exitosamente',
        data: actualizado,
      });
    } catch (error) {
      next(error);
    }
  }
);

// ── DELETE /api/v1/documentos/:id ────────────────────────────────────────────
documentosRouter.delete(
  '/:id',
  authorizeRoles('Administrador'),
  async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const idDocumento = parseInt(req.params.id, 10);
      if (isNaN(idDocumento) || idDocumento <= 0) {
        res.status(400).json({ error: 'Bad Request', message: 'ID de documento inválido' });
        return;
      }

      const existente = await prisma.documento.findUnique({ where: { idDocumento } });
      if (!existente) {
        res.status(404).json({ error: 'Not Found', message: 'Documento no encontrado' });
        return;
      }

      const idUsuario = req.user?.idUsuario || null;

      await prisma.$transaction(async (tx) => {
        await tx.documento.delete({ where: { idDocumento } });

        await auditoriaService.registrarEvento({
          tablaAfectada: 'documentos',
          idRegistro: String(idDocumento),
          accion: 'ELIMINAR_DOCUMENTO',
          resultado: 'EXITO',
          datosAnteriores: {
            idDocumento: existente.idDocumento,
            tipoDocumento: existente.tipoDocumento,
            nombre: existente.nombre,
          },
          idUsuario,
          tx,
        });
      }, FINANZAS_TX_OPTIONS);

      res.json({
        message: 'Documento eliminado correctamente',
      });
    } catch (error) {
      next(error);
    }
  }
);
