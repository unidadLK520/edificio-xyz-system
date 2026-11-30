export interface AnticipoPuroInput {
  saldo: number;
  vigenteDesde: string | null;
}

export interface CargoProyectadoInput {
  periodo: string;
  capital: number;
}

const round2 = (n: number): number => Math.round(n * 100) / 100;

export function repartirAnticiposEnCargos<T extends CargoProyectadoInput>(
  anticipos: AnticipoPuroInput[],
  cargos: T[]
): { cargos: Array<T & { anticipo: number }>; restantes: number[] } {
  const saldos = anticipos.map((a) => Math.max(0, round2(Number(a.saldo || 0))));

  const resultadoCargos = cargos.map((cargo) => {
    let pendiente = Math.max(0, round2(Number(cargo.capital || 0)));
    let aplicadoTotal = 0;

    for (let i = 0; i < anticipos.length; i++) {
      if (pendiente <= 0) break;
      if (saldos[i] <= 0) continue;

      const vig = anticipos[i].vigenteDesde;
      if (vig !== null && vig > cargo.periodo) continue;

      const tomar = round2(Math.min(pendiente, saldos[i]));
      if (tomar <= 0) continue;

      saldos[i] = Math.max(0, round2(saldos[i] - tomar));
      pendiente = Math.max(0, round2(pendiente - tomar));
      aplicadoTotal = round2(aplicadoTotal + tomar);
    }

    return {
      ...cargo,
      anticipo: aplicadoTotal,
    };
  });

  return {
    cargos: resultadoCargos,
    restantes: saldos,
  };
}
