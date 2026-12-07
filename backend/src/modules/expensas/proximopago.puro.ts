// backend/src/modules/expensas/proximopago.puro.ts
// Cálculo puro de la próxima cuota sin cubrir de una expensa (con mora proporcional)

import { calcularCapitalPendiente, calcularMoraExpensa, ExpensaConPagosYAnticipos, ReglaMoraCalculo } from './expensas.service';
import { calcularCuotasPlan } from './plan-cobro.puro';

const round2 = (n: number): number => Math.round(n * 100) / 100;

export interface PlanCobroProximoPago {
  modalidad: string;
  numCuotas?: number | null;
  capitalPlan?: number | string | { toString(): string } | null;
}

export interface ExpensaParaProximoPago extends ExpensaConPagosYAnticipos {
  fechaVencimiento: string | Date;
  tasaInteresMora?: number | string | { toString(): string } | null;
  planCobro?: PlanCobroProximoPago | null;
}

export interface CalcularProximoPagoParams {
  expensa: ExpensaParaProximoPago;
  reglaMora?: ReglaMoraCalculo | null;
  fechaReferencia?: string | Date;
}

export interface ProximoPago {
  numeroCuota: number;
  capital: number;
  mora: number;
  total: number;
}

/**
 * Calcula la próxima cuota sin cubrir de una expensa.
 * - Si el capital pendiente es 0 o negativo: devuelve null.
 * - Pago total (sin plan o modalidad TOTAL): una sola cuota por todo el capital pendiente y toda la mora.
 * - En cuotas (modalidad CUOTAS): primera cuota no cubierta por pagos no anulados y anticipos aplicados,
 *   con mora proporcional al capital que cubre dicha cuota.
 */
export function calcularProximoPago(params: CalcularProximoPagoParams): ProximoPago | null {
  const { expensa, reglaMora, fechaReferencia } = params;

  const capitalPendiente = calcularCapitalPendiente(expensa);
  if (capitalPendiente <= 0) {
    return null;
  }

  let moraTotal = 0;
  const tasaExpensa = Number(expensa.tasaInteresMora || 0);
  if (reglaMora || tasaExpensa > 0) {
    const resMora = calcularMoraExpensa({
      capitalPendiente,
      fechaVencimiento: expensa.fechaVencimiento,
      fechaReferencia,
      regla: reglaMora || {
        tipoCalculo: 'PORCENTAJE',
        tasaInteres: tasaExpensa,
      },
      tasaInteresMora: tasaExpensa,
    });
    moraTotal = resMora.moraAcumulada;
  }

  const plan = expensa.planCobro;
  if (
    !plan ||
    plan.modalidad !== 'CUOTAS' ||
    plan.numCuotas === null ||
    plan.numCuotas === undefined ||
    plan.capitalPlan === null ||
    plan.capitalPlan === undefined
  ) {
    const capital = round2(capitalPendiente);
    const mora = round2(moraTotal);
    return {
      numeroCuota: 1,
      capital,
      mora,
      total: round2(capital + mora),
    };
  }

  const capitalPlan = Number(plan.capitalPlan);
  const cuotas = calcularCuotasPlan(capitalPlan, plan.numCuotas);
  const pagadoDesdePlan = Math.max(0, round2(capitalPlan - capitalPendiente));

  let numeroCuota = cuotas.numCuotas;
  let proximoCapital = capitalPendiente;

  for (let i = 1; i <= cuotas.numCuotas; i++) {
    const acumHastaCuota = i < cuotas.numCuotas ? round2(cuotas.montoCuota * i) : round2(capitalPlan);
    const faltanteCuota = round2(acumHastaCuota - pagadoDesdePlan);
    if (faltanteCuota > 0) {
      numeroCuota = i;
      proximoCapital = i === cuotas.numCuotas ? capitalPendiente : Math.min(faltanteCuota, capitalPendiente);
      break;
    }
  }

  proximoCapital = round2(proximoCapital);
  const mora =
    proximoCapital < capitalPendiente
      ? round2((moraTotal * proximoCapital) / capitalPendiente)
      : round2(moraTotal);

  return {
    numeroCuota,
    capital: proximoCapital,
    mora,
    total: round2(proximoCapital + mora),
  };
}
