// frontend\app\(copropietario)\mi-cuenta\constants.ts
import { ExpensaResidenteItem, UnidadPropietarioItem, RubroGastoComun } from './types'

export const RUBROS_GASTOS_COMUNES: RubroGastoComun[] = [
  { concepto: 'Seguridad y Vigilancia 24/7', totalPresupuesto: 5600.0, porcentaje: 36.13 },
  { concepto: 'Gastos de Administración Central', totalPresupuesto: 3500.0, porcentaje: 22.58 },
  { concepto: 'Limpieza e Insumos de Áreas Comunes', totalPresupuesto: 2200.0, porcentaje: 14.19 },
  { concepto: 'Mantenimiento Preventivo de Edificación', totalPresupuesto: 1500.0, porcentaje: 9.68 },
  { concepto: 'Imprevistos y Fondo Menor de Operación', totalPresupuesto: 900.0, porcentaje: 5.81 },
  { concepto: 'Electricidad de Áreas Comunes (ELFEC)', totalPresupuesto: 800.0, porcentaje: 5.16 },
  { concepto: 'Mantenimiento de Ascensor (Otis)', totalPresupuesto: 700.0, porcentaje: 4.52 },
  { concepto: 'Agua Potable Común y Cisterna (SEMAPA)', totalPresupuesto: 300.0, porcentaje: 1.94 },
]

export const TOTAL_GASTOS_COMUNES = 15500.0

export const EXPENSAS_305_SEED: ExpensaResidenteItem[] = [
  {
    id: 'EXP-2026-11-305',
    periodo: 'Noviembre 2026',
    vencimiento: '10/11/2026',
    deptoNumero: '305',
    tipologia: 'Tipo B (80 m²)',
    alicuota: 5.0,
    montoExpensa: 350.0,
    total: 380.0,
    estado: 'PENDIENTE',
    propietario: 'Juan Pérez',
    inquilino: 'María López'
  },
  {
    id: 'EXP-2026-10-305',
    periodo: 'Octubre 2026',
    vencimiento: '10/10/2026',
    deptoNumero: '305',
    tipologia: 'Tipo B (80 m²)',
    alicuota: 5.0,
    montoExpensa: 775.0,
    total: 775.0,
    estado: 'PENDIENTE',
    propietario: 'Juan Pérez',
    inquilino: 'María López'
  },
  {
    id: 'EXP-2026-09-305',
    periodo: 'Septiembre 2026',
    vencimiento: '10/09/2026',
    deptoNumero: '305',
    tipologia: 'Tipo B (80 m²)',
    alicuota: 5.0,
    montoExpensa: 775.0,
    total: 775.0,
    estado: 'PAGADA',
    fechaPago: '08/09/2026',
    metodoPago: 'Transferencia Bancaria (QR Simple)',
    nroComprobante: 'REC-2026-09-305',
    pagadoPor: 'María López',
    propietario: 'Juan Pérez',
    inquilino: 'María López'
  },
  {
    id: 'EXP-2026-08-305',
    periodo: 'Agosto 2026',
    vencimiento: '10/08/2026',
    deptoNumero: '305',
    tipologia: 'Tipo B (80 m²)',
    alicuota: 5.0,
    montoExpensa: 775.0,
    total: 775.0,
    estado: 'PAGADA',
    fechaPago: '05/08/2026',
    metodoPago: 'QR Simple Interbancario',
    nroComprobante: 'REC-2026-08-305',
    pagadoPor: 'María López',
    propietario: 'Juan Pérez',
    inquilino: 'María López'
  }
]

export const UNIDADES_PROPIETARIO_JUAN_PEREZ: UnidadPropietarioItem[] = [
  {
    numero: '305',
    tipo: 'Tipo B (80 m²)',
    areaM2: 80.0,
    alicuota: 5.0,
    estadoOcupacion: 'Alquilado',
    inquilinoNombre: 'María López',
    expensaMes: 775.0,
    estadoExpensa: 'Pendiente'
  },
  {
    numero: '306',
    tipo: 'Tipo B (80 m²)',
    areaM2: 80.0,
    alicuota: 5.0,
    estadoOcupacion: 'Desocupado',
    inquilinoNombre: undefined,
    expensaMes: 775.0,
    estadoExpensa: 'Al Día'
  }
]
