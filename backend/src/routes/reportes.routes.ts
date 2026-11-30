// backend/src/routes/reportes.routes.ts

import { Router, Response, NextFunction, IRouter } from 'express';
import { authMiddleware, AuthRequest } from '../middlewares/auth.middleware';
import { authorizeRoles } from '../middlewares/role.middleware';
import {
  notificarMorosoWhatsapp,
  obtenerBalance,
  obtenerEstadoFinanciero,
  obtenerFlujoCaja,
  obtenerHistorialPagosDepartamento,
  obtenerIngresosEgresos,
} from '../modules/reportes';

export const reportesRouter: IRouter = Router();

reportesRouter.use(authMiddleware);
reportesRouter.use(authorizeRoles('Administrador', 'Directorio'));
reportesRouter.use((_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  next();
});

reportesRouter.get(
  '/balance',
  async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const anioRaw = req.query.anio;
      if (!anioRaw || !/^\d{4}$/.test(String(anioRaw))) {
        res.status(400).json({ error: 'Bad Request', message: 'Parámetro anio inválido (YYYY)' });
        return;
      }
      const anio = parseInt(String(anioRaw), 10);
      let mes: number | undefined;
      if (req.query.mes !== undefined) {
        const mesNum = parseInt(String(req.query.mes), 10);
        if (isNaN(mesNum) || mesNum < 1 || mesNum > 12) {
          res.status(400).json({ error: 'Bad Request', message: 'Parámetro mes inválido (1-12)' });
          return;
        }
        mes = mesNum;
      }

      const data = await obtenerBalance(anio, mes);
      res.json(data);
    } catch (err) {
      next(err);
    }
  }
);

reportesRouter.get(
  '/ingresos-egresos',
  async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { desde, hasta, tipo, page = '1', limit = '50' } = req.query;
      if (!desde || !hasta) {
        res.status(400).json({ error: 'Bad Request', message: 'Los parámetros desde y hasta son obligatorios' });
        return;
      }

      let tipoFiltro: 'Ingreso' | 'Egreso' | undefined;
      if (tipo !== undefined && String(tipo) !== '') {
        if (tipo !== 'Ingreso' && tipo !== 'Egreso') {
          res.status(400).json({ error: 'Bad Request', message: "tipo debe ser 'Ingreso' o 'Egreso'" });
          return;
        }
        tipoFiltro = tipo;
      }

      const pageNum = Math.max(1, parseInt(String(page), 10) || 1);
      const rawLimit = parseInt(String(limit), 10) || 50;
      const limitNum = Math.min(200, Math.max(1, rawLimit));

      const data = await obtenerIngresosEgresos({
        desde: String(desde),
        hasta: String(hasta),
        tipo: tipoFiltro,
        page: pageNum,
        limit: limitNum,
      });
      res.json(data);
    } catch (err) {
      next(err);
    }
  }
);

reportesRouter.get(
  '/flujo-caja',
  async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const desde = req.query.desde ? String(req.query.desde) : undefined;
      const hasta = req.query.hasta ? String(req.query.hasta) : undefined;
      const data = await obtenerFlujoCaja({ desde, hasta });
      res.json(data);
    } catch (err) {
      next(err);
    }
  }
);

reportesRouter.get(
  '/historial-pagos/:idDepartamento',
  async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const idDepartamento = parseInt(req.params.idDepartamento, 10);
      if (isNaN(idDepartamento) || idDepartamento <= 0) {
        res.status(400).json({ error: 'Bad Request', message: 'ID de departamento inválido' });
        return;
      }
      const desde = req.query.desde ? String(req.query.desde) : undefined;
      const hasta = req.query.hasta ? String(req.query.hasta) : undefined;
      const data = await obtenerHistorialPagosDepartamento({ idDepartamento, desde, hasta });
      res.json(data);
    } catch (err) {
      next(err);
    }
  }
);

reportesRouter.get(
  '/estado-financiero',
  async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      let anio: number | undefined;
      let mes: number | undefined;
      if (req.query.anio !== undefined) {
        if (!/^\d{4}$/.test(String(req.query.anio))) {
          res.status(400).json({ error: 'Bad Request', message: 'Parámetro anio inválido (YYYY)' });
          return;
        }
        anio = parseInt(String(req.query.anio), 10);
      }
      if (req.query.mes !== undefined) {
        const mesNum = parseInt(String(req.query.mes), 10);
        if (isNaN(mesNum) || mesNum < 1 || mesNum > 12) {
          res.status(400).json({ error: 'Bad Request', message: 'Parámetro mes inválido (1-12)' });
          return;
        }
        mes = mesNum;
      }

      const data = await obtenerEstadoFinanciero({ anio, mes });
      res.json(data);
    } catch (err) {
      next(err);
    }
  }
);

reportesRouter.post(
  '/morosos/:idDepartamento/whatsapp',
  authorizeRoles('Administrador'),
  async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const idDepartamento = parseInt(req.params.idDepartamento, 10);
      if (isNaN(idDepartamento) || idDepartamento <= 0) {
        res.status(400).json({ error: 'Bad Request', message: 'ID de departamento inválido' });
        return;
      }

      const data = await notificarMorosoWhatsapp(idDepartamento, req.user?.idUsuario);
      res.json(data);
    } catch (err: any) {
      if (err?.statusCode) {
        res.status(err.statusCode).json({ error: 'Error', message: err.message });
        return;
      }
      next(err);
    }
  }
);
