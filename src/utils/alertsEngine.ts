import {
  IrisRevestimientoType,
  recommendIrisRevestimiento,
  RevestimientoRecommendation,
} from '../data/catalogSeedData';
import { CatalogItem, ItemConfigState, SmartAlert } from '../types/catalog';

function norm(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function inferItemTraits(item: CatalogItem) {
  const haystack = norm(
    `${item.reference} ${item.name} ${item.description} ${item.category} ${item.surcharges} ${item.accessories} ${item.notes}`
  );
  const f = item.flags || {};

  const isCabezal =
    f.isCabezal ||
    (item.catalogId === 'noa' && (haystack.includes('cabezal') || haystack.includes('cabecero')));

  const isPanel =
    f.isPanel ||
    /\b(pac|pal|pl|pr)\b/.test(haystack) ||
    haystack.includes('panel');

  const isAlistonadoPanel =
    Boolean(f.isAlistonadoPanel) ||
    /\b(pac|pal)\b/.test(haystack) ||
    haystack.includes('alistonado');

  const hasLedOption =
    f.hasLedOption ||
    isCabezal ||
    isPanel ||
    haystack.includes('led') ||
    haystack.includes('vitrina') ||
    haystack.includes('espejo') ||
    haystack.includes('suplemento tv');

  const hangingHardwareForbidden = Boolean(
    f.hangingHardwareForbidden ||
      haystack.includes('no colgar') ||
      haystack.includes('x (no disponible)') ||
      haystack.includes('colgado no permitido')
  );

  const hasHangingHardwareOption =
    !hangingHardwareForbidden &&
    Boolean(
      f.hasHangingHardwareOption ||
        haystack.includes('colgar') ||
        haystack.includes('colgado') ||
        haystack.includes('suspendido') ||
        (item.catalogId === 'iris' &&
          (haystack.includes('revestimiento corrido') || haystack.includes('bajo') || haystack.includes('alto')))
    );

  const isWardrobeInterior =
    /divisor|divisi[óo]n|cajonera|estante|suelo\s+(?:para|sin)|divisores?\s+a\s+suelo|camisero|zapatero|corbatero|barra|jamba|tablero|perchero|regleta|separador|colgador/.test(
      haystack
    );

  const isArmarioRef = /^n(527[5-9]|52[89]\d|5[3-9]\d\d|6[0-5]\d\d|66[0-7]\d|668[0-5])$/.test(
    norm(item.reference)
  );

  const isFoldingDoorWardrobe =
    !isWardrobeInterior &&
    (Boolean(f.isFoldingDoorWardrobe) ||
      haystack.includes('plegable') ||
      /^n(588[7-9]|589\d|59\d\d|60\d\d|610\d|611[01])$/.test(norm(item.reference)));

  const isSlidingWardrobe =
    !isWardrobeInterior &&
    (Boolean(f.isSlidingWardrobe) ||
      (item.catalogId === 'noa' &&
        (haystack.includes('corredera') || haystack.includes('embutida') || haystack.includes('colgada'))));

  const isWardrobe =
    item.catalogId === 'noa' &&
    !isWardrobeInterior &&
    (Boolean(f.isWardrobe) ||
      isFoldingDoorWardrobe ||
      isSlidingWardrobe ||
      isArmarioRef ||
      haystack.includes('armario'));

  // "Qué cuerpo cortar" es exclusivamente para armarios
  const isSpecialCutCandidate = isWardrobe;

  const isWardrobeAccessory =
    item.catalogId === 'noa' &&
    (haystack.includes('divisor') ||
      haystack.includes('division') ||
      haystack.includes('cajonera') ||
      haystack.includes('estante') ||
      /suelo\s+(?:para|sin)/.test(haystack));

  const supportsDrawerDivider =
    Boolean(f.supportsDrawerDivider) || isWardrobe || isWardrobeAccessory;

  const requiresDrawerFloor =
    Boolean(f.requiresDrawerFloor) ||
    isSlidingWardrobe ||
    isFoldingDoorWardrobe ||
    (item.catalogId === 'noa' && (/suelo\s+(?:para|sin)/.test(haystack) || haystack.includes('cajonera')));

  const requiresAsymmetricDrawers =
    Boolean(f.requiresAsymmetricDrawers) ||
    isFoldingDoorWardrobe ||
    haystack.includes('asimetric');

  const isCrystalDoorDefault =
    Boolean(f.isCrystalDoorDefault) ||
    (item.catalogId === 'iris' &&
      (haystack.includes('vitrina') || haystack.includes('puerta cristal') || haystack.includes('puertas cristal')));

  const isDoorModule =
    Boolean(f.isDoorModule) ||
    isCrystalDoorDefault ||
    (item.catalogId === 'iris' &&
      (haystack.includes('puerta') || haystack.includes('aparador') || haystack.includes('alto')));

  const isRevestimientoItem =
    Boolean(f.isRevestimientoItem) ||
    (item.catalogId === 'iris' &&
      (norm(item.category).includes('revestimiento') || /^ir15[0-5]\d/.test(norm(item.reference))));

  const supportsRevestimiento =
    Boolean(f.supportsRevestimiento) ||
    isRevestimientoItem ||
    (item.catalogId === 'iris' &&
      (haystack.includes('revestimiento') || haystack.includes('bajo') || haystack.includes('aparador')));

  return {
    isCabezal,
    isPanel,
    isAlistonadoPanel,
    hasLedOption,
    hasHangingHardwareOption,
    hangingHardwareForbidden,
    isFoldingDoorWardrobe,
    isSlidingWardrobe,
    isWardrobe,
    isSpecialCutCandidate,
    supportsDrawerDivider,
    requiresDrawerFloor,
    requiresAsymmetricDrawers,
    isCrystalDoorDefault,
    isDoorModule,
    isRevestimientoItem,
    supportsRevestimiento,
  };
}

export function getDefaultItemConfig(item: CatalogItem): ItemConfigState {
  const traits = inferItemTraits(item);
  return {
    wantsLed: false,
    ledOptionLabel: item.flags?.ledOptionsSummary || 'Confirmar LED (Sí / No)',
    wantsHangingHardware: traits.hasHangingHardwareOption && item.catalogId === 'iris' && item.category.toLowerCase().includes('corrido'),
    isSpecialOrCut: traits.isFoldingDoorWardrobe,
    cutBodySide: traits.isFoldingDoorWardrobe ? 'especial' : '',
    hasDrawerDivider: item.flags?.defaultShelfDepthCm === 46.5,
    drawerCount: 3,
    isSlidingWithDrawer: traits.isSlidingWardrobe,
    includesDrawerFloor: false,
    wantsWoodToGlassDoor: traits.isCrystalDoorDefault,
    isSpecialRevestimiento: false,
    specialDepthCm: 46,
    panelRearFrame: false,
    panelBaseboardCut: false,
    panelGrainDirection: '',
    quantity: 1,
  };
}

export function getItemRevestimientoRecommendation(
  item: CatalogItem,
  specialDepthCm: number,
  type: IrisRevestimientoType = 'individual'
): RevestimientoRecommendation | null {
  if (item.catalogId !== 'iris') return null;
  const dimMatch = item.dimensions.match(/(\d+)\s*x\s*(\d+(?:\/\d+)?)/i);
  if (!dimMatch) return null;
  const widthCm = Number(dimMatch[1]);
  const heightRaw = dimMatch[2];
  const moduleHeightCm: 32 | 47 = heightRaw.includes('47') || heightRaw.includes('49') ? 47 : 32;
  const validWidths = [62, 92, 122, 137, 152, 182, 212];
  if (!validWidths.includes(widthCm)) return null;

  return recommendIrisRevestimiento({
    type,
    moduleHeightCm,
    module1WidthCm: widthCm,
    module2WidthCm: type === 'individual' ? 0 : 62,
    moduleDepthCm: specialDepthCm,
  });
}

export function evaluateItemAlerts(item: CatalogItem, config: ItemConfigState): SmartAlert[] {
  const traits = inferItemTraits(item);
  const alerts: SmartAlert[] = [];

  // 0A. Cambio puerta madera por cristal en Iris 2.0
  if (item.catalogId === 'iris' && (config.wantsWoodToGlassDoor || traits.isCrystalDoorDefault)) {
    alerts.push({
      id: 'alert-wood-to-glass-door',
      severity: 'critical',
      title: 'Cambio a puerta de cristal (+75 pts): BULTO DE PUERTA DE CRISTAL · PREGUNTAR A MIGUEL JORDÁN',
      message:
        'En los módulos que piden cambio de puerta de madera por puerta de cristal, deben llevar obligatoriamente un bulto de puerta de cristal y es imprescindible preguntar a Miguel Jordán.',
      actionHint:
        'Indicar en el pedido: marco (Blanco/Grafito), cristal (Transparente, Gris Parsol o Rayado), LED embutida si aplica (+46/+63 pts) y recordar que las puertas de cristal solo admiten reducción de fondo (+30%).',
      errorCategory: 'bultos_carga_pedidos',
    });
  } else if (item.catalogId === 'iris' && traits.isDoorModule) {
    alerts.push({
      id: 'alert-door-swap-hint',
      severity: 'info',
      title: 'Opción cambio puerta de madera por cristal (+75 pts)',
      message:
        'Si el cliente pide cambiar puerta de madera por cristal, marca la casilla superior: requiere un bulto de puerta de cristal y preguntar a Miguel Jordán.',
      actionHint: 'Sustituir puerta de aluminio por madera no tiene incremento (0 pts).',
      errorCategory: 'accesorios_herrajes_olvidados',
    });
  }

  // 0B. Revestimientos especiales -> Separadores a medida del revestimiento + recomendación según módulo
  if (item.catalogId === 'iris' && traits.supportsRevestimiento) {
    const quickRec = getItemRevestimientoRecommendation(item, config.specialDepthCm, 'individual');
    if (config.isSpecialRevestimiento || config.specialDepthCm !== 46) {
      alerts.push({
        id: 'alert-special-revestimiento-dividers',
        severity: 'critical',
        title: 'Revestimiento especial: LOS SEPARADORES deben ser de la MEDIDA DEL REVESTIMIENTO',
        message: `Has indicado revestimiento especial (fondo ${config.specialDepthCm} cm frente a 46 cm estándar). Vigila que los separadores vayan cortados a la medida exacta del revestimiento.`,
        actionHint: quickRec?.spec
          ? `Según técnico Iris 2.0, para ancho ${quickRec.spec.moduleWidthCombos[0]} cm y alt. ${quickRec.spec.moduleHeightCm} cm corresponde ${quickRec.spec.reference} (${quickRec.spec.finalWidthCm}×${quickRec.spec.finalHeightCm} cm) adaptado a fondo ${config.specialDepthCm} cm.`
          : 'Confirma en la calculadora de revestimientos Iris 2.0 la referencia y adapta los separadores a esa medida.',
        errorCategory: 'medidas_estantes_costados_divisores',
      });
    } else if (traits.isRevestimientoItem || quickRec?.spec) {
      alerts.push({
        id: 'alert-revestimiento-recommendation',
        severity: 'warning',
        title: quickRec?.spec
          ? `Revestimiento recomendado según técnico: ${quickRec.spec.reference} (${quickRec.spec.finalWidthCm}×${quickRec.spec.finalHeightCm}×46 cm · ${quickRec.spec.points} pts)`
          : 'Revestimiento Iris 2.0: comprobar altura, corrido y separadores',
        message: quickRec?.spec
          ? `Módulo de altura ${quickRec.spec.moduleHeightCm} cm × ancho ${quickRec.spec.moduleWidthCombos[0]} cm → Revestimiento individual ${quickRec.spec.reference} (LED +${quickRec.spec.ledPoints} pts) o equivalente corrido IR1519–IR1554.`
          : 'Recuerda: módulos alt. 32 cm usan rev. 34 cm (39 cm con base/bandeja) y alt. 47 cm usan rev. 49 cm (54 cm con base/bandeja).',
        actionHint:
          'Si el revestimiento o el fondo del módulo es especial (ej. fondo 34 cm), activa "Revestimiento especial" para comprobar que los separadores tengan la medida del revestimiento.',
        errorCategory: 'medidas_estantes_costados_divisores',
      });
    }
  }

  // 1. LED en Cabezales (Noa)
  if (traits.isCabezal) {
    alerts.push({
      id: 'alert-cabezal-led',
      severity: config.wantsLed ? 'info' : 'warning',
      title: 'Cabezal: confirmar si lleva iluminación LED',
      message:
        item.flags?.ledOptionsSummary ||
        'Confirmar con el cliente si desea barra LED (+66 pts), 2 barras (+72/+105 pts), 2 focos (+46 pts) o sensor exterior (+70 pts).',
      actionHint: config.wantsLed
        ? `LED activado (${config.ledOptionLabel || 'por definir en pedido'}). Anotar lado de interruptor/llaves de luz.`
        : 'Marca "Con LED" si el cliente solicita iluminación o confirma expresamente "Sin LED" en el pedido.',
      errorCategory: 'olvido_led_panel',
    });
  }

  // 2. Paneles (todos: DIRECCIÓN DE LA VETA crítico; centrales/laterales alistonados: LED, marco trasero y rebaje de rodapié)
  if (traits.isPanel) {
    alerts.push({
      id: 'alert-panel-grain-direction',
      severity: 'critical',
      title: 'AVISO CRÍTICO E IMPORTANTE · Indicar DIRECCIÓN DE LA VETA del panel',
      message:
        'En TODOS los paneles (lisos, rayados o alistonados centrales/laterales) es obligatorio indicar de forma expresa la DIRECCIÓN DE LA VETA (vertical u horizontal) en el croquis y el pedido.',
      actionHint: config.panelGrainDirection
        ? `Dirección de la veta seleccionada: ${config.panelGrainDirection.toUpperCase()}. Anotarlo claramente en el dibujo acotado.`
        : 'Selecciona si la veta va en sentido VERTICAL u HORIZONTAL antes de añadir el panel al pedido.',
      errorCategory: 'diferencia_presupuesto_fabricacion',
    });

    if (traits.isAlistonadoPanel) {
      alerts.push({
        id: 'alert-panel-alistonado-extras',
        severity: 'warning',
        title: 'Panel alistonado central/lateral (PAC/PAL): avisar si quieren LED, MARCO TRASERO y REBAJE DE RODAPIÉ',
        message:
          item.flags?.ledOptionsSummary
            ? `Confirmar obligatoriamente con el cliente si lleva: (1) Iluminación LED (${item.flags.ledOptionsSummary}), (2) Marco trasero y (3) Rebaje de rodapié.`
            : 'Confirmar obligatoriamente si el panel alistonado lleva: (1) Iluminación LED (1L–4L), (2) Marco trasero y (3) Rebaje de rodapié.',
        actionHint: `Estado actual · LED: ${config.wantsLed ? 'Sí' : 'No/Por confirmar'} · Marco trasero: ${config.panelRearFrame ? 'Sí' : 'No'} · Rebaje rodapié: ${config.panelBaseboardCut ? 'Sí' : 'No'}.`,
        errorCategory: 'olvido_led_panel',
      });
    } else {
      alerts.push({
        id: 'alert-panel-led',
        severity: config.wantsLed ? 'info' : 'warning',
        title: 'Panel: confirmar iluminación LED, marco trasero y rebaje de rodapié',
        message:
          item.flags?.ledOptionsSummary ||
          'Verificar si el panel lleva tiras LED (1L +63, 2L +101, 3L +121, 4L +142 pts o focos +46 pts) y especificar posición en el croquis.',
        actionHint: `Comprueba también marco trasero (${config.panelRearFrame ? 'Sí' : 'No'}) y rebaje de rodapié (${config.panelBaseboardCut ? 'Sí' : 'No'}) antes de pasarlo a fábrica.`,
        errorCategory: 'olvido_led_panel',
      });
    }
  } else if (traits.hasLedOption && !traits.isCabezal && !traits.isWardrobe) {
    alerts.push({
      id: 'alert-item-led',
      severity: 'warning',
      title: 'Artículo con opción de iluminación LED',
      message:
        item.flags?.ledOptionsSummary ||
        'Este módulo admite iluminación LED integrada. Confirma si se incluye y suma el suplemento al presupuesto.',
      actionHint: 'Indicar color/posición de transformador y sensor si aplica.',
      errorCategory: 'olvido_led_panel',
    });
  }

  // 3. Herraje de colgar (Iris 2.0 y Mesitas/Auxiliares Noa)
  if (traits.hasHangingHardwareOption) {
    alerts.push({
      id: 'alert-hanging-hardware',
      severity: config.wantsHangingHardware ? 'warning' : 'info',
      title: `${item.catalogId === 'iris' ? 'Iris 2.0' : 'Auxiliar'}: opción de herraje de colgar`,
      message:
        item.flags?.hangingHardwareCost ||
        'Este artículo dispone de opción de herraje de colgar (+27 pts en anchos 62/92 cm, +39 pts en anchos 122–212 cm o mesitas Nº 40/41).',
      actionHint: config.wantsHangingHardware
        ? 'Herraje de colgar activado: verifica que el muro soporta carga y que el módulo no tiene X en altura 19 / TV.'
        : 'Si no va colgado a pared, especifica en el dibujo el sistema de apoyo al suelo (pata, zócalo, base o bancada).',
      errorCategory: 'accesorios_herrajes_olvidados',
    });
  } else if (traits.hangingHardwareForbidden) {
    alerts.push({
      id: 'alert-hanging-forbidden',
      severity: 'critical',
      title: 'No apto para colgar a pared (X)',
      message:
        'Esta referencia está marcada para apoyo exclusivo al suelo. No seleccionar herraje de colgar.',
      actionHint: 'Añade pata regulable, zócalo, base o bancada metálica según el diseño.',
      errorCategory: 'accesorios_herrajes_olvidados',
    });
  }

  // 4. Armarios Especiales y Puertas Plegables -> Cuerpo a cortar (exclusivo armarios)
  if (traits.isFoldingDoorWardrobe) {
    alerts.push({
      id: 'alert-folding-cut',
      severity: 'critical',
      title: 'Armario puertas plegables (Especial): indicar QUÉ CUERPO HAY QUE CORTAR',
      message:
        'Las puertas plegables se consideran armarios especiales. Si lleva reducción de ancho/alto/fondo o cajeado, es obligatorio indicar qué cuerpo se corta (izquierdo, central o derecho).',
      actionHint:
        'Restricciones obligatorias de plegables: solo cajoneras asimétricas, tiradores A/C/D (vertical) o A/E (horizontal) y separador N6863 (+5 pts) si lleva colgador abatible.',
      errorCategory: 'medidas_estantes_costados_divisores',
    });
  } else if (traits.isSpecialCutCandidate && (config.isSpecialOrCut || traits.isWardrobe)) {
    alerts.push({
      id: 'alert-special-cut',
      severity: config.isSpecialOrCut ? 'critical' : 'warning',
      title: config.isSpecialOrCut
        ? 'Armario especial / corte activado: especificar QUÉ CUERPO HAY QUE CORTAR'
        : 'Comprobar si el armario lleva medida especial o corte',
      message:
        'En armarios especiales (reducción ancho/alto/fondo o cajeado), indicar exactamente qué cuerpo se corta (izquierdo, central o derecho) y tarificar a medida superior (+105 pts/cuerpo en cajeados).',
      actionHint: config.cutBodySide
        ? `Cuerpo de armario marcado para corte: ${config.cutBodySide.toUpperCase()}. Anotarlo en el dibujo técnico.`
        : 'Selecciona qué cuerpo de armario hay que cortar si aplicas medidas especiales.',
      errorCategory: 'medidas_estantes_costados_divisores',
    });
  }

  // 5. Divisor con cajonera -> Estantes 46,5 cm vs Sin divisor -> Estantes 54 cm (Noa)
  if (item.catalogId === 'noa' && traits.supportsDrawerDivider) {
    if (config.hasDrawerDivider) {
      alerts.push({
        id: 'alert-shelf-465',
        severity: 'warning',
        title: 'Con divisor de cajonera: ESTANTES DE 46,5 cm DE FONDO',
        message:
          'Al llevar divisor con cajonera, los estantes interiores de ese cuerpo deben ser obligatoriamente de 46,5 cm de fondo (Ref. Estante cajonera suspendida N6829–N6837).',
        actionHint: `Divisor de ${config.drawerCount} cajones seleccionado: comprueba también la altura exacta de corte del divisor en Calculadoras.`,
        errorCategory: 'medidas_estantes_costados_divisores',
      });
    } else {
      alerts.push({
        id: 'alert-shelf-54',
        severity: 'info',
        title: 'Sin divisor con cajonera: ESTANTES DE 54 cm DE FONDO',
        message:
          'Sin divisor de cajonera, los estantes estándar de este armario son de 54 cm de fondo (Ref. Estante normal N6818–N6828 / Divisor a suelo fondo 54 cm).',
        actionHint: 'Si finalmente añades un divisor con cajonera en este cuerpo, cambia los estantes a 46,5 cm.',
        errorCategory: 'medidas_estantes_costados_divisores',
      });
    }
  }

  // 6. Correderas (embutidas y colgadas) -> Suelo de cajonera obligatorio
  if (
    item.catalogId === 'noa' &&
    (traits.isSlidingWardrobe || (traits.isFoldingDoorWardrobe && config.isSlidingWithDrawer))
  ) {
    alerts.push({
      id: 'alert-drawer-floor',
      severity: config.includesDrawerFloor ? 'info' : 'critical',
      title: 'Armario de corredera (embutida o colgada): la cajonera NECESITA SUELO DE CAJONERA',
      message:
        'Tanto en correderas embutidas al suelo como en correderas colgadas (y plegables con cajonera), es obligatorio añadir SUELO SIN MECANIZAR PARA CAJONERA (Ref. N6838–N6846, fondo 46,5 cm).',
      actionHint: config.includesDrawerFloor
        ? 'Suelo de cajonera marcado como incluido. Verifica también si el ancho marcado en rojo exige cajonera asimétrica.'
        : 'Marca "Incluye suelo de cajonera" y añádelo al pedido antes de validar.',
      errorCategory: 'cajoneras_especiales_huecos',
    });
  }

  // 7. Aviso común de presupuesto vs fabricación y cantidades
  alerts.push({
    id: 'alert-common-checklist',
    severity: 'info',
    title: 'Control de errores frecuentes en pedido y carga',
    message:
      'Verifica cantidad exacta, dibujo acotado adjunto, correspondencia presupuestado vs. fabricado, no duplicar etiquetas blancas y recuento final de bultos.',
    actionHint:
      item.catalogId === 'iris'
        ? 'Recordatorio Iris 2.0: especificar (1) Casco interno, (2) Frentes y (3) Revestimiento externo.'
        : 'Recordatorio Noa: verificar holgura de montaje (+2/+5 batiente, +5/+5 colgada, +4/+5 embutida).',
    errorCategory: 'diferencia_presupuesto_fabricacion',
  });

  return alerts;
}
