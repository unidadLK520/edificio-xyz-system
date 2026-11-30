// frontend\app\(copropietario)\comunicados\constants.ts
import { PlantillaComunicado, CategoriaComunicado, PrioridadComunicado, CanalEnvio } from './types'

export const PLANTILLAS_AMIGABLES: PlantillaComunicado[] = [
  {
    id: 'asamblea',
    tituloBoton: 'Convocatoria a Asamblea',
    descripcionCorta: 'Reunión anual de copropietarios, balance y elección de mesa directiva',
    icono: '📢',
    colorTag: 'bg-blue-100 text-blue-900 border-blue-300 dark:bg-blue-950/70 dark:text-blue-300',
    titulo: 'Convocatoria Oficial: Asamblea General Ordinaria de Copropietarios',
    categoria: 'ASAMBLEA',
    prioridad: 'ALTA',
    canalEnvio: 'Ambos',
    resumen: 'Se convoca a todos los propietarios a la Asamblea General para tratar el balance financiero y renovación del Directorio.',
    contenido: `Estimados Copropietarios y Vecinos del Edificio XYZ:

De conformidad con nuestro Reglamento Interno de Copropiedad, se convoca cordialmente a la ASAMBLEA GENERAL ORDINARIA:

📅 FECHA: [fecha]
⏰ HORA: 
   - Primer llamado: [hora]
   - Segundo llamado: [hora]
📍 LUGAR: Salón de Eventos y Usos Múltiples (Planta Baja).

TEMAS A TRATAR (ORDEN DEL DÍA):
1. Verificación de quórum y lectura del acta anterior.
2. Informe financiero y rendición de cuentas de ingresos y gastos.
3. Propuestas y presupuesto para el mantenimiento preventivo y mejoras.
4. Determinación de la cuota extraordinaria para el fondo de reserva.
5. Elección de la nueva Mesa Directiva.
6. Preguntas y sugerencias de los vecinos.

NOTA IMPORTANTE:
Para poder participar y votar, es indispensable encontrarse al día en sus expensas comunes. Si no puede asistir en persona, puede enviar a un representante con una cartita poder simple.

¡Esperamos contar con su valiosa presencia para mejorar nuestro edificio!`
  },
  {
    id: 'mantenimiento_ascensores',
    tituloBoton: 'Mantenimiento de Ascensores',
    descripcionCorta: 'Aviso de revisión técnica y horarios de corte temporal',
    icono: '🔧',
    colorTag: 'bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-950/70 dark:text-amber-300',
    titulo: 'Mantenimiento Preventivo y Calibración de Ascensores',
    categoria: 'MANTENIMIENTO',
    prioridad: 'MEDIA',
    canalEnvio: 'WhatsApp',
    resumen: 'Corte programado de ascensores por calibración técnica el día [fecha] en el horario [horario].',
    contenido: `Estimados Residentes del Edificio XYZ:

Les comunicamos que el equipo técnico realizará el mantenimiento preventivo de seguridad en los ascensores.

🗓️ CUÁNDO: [fecha]
⏱️ HORARIOS: [horario]

Por favor tomen sus previsiones si planean subir compras pesadas o maletas en esos horarios. Las escaleras estarán completamente iluminadas y limpias.

Agradecemos mucho su comprensión.`
  },
  {
    id: 'lavado_tanques',
    tituloBoton: 'Corte de Agua por Limpieza',
    descripcionCorta: 'Lavado periódico de tanques cisterna y reserva de agua',
    icono: '💧',
    colorTag: 'bg-cyan-100 text-cyan-900 border-cyan-300 dark:bg-cyan-950/70 dark:text-cyan-300',
    titulo: 'Corte Programado de Agua por Lavado y Desinfección de Tanques',
    categoria: 'URGENTE',
    prioridad: 'ALTA',
    canalEnvio: 'Ambos',
    resumen: 'Corte temporal de agua el día [fecha] en el horario [horario] por limpieza sanitaria de tanques.',
    contenido: `Estimados Vecinos:

Por normas sanitarias y para cuidar la salud de todas las familias del edificio, se realizará el lavado y desinfección profunda de los tanques cisterna de agua.

🚿 HORARIO DEL CORTE:
|- Día: [fecha]
|- Horario de corte: [horario]
|- Restablecimiento estimado: [horario]

CONSEJOS ÚTILES:
1. Por favor junten agua con anticipación para cocinar y aseo durante la mañana.
2. Mantengan los grifos cerrados para evitar que entre aire o sedimentos a sus cañerías.

¡Cuidar el agua limpia es salud para todos!`
  },
  {
    id: 'normativa_parqueos',
    tituloBoton: 'Portón y Parqueos',
    descripcionCorta: 'Reglas de seguridad en portón automático y velocidad en garajes',
    icono: '🚗',
    colorTag: 'bg-emerald-100 text-emerald-900 border-emerald-300 dark:bg-emerald-950/70 dark:text-emerald-300',
    titulo: 'Recordatorio de Seguridad: Portón Automático y Parqueos en Sótanos',
    categoria: 'NORMATIVA',
    prioridad: 'INFORMATIVA',
    canalEnvio: 'Solo sistema',
    resumen: 'Por favor espere que el portón cierre antes de salir y mantenga velocidad lenta en rampas.',
    contenido: `Estimados Vecinos del Edificio XYZ:

Cuidar la seguridad de nuestro condominio es tarea de todos:

1. 🚪 PORTÓN VEHICULAR: Al entrar o salir con su vehículo, por favor espere unos segundos hasta ver que el portón cierre por completo. Así evitamos el ingreso de personas ajenas.
2. 🚗 VELOCIDAD: Maneje despacio con luces encendidas en las rampas y sótanos.
3. 🅿️ PARQUEOS: Estacione únicamente en su espacio asignado para no incomodar a los vecinos.

¡Gracias por su colaboración y buena convivencia!`
  },
  {
    id: 'aviso_expensas_mora',
    tituloBoton: 'Vencimiento de Expensas',
    descripcionCorta: 'Recordatorio de pago de expensas y opciones de pago',
    icono: '💳',
    colorTag: 'bg-purple-100 text-purple-900 border-purple-300 dark:bg-purple-950/70 dark:text-purple-300',
    titulo: 'Recordatorio Amigable: Vencimiento de Expensas del Mes y Pago Fácil por QR',
    categoria: 'FINANZAS',
    prioridad: 'ALTA',
    canalEnvio: 'Ambos',
    resumen: 'Recuerde pagar sus expensas hasta el [fecha límite] sin recargo de mora. Pague al instante con QR.',
    contenido: `Estimados Propietarios y Residentes:

Les enviamos este cordial recordatorio sobre las expensas comunes del edificio correspondientes a este mes:

📅 FECHA LÍMITE SIN RECARGO: [fecha límite].

¿CÓMO PUEDE PAGAR FÁCILMENTE?
|- 📱 Mediante Código QR desde su aplicación móvil del banco (rápido y sin comisiones).
|- 🏦 Por transferencia bancaria a la cuenta del Edificio XYZ.
|- 💵 O con el saldo a favor si realizó un pago anticipado.

A partir del [fecha de mora], el sistema calcula de forma automática la mora aprobada en asamblea ([monto]).

¡Agradecemos mucho a todos los vecinos puntuales que permiten mantener limpio, seguro y funcionando nuestro edificio!`
  }
]

export const AVATAR_COLORS = [
  'bg-emerald-600 text-white',
  'bg-blue-600 text-white',
  'bg-indigo-600 text-white',
  'bg-purple-600 text-white',
  'bg-amber-600 text-white',
  'bg-teal-600 text-white',
  'bg-rose-600 text-white'
]
