// backend/src/routes/inventario.routes.ts
// Resumen de inventario de departamentos, parqueos y bauleras (GET /api/v1/inventario/resumen)

import { Router, Response, NextFunction, IRouter } from 'express';
import { prisma } from '@edificio-xyz/database';
import { authMiddleware, AuthRequest } from '../middlewares/auth.middleware';
import { authorizeRoles } from '../middlewares/role.middleware';

export const inventarioRouter: IRouter = Router();
inventarioRouter.use(authMiddleware);

// ── GET /api/v1/inventario/resumen ───────────────────────────────────────────
inventarioRouter.get(
  '/resumen',
  authorizeRoles('Administrador', 'Directorio'),
  async (_req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const [deptosGroup, parqueosGroup, parqueosAsignados, baulerasGroup, baulerasAsignadas] =
        await Promise.all([
          prisma.departamento.groupBy({
            by: ['estado'],
            _count: { _all: true },
          }),
          prisma.parqueo.groupBy({
            by: ['estado'],
            _count: { _all: true },
          }),
          prisma.parqueo.count({
            where: { idDepartamento: { not: null } },
          }),
          prisma.baulera.groupBy({
            by: ['estado'],
            _count: { _all: true },
          }),
          prisma.baulera.count({
            where: { idDepartamento: { not: null } },
          }),
        ]);

      const mapearGrupo = (grupos: Array<{ estado: string; _count: { _all: number } }>) => {
        const porEstado = grupos.map((g) => ({
          estado: g.estado,
          cantidad: g._count._all,
        }));
        const total = porEstado.reduce((acc, item) => acc + item.cantidad, 0);
        return { total, porEstado };
      };

      const departamentos = mapearGrupo(deptosGroup);
      const parqueosBase = mapearGrupo(parqueosGroup);
      const baulerasBase = mapearGrupo(baulerasGroup);

      res.json({
        departamentos,
        parqueos: {
          total: parqueosBase.total,
          asignados: parqueosAsignados,
          porEstado: parqueosBase.porEstado,
        },
        bauleras: {
          total: baulerasBase.total,
          asignados: baulerasAsignadas,
          porEstado: baulerasBase.porEstado,
        },
        generadoEn: new Date().toISOString(),
      });
    } catch (err) {
      next(err);
    }
  }
);
