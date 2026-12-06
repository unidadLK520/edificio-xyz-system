// backend/src/routes/index.ts
// Router principal — monta todos los sub-routers bajo /api/v1

import { Router, IRouter } from 'express';
import { healthRouter } from './health.routes';
import { authRouter } from './auth.routes';
import { departamentosRouter } from './departamentos.routes';
import { expensasRouter } from './expensas.routes';
import { movimientosRouter } from './movimientos.routes';
import { comunicadosRouter } from './comunicados.routes';
import { personalRouter } from './personal.routes';
import { unidadesRouter } from './unidades.routes';
import { auditoriaRouter } from './auditoria.routes';
import { tiposDepartamentoRouter } from './tipos-departamento.routes';
import { aguaRouter } from './agua.routes';
import { usuariosRouter } from '../modules/usuarios/usuarios.routes';
import { personasRouter } from '../modules/personas';

import { cajaRouter } from './caja.routes';
import { cuentasBancariasRouter } from './cuentas-bancarias.routes';
import { movimientosBancariosRouter } from './movimientos-bancarios.routes';
import { conciliacionRouter } from './conciliacion.routes';
import { cobroRouter } from './cobro.routes';
import { whatsappRouter } from './whatsapp.routes';
import { reportesRouter } from './reportes.routes';
import { documentosRouter } from './documentos.routes';
import { mantenimientosRouter } from './mantenimientos.routes';
import { inventarioRouter } from './inventario.routes';
import { agendaRouter } from './agenda.routes';
import { miCuentaRouter } from './mi-cuenta.routes';

export const router: IRouter = Router();

// Rutas públicas
router.use('/health', healthRouter);
router.use('/auth', authRouter);

// Rutas protegidas (auth requerido en cada router)
router.use('/usuarios', usuariosRouter);
//-----------------------------Giovani Quiroz------------------------
router.use('/personas', personasRouter);
router.use('/departamentos', departamentosRouter);
router.use('/tipos-departamento', tiposDepartamentoRouter);
router.use('/unidades', unidadesRouter);
router.use('/expensas', expensasRouter);
router.use('/movimientos', movimientosRouter);
router.use('/caja', cajaRouter);
router.use('/cuentas-bancarias', cuentasBancariasRouter);
router.use('/movimientos-bancarios', movimientosBancariosRouter);
router.use('/conciliacion', conciliacionRouter);
router.use('/comunicados', comunicadosRouter);
router.use('/personal', personalRouter);
router.use('/auditoria', auditoriaRouter);
router.use('/agua', aguaRouter);
router.use('/cobro', cobroRouter);
router.use('/whatsapp', whatsappRouter);
router.use('/reportes', reportesRouter);
router.use('/documentos', documentosRouter);
router.use('/mantenimientos', mantenimientosRouter);
router.use('/inventario', inventarioRouter);
router.use('/agenda', agendaRouter);
router.use('/mi-cuenta', miCuentaRouter);



