export interface CuotasPlan {
  numCuotas: number;
  montoCuota: number;
  montoUltimaCuota: number;
}

export function calcularCuotasPlan(capitalPlan: number, numCuotas: number): CuotasPlan {
  if (typeof capitalPlan !== 'number' || !Number.isFinite(capitalPlan) || capitalPlan <= 0) {
    throw new Error('El capital a dividir debe ser mayor a cero');
  }

  if (!Number.isInteger(numCuotas) || numCuotas < 2 || numCuotas > 24) {
    throw new Error('La cantidad de cuotas debe ser un entero entre 2 y 24');
  }

  const centavos = Math.round(capitalPlan * 100);
  const base = Math.floor(centavos / numCuotas);
  const ultima = centavos - base * (numCuotas - 1);

  return {
    numCuotas,
    montoCuota: base / 100,
    montoUltimaCuota: ultima / 100,
  };
}
