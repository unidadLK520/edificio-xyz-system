const MESES_ES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

const MAX_LINEAS_PERIODOS = 12;

const round2 = (n: number): number => Math.round(n * 100) / 100;

export interface ExpensaMorosaMensaje {
  periodo: string | Date;
  saldoPendiente: number;
}

export interface DatosMensajeMora {
  nombrePropietario: string;
  numeroDepartamento: string;
  detalleExpensas: ExpensaMorosaMensaje[];
}

export interface MensajeMoraResultado {
  texto: string;
  total: number;
  periodos: string[];
}

function extraerPeriodoYM(periodo: string | Date): string {
  const iso = periodo instanceof Date ? periodo.toISOString() : String(periodo);
  return iso.slice(0, 7);
}

function formatearMesAnio(ym: string): string {
  const [anio, mesStr] = ym.split('-');
  const mesIdx = Number(mesStr) - 1;
  const mesNombre = MESES_ES[mesIdx] || mesStr;
  return `${mesNombre} ${anio}`;
}

export function construirMensajeMoraWhatsapp(datos: DatosMensajeMora): MensajeMoraResultado {
  const porPeriodo = new Map<string, number>();
  for (const exp of datos.detalleExpensas) {
    const ym = extraerPeriodoYM(exp.periodo);
    const monto = round2(Number(exp.saldoPendiente));
    porPeriodo.set(ym, round2((porPeriodo.get(ym) || 0) + monto));
  }

  const ordenados = Array.from(porPeriodo.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([ym, monto]) => ({ ym, monto: round2(monto) }));

  const total = round2(ordenados.reduce((acc, item) => acc + item.monto, 0));
  const periodos = ordenados.map((item) => item.ym);

  const visibles = ordenados.slice(0, MAX_LINEAS_PERIODOS);
  const lineasPeriodos = visibles.map(
    (item) => `${formatearMesAnio(item.ym)}: Bs. ${item.monto.toFixed(2)}`
  );

  if (ordenados.length > MAX_LINEAS_PERIODOS) {
    lineasPeriodos.push(`y ${ordenados.length - MAX_LINEAS_PERIODOS} períodos más`);
  }

  const nombre = datos.nombrePropietario.trim() || 'Propietario';
  const lineas = [
    `Estimado/a ${nombre},`,
    `Le informamos que el Dpto ${datos.numeroDepartamento} registra expensas vencidas pendientes de pago.`,
    '',
    'Detalle de períodos pendientes:',
    ...lineasPeriodos,
    '',
    `Total adeudado: Bs. ${total.toFixed(2)}`,
    'Puede realizar su pago con el Código QR de cobro o consultando en administración.',
  ];

  return {
    texto: lineas.join('\n'),
    total,
    periodos,
  };
}
