import { CommonErrorGuide, ErrorCategoryId, ZoneConfig, ZoneId } from '../types/catalog';

export const ZONES: ZoneConfig[] = [
  { id: 'madrid_sur', label: 'Madrid y zonas al sur', factor: 1.3 },
  { id: 'madrid_norte', label: 'Madrid y zonas al norte', factor: 1.33 },
  { id: 'baleares', label: 'Islas Baleares', factor: 1.36 },
  { id: 'canarias', label: 'Islas Canarias', factor: 1.3 },
];

export const ZONE_MAP: Record<ZoneId, ZoneConfig> = {
  madrid_sur: ZONES[0],
  madrid_norte: ZONES[1],
  baleares: ZONES[2],
  canarias: ZONES[3],
};

export function pointsToEuros(points: number, zoneId: ZoneId): number {
  const factor = ZONE_MAP[zoneId]?.factor ?? 1.3;
  return Math.round(points * factor * 100) / 100;
}

export function formatEuros(amount: number): string {
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatNumberEs(value: number, decimals = 0): string {
  return new Intl.NumberFormat('es-ES', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export const COMMON_ERRORS: CommonErrorGuide[] = [
  {
    id: 'cantidades_incorrectas',
    number: '01',
    title: 'Cantidades incorrectas',
    summary:
      'Descuadre entre las unidades presupuestadas, los módulos dibujados en el alzado y las líneas enviadas en el pedido.',
    whatToCheck: [
      'Contar uno a uno los módulos de cada composición en el dibujo frente al listado de referencias.',
      'Verificar piezas repetidas por cuerpo en armarios (estantes adicionales, barras, divisores y cajoneras).',
      'Comprobar unidades de mesitas (1 o 2 unidades), patas metálicas o sistemas de apoyo por módulo.',
    ],
    howToAvoid: [
      'Contrastar siempre el total de líneas del pedido con el croquis acotado antes de generar confirmación.',
      'En armarios Noa, recordar que de serie incluye 1 estante y 1 barra por cuerpo; sumar solo los extras.',
      'Marcar las unidades por pareja cuando corresponda (ej. 2 mesitas, 2 lámparas o 2 focos).',
    ],
    whatToDoIfHappens: [
      'Si el pedido aún no ha entrado en corte, enviar rectificación urgente con referencia exacta y número de dibujo.',
      'Si falta una unidad ya fabricada, cursar pedido de reposición indicando mismo lote/color para igualar veta.',
      'Registrar la incidencia indicando si el fallo vino del presupuesto inicial o del tecleo.',
    ],
    relatedToolLabel: 'Revisar líneas en pedido',
    relatedView: 'orders',
  },
  {
    id: 'olvido_led_panel',
    number: '02',
    title: 'Olvidar LED, marco trasero, rodapié o veta en paneles y cabezales',
    summary:
      'Omitir en el pedido si un panel central/lateral alistonado (PAC, PAL) quiere LED, marco trasero o rebaje de rodapié, o no indicar la dirección de la veta en cualquier panel.',
    whatToCheck: [
      'En paneles alistonados centrales (PAC) y laterales (PAL), confirmar siempre si quieren: (1) iluminación LED (1L–4L), (2) marco trasero y (3) rebaje de rodapié.',
      'AVISO CRÍTICO: En TODOS los paneles (PAC, PAL, PL, PR), comprobar que está indicada de forma visible la DIRECCIÓN DE LA VETA (vertical u horizontal).',
      'En cabezales Noa y vitrinas Iris 2.0, verificar barra LED, focos o sensor exterior y confirmarlo con el cliente.',
    ],
    howToAvoid: [
      'No cerrar ningún pedido con panel alistonado PAC/PAL sin confirmar LED, marco trasero y rebaje de rodapié.',
      'Anotar siempre en el croquis y en las notas del pedido la dirección de la veta del panel (vertical u horizontal).',
      'Sumar los puntos de incremento LED en la calculadora antes de dar precio definitivo al cliente.',
    ],
    whatToDoIfHappens: [
      'Si el panel ya entró en corte sin dirección de veta o sin rebaje de rodapié, avisar de inmediato a fábrica antes del mecanizado.',
      'Si requiere marco trasero o mecanizado LED en tablero alistonado, solicitar rectificación urgente indicando el código PAC/PAL.',
      'Documentar qué referencia de panel originó el olvido para reforzar la alerta.',
    ],
    relatedToolLabel: 'Consultar tarifas y alertas de paneles',
    relatedView: 'tariffs',
  },
  {
    id: 'diferencia_presupuesto_fabricacion',
    number: '03',
    title: 'Diferencias entre lo presupuestado y lo que se fabrica',
    summary:
      'Discrepancias en acabados, espesores, tiradores, sentidos de apertura, suplementos de corte o tarifas por zona.',
    whatToCheck: [
      'Confirmar los 3 códigos obligatorios de color en Iris (1 Casco interno, 2 Frentes, 3 Revestimiento externo).',
      'En TODOS los paneles, verificar la dirección de la veta indicada (vertical u horizontal) como dato crítico de fabricación.',
      'Verificar que el factor de zona aplicado (1,30 / 1,33 / 1,36) coincide con el destino real del pedido.',
      'Comprobar que todas las reducciones, cajeados (+30%/+40% o +105 pts) y herrajes están incluidos en el precio.',
    ],
    howToAvoid: [
      'Adjuntar siempre el dibujo acotado obligatorio con colores, dirección de veta en paneles, aperturas y tiradores anotados.',
      'Usar la calculadora técnica para sumar incrementos especiales antes de enviar el presupuesto.',
      'No cambiar verbalmente un acabado o medida sin actualizar tanto el croquis como la hoja de pedido.',
    ],
    whatToDoIfHappens: [
      'Detener la orden en fábrica si el error afecta a tablero o color antes del chapado.',
      'Asumir o renegociar el suplemento según quién aprobó el cambio y dejar constancia escrita en el pedido.',
      'Registrar la diferencia exacta en puntos y euros en el historial de incidencias.',
    ],
    relatedToolLabel: 'Abrir calculadora de puntos y suplementos',
    relatedView: 'calculators',
  },
  {
    id: 'medidas_estantes_costados_divisores',
    number: '04',
    title: 'Errores en medidas de estantes, costados y divisores',
    summary:
      'Confundir estantes de 46,5 cm y 54 cm, alturas de divisor según tipo de armario (batiente/colgada/embutida) o cuerpos a cortar.',
    whatToCheck: [
      'Si el hueco lleva divisor con cajonera, los estantes deben ser de 46,5 cm de fondo; si no lleva divisor de cajonera, son de 54 cm.',
      'En armarios especiales y puertas plegables, identificar exactamente qué cuerpo hay que cortar (izquierdo, central o derecho).',
      'En Iris 2.0, cuando los revestimientos son especiales (ej. fondo reducido 34 cm o ancho especial), comprobar que los separadores tienen la medida exacta del revestimiento.',
      'Verificar altura de divisor según sistema (ej. batiente 209,8 / colgada 203,6 / embutida 214,8 en altura 220).',
    ],
    howToAvoid: [
      'Calcular cada interior con la calculadora de armarios Noa o el recomendador de revestimientos Iris 2.0 antes de redactar el despiece.',
      'Comprobar siempre el espesor de costados y estantes (25 mm en armarios Noa) y anotar la medida exacta de separadores cuando el revestimiento sea especial.',
      'Indicar de forma visible en el dibujo cualquier reducción de ancho, alto o fondo y si lleva cajeado.',
    ],
    whatToDoIfHappens: [
      'Si el estante vino de 54 cm y choca con la cajonera o puerta, recutear fondo a 46,5 cm en taller o pedir estante nuevo.',
      'Si el separador de un revestimiento especial vino a fondo estándar (46 cm) en lugar de la medida del revestimiento (ej. 34 cm), cortarlo o reponerlo a la medida exacta.',
      'Anotar en el parte del viernes qué medida exacta falló para ajustar la verificación.',
    ],
    relatedToolLabel: 'Abrir calculadoras y recomendador',
    relatedView: 'calculators',
  },
  {
    id: 'cajoneras_especiales_huecos',
    number: '05',
    title: 'Cajoneras especiales y huecos útiles',
    summary:
      'Olvidar el suelo de cajonera en correderas, montar cajonera estándar donde exige asimétrica o errar huecos en plegables.',
    whatToCheck: [
      'En armarios de corredera (tanto embutidas como colgadas), confirmar que la cajonera lleva SUELO DE CAJONERA (Ref. N6838-N6846).',
      'En puertas plegables y anchos de corredera marcados en rojo, comprobar que la cajonera es ASIMÉTRICA.',
      'Verificar si la cajonera es suspendida (1-3 cajones requiere estante inferior N6829-N6837) o a suelo (4-5 cajones).',
    ],
    howToAvoid: [
      'Activar la comprobación de correderas/plegables en la ficha del armario para validar el suelo de cajonera.',
      'En plegables con colgador abatible, incluir siempre el separador de colgador abatible (N6863).',
      'Revisar el hueco útil interior (40, 44, 48, 72, 82, 90, 98, 106, 114 cm) antes de asignar cajonera o camisero.',
    ],
    whatToDoIfHappens: [
      'Si falta el suelo de cajonera en obra, pedir suelo sin mecanizar de 46,5 cm (N6838-N6846) en envío rápido.',
      'Si la puerta corredera o plegable tropieza con el frente del cajón, sustituir por cajonera asimétrica adecuada al lado.',
      'Revisar en el esquema de montaje si la puerta exterior de 2P corredera quedó cambiada de mano.',
    ],
    relatedToolLabel: 'Comprobar accesorios y suelos',
    relatedView: 'tariffs',
  },
  {
    id: 'accesorios_herrajes_olvidados',
    number: '06',
    title: 'Accesorios y herrajes olvidados',
    summary:
      'Omitir incremento de herraje de colgar en Iris 2.0 o mesitas Noa, patas, separadores, cargadores USB o jambas de encastre.',
    whatToCheck: [
      'En módulos bajos Iris 2.0 (especialmente revestimiento corrido alt. 32/47) y mesitas Nº 40/41 Noa, confirmar herraje de colgar (+27/+39 pts).',
      'Si en Iris 2.0 se pide cambio de puerta de madera por puerta de cristal (+75 pts), comprobar que lleva un bulto de puerta de cristal y preguntar a Miguel Jordán.',
      'Comprobar sistema de apoyo elegido en Iris (sin apoyo, pata regulable, zócalo, base, colgado, pata o bancada metálica).',
      'Verificar si las mesitas o módulos permiten apoyo colgado (algunas refs TV y alt. 19 tienen X = no disponible).',
    ],
    howToAvoid: [
      'Revisar la alerta automática de herraje de colgar y de cambio de puerta a cristal en cada módulo Iris antes de pasarlo al pedido.',
      'Añadir herrajes, tiradores (A-G en Noa, push o embutido en Iris) y cargadores USB en línea separada visible.',
      'En cambios de madera a cristal, anotar en línea aparte el bulto de puerta de cristal y validarlo con Miguel Jordán antes de fabricar.',
    ],
    whatToDoIfHappens: [
      'Enviar kit de herrajes o patas pendientes desde almacén indicando el ancho del módulo (62/92 vs 122-212 cm).',
      'Si faltó tramitar la puerta de cristal tras cambio desde madera, consultar inmediatamente a Miguel Jordán para gestionar el bulto de puerta de cristal.',
      'Añadir la referencia del accesorio olvidado a la lista de verificación del pedido.',
    ],
    relatedToolLabel: 'Verificar módulos con herraje',
    relatedView: 'tariffs',
  },
  {
    id: 'duplicidad_etiquetas_blancas',
    number: '07',
    title: 'Duplicidad de etiquetas blancas',
    summary:
      'Etiquetas de identificación repetidas entre bultos o pedidos distintos que provocan entregas cruzadas o confusión en montaje.',
    whatToCheck: [
      'Confirmar que cada bulto y cada pedido tiene numeración correlativa única sin duplicar etiquetas blancas.',
      'Verificar que el código de cliente, número de pedido y número de bulto (ej. 1/8 ... 8/8) coinciden en todas las etiquetas.',
      'Retirar cualquier etiqueta blanca antigua o sobrante de impresiones anteriores antes de pegar la definitiva.',
    ],
    howToAvoid: [
      'Imprimir la serie completa de etiquetas en un solo lote tras cerrar la revisión del pedido.',
      'Cruzar la lista de bultos generada con el albarán de carga antes de precintar los paquetes.',
      'Destruir inmediatamente las etiquetas anuladas tras una modificación de última hora.',
    ],
    whatToDoIfHappens: [
      'Localizar el bulto afectado mediante medidas y referencia interior antes de que salga el camión.',
      'Si ya se entregó cruzado al cliente, emitir etiqueta correcta y coordinar intercambio con transporte.',
      'Anotar en incidencias si el duplicado se produjo al reimprimir o al dividir un pedido.',
    ],
    relatedToolLabel: 'Checklist de etiquetas en pedidos',
    relatedView: 'orders',
  },
  {
    id: 'bultos_carga_pedidos',
    number: '08',
    title: 'Comprobación de bultos y carga de pedidos',
    summary:
      'Salida incompleta de mercancía, olvido de paquetes de herrajes, bultos de puerta de cristal, tableros largos o paneles durante la carga.',
    whatToCheck: [
      'Contar bultos físicos frente al total declarado en el pedido (módulos + paneles + sobres de herrajes + cristales/espejos).',
      'En módulos con cambio de puerta de madera por puerta de cristal, verificar que está incluido el bulto de puerta de cristal y confirmado con Miguel Jordán.',
      'Comprobar que piezas largas (tableros >277 cm, jambas encastre, barras, costados 260 cm) han subido al vehículo.',
    ],
    howToAvoid: [
      'No marcar ningún pedido como cargado sin puntear el número total de bultos real uno por uno.',
      'Separar y señalizar cualquier bulto de puerta de cristal en la zona de carga previa confirmación con Miguel Jordán.',
      'Usar el campo de "Total de bultos" en la revisión inteligente para dejar constancia antes del envío.',
    ],
    whatToDoIfHappens: [
      'Verificar inmediatamente en almacén la zona de pendientes (cajas de herrajes, regletas LED y bultos de puerta de cristal).',
      'Si falta un bulto de puerta de cristal o hay duda en el cambio, preguntar a Miguel Jordán y gestionar envío urgente protegido.',
      'Registrar el bulto extraviado en el control de incidencias de la semana.',
    ],
    relatedToolLabel: 'Registrar comprobación de bultos',
    relatedView: 'orders',
  },
];

export const ERROR_CATEGORY_LABELS: Record<ErrorCategoryId, string> = COMMON_ERRORS.reduce(
  (acc, err) => {
    acc[err.id] = err.title;
    return acc;
  },
  {} as Record<ErrorCategoryId, string>
);
