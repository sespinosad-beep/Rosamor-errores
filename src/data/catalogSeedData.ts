import { CatalogId, CatalogItem } from '../types/catalog';
import { EXTRACTED_PDF_ITEMS } from './extractedPdfCatalog';

export interface CatalogTechSpecs {
  id: CatalogId;
  name: string;
  subtitle: string;
  referenceRange: string;
  mandatoryOrderRule: string;
  colorRules: {
    label: string;
    items: string[];
  }[];
  thicknesses: {
    mm: string;
    usage: string;
  }[];
  specialRules: {
    title: string;
    detail: string;
  }[];
}

export const CATALOG_TECH_SPECS: Record<CatalogId, CatalogTechSpecs> = {
  iris: {
    id: 'iris',
    name: 'Iris 2.0',
    subtitle: 'Salones y Composiciones Modulares Rosamor',
    referenceRange: 'IR1001 – IR1676 · PAC, PAL, PL, PR, SA',
    mandatoryOrderRule:
      'TODOS LOS PEDIDOS DEBERÁN IR SIEMPRE ACOMPAÑADOS DE UN DIBUJO indicando obligatoriamente: (1) Casco interno, (2) Frentes, y (3) Revestimiento externo (o Tapa / Trasera / Canto según módulo).',
    colorRules: [
      {
        label: 'Colores Base (Casco interno, Revestimiento externo y Frentes)',
        items: ['Blanco', 'Arena', 'Gris', 'Grafito', 'Montana', 'Alabama', 'Rustic', 'Arizona'],
      },
      {
        label: 'Colores Combinación (Solo Frentes, Paneles y Tapas)',
        items: ['Mármol Oro', 'Mármol Gris'],
      },
      {
        label: 'Rayados de Frentes',
        items: [
          'Tipo S (cajones 15 cm, puertas 30/45/60, vertical)',
          'Tipos T / X / Y / Z (horizontales)',
          'Tipo U (solo altos con puerta elevable)',
          'Tipos V / W (verticales)',
        ],
      },
    ],
    thicknesses: [
      { mm: '10 mm', usage: 'Revestimiento externo y traseras de módulos' },
      { mm: '19 mm', usage: 'Casco interno, frentes de cajón y puertas' },
      { mm: '25 / 40 / 60 mm', usage: 'Tableros atamborados, estantes gruesos y tapas especiales' },
      { mm: '0,8 mm PVC', usage: 'Canteado en todo el programa (no se puede cantear parte cajeada)' },
    ],
    specialRules: [
      {
        title: 'Cambio puerta madera por cristal (+75 pts) y bulto aparte',
        detail:
          'Sustituir puerta madera por aluminio/cristal: +75 pts. Aluminio por madera: 0 pts. Si piden cambio a puerta de cristal, DEBE LLEVAR UN BULTO DE PUERTA DE CRISTAL y PREGUNTAR A MIGUEL JORDÁN. Solo admiten reducción de fondo (+30%).',
      },
      {
        title: 'Revestimientos Iris 2.0 (IR1505–IR1554) y separadores a medida',
        detail:
          'Módulos alt. 32 cm usan revestimiento 34 cm (o 39 cm con base y bandeja); módulos alt. 47 cm usan revestimiento 49 cm (o 54 cm con base y bandeja), máx. 277 cm corrido. Si el revestimiento lleva fondo o medida especial (ej. fondo 34 cm), LOS SEPARADORES deben pedirse de la medida exacta del revestimiento.',
      },
      {
        title: 'Paneles alistonados (PAC/PAL) y dirección de la veta en todos los paneles',
        detail:
          'En paneles alistonados centrales (PAC) y laterales (PAL), confirmar siempre si quieren LED (1L–4L), marco trasero y rebaje de rodapié. AVISO CRÍTICO: En TODOS los paneles (PAC, PAL, PL, PR) indicar siempre la dirección de la veta (vertical u horizontal).',
      },
      {
        title: 'Reducciones, cajeados y herraje de colgar',
        detail:
          'Reducción altura/anchura: +30% puertas / +40% cajones. Reducción fondo (mín. 36 cm cajones): +30%/+40%. En bajos revestimiento corrido (IR1158–IR1304), herraje de colgar +27 pts (62/92 cm) o +39 pts (122–212 cm).',
      },
    ],
  },
  noa: {
    id: 'noa',
    name: 'Noa Rosamor',
    subtitle: 'Dormitorios, Cabezales y Armarios Técnicos',
    referenceRange: 'N5000 – N6932 · PAC, PAL, PL, PR',
    mandatoryOrderRule:
      'Especificar siempre dibujo acotado, colores base y combinación, mano de apertura, tirador (A–G), iluminación LED en cabezales/paneles y corte de cuerpo en armarios especiales o plegables.',
    colorRules: [
      {
        label: 'Colores Base',
        items: ['Grafito', 'Gris', 'Arena', 'Blanco', 'Arizona', 'Montana', 'Alabama', 'Rustic'],
      },
      {
        label: 'Combinación Mármol',
        items: ['Mármol Calacata', 'Mármol Roma', 'Mármol Travertino'],
      },
      {
        label: 'Tapizados (Cabeceros / Aros)',
        items: [
          'Panorama 05 / 03 (Stilo Textil)',
          'Amir 01 / 06 / 17 (Froca)',
          'Tela Cliente (sin incremento, enviar a Avda. de Úbeda 32, 23100 Mancha Real)',
        ],
      },
    ],
    thicknesses: [
      { mm: '10 mm', usage: 'Traseras de armario y detalles de cabecero' },
      { mm: '19 mm', usage: 'Frentes, puertas, cajones, cascos, mesitas, cómodas, xinfonier y cabeceros' },
      { mm: '25 mm', usage: 'Estantes de armario, costados y suelo de armario de correderas embutidas' },
      { mm: '40 mm', usage: 'Aros bañera y cabeceros gruesos' },
    ],
    specialRules: [
      {
        title: 'Armarios de serie y holguras mínimas de montaje',
        detail:
          'Alturas estándar 220 / 240 / 260 cm. De serie incluye 1 estante y 1 barra por cuerpo. Montaje mínimo: Batientes (+2 cm alto, +5 cm ancho), Correderas Colgadas (+5 cm alto, +5 cm ancho), Correderas Embutidas (+4 cm alto, +5 cm ancho).',
      },
      {
        title: 'Especiales y puertas plegables (cuerpo a cortar)',
        detail:
          'Reducción alto/ancho/fondo en armarios: sin incremento, se tarifica a puntos de la medida superior. Cajeados: +105 pts por cuerpo (+15% batientes / +10% correderas). Armarios de puertas plegables requieren indicar cuerpo a cortar, solo admiten cajoneras asimétricas y tiradores A/C/D o A/E.',
      },
      {
        title: 'Estantes 46,5 cm vs 54 cm y suelos de cajonera',
        detail:
          'Con divisor con cajonera, los estantes del hueco son de 46,5 cm (N6829–N6837); sin divisor de cajonera son de 54 cm (N6818–N6828). En correderas (embutidas y colgadas) y plegables, la cajonera necesita suelo de cajonera (N6838–N6846).',
      },
      {
        title: 'Mesitas, cómodas y auxiliares colgados',
        detail:
          'Mesitas Nº 40/41 admiten incremento herraje de colgar (+27 pts para 45–94 cm; +39 pts para 124–184 cm). Tirador Lingote (Nº 42) solo Grafito. Reducción ancho/fondo mesita 28 pts, cómoda 42 pts, xinfonier 56 pts.',
      },
      {
        title: 'Paneles alistonados (PAC/PAL) y dirección de la veta en todos los paneles',
        detail:
          'En paneles alistonados centrales (PAC) y laterales (PAL), confirmar si llevan LED, marco trasero y rebaje de rodapié. AVISO CRÍTICO: Indicar siempre la dirección de la veta en todos los paneles.',
      },
    ],
  },
};

export interface DividerHeightRow {
  drawerCount: 0 | 2 | 3 | 4 | 5;
  label: string;
  shelfDepthCm: 46.5 | 54;
  batiente: { h220: number; h240: number; h260: number };
  colgada: { h220: number; h240: number; h260: number };
  embutida: { h220: number; h240: number; h260: number };
}

export const NOA_DIVIDER_HEIGHTS: DividerHeightRow[] = [
  {
    drawerCount: 0,
    label: 'Divisor a suelo (sin cajonera)',
    shelfDepthCm: 54,
    batiente: { h220: 209.8, h240: 229.8, h260: 249.8 },
    colgada: { h220: 203.6, h240: 223.6, h260: 243.6 },
    embutida: { h220: 214.8, h240: 234.8, h260: 254.8 },
  },
  {
    drawerCount: 2,
    label: 'Divisor cajonera 2 cajones',
    shelfDepthCm: 46.5,
    batiente: { h220: 137.1, h240: 157.1, h260: 177.1 },
    colgada: { h220: 137.1, h240: 157.1, h260: 177.1 },
    embutida: { h220: 134.6, h240: 154.6, h260: 174.6 },
  },
  {
    drawerCount: 3,
    label: 'Divisor cajonera 3 cajones',
    shelfDepthCm: 46.5,
    batiente: { h220: 120.0, h240: 140.0, h260: 160.0 },
    colgada: { h220: 120.0, h240: 140.0, h260: 160.0 },
    embutida: { h220: 117.5, h240: 137.5, h260: 157.5 },
  },
  {
    drawerCount: 4,
    label: 'Divisor cajonera 4 cajones',
    shelfDepthCm: 46.5,
    batiente: { h220: 102.9, h240: 122.9, h260: 142.9 },
    colgada: { h220: 102.9, h240: 122.9, h260: 142.9 },
    embutida: { h220: 100.4, h240: 120.4, h260: 140.4 },
  },
  {
    drawerCount: 5,
    label: 'Divisor cajonera 5 cajones',
    shelfDepthCm: 46.5,
    batiente: { h220: 85.6, h240: 105.6, h260: 125.6 },
    colgada: { h220: 85.6, h240: 105.6, h260: 125.6 },
    embutida: { h220: 83.1, h240: 103.1, h260: 123.1 },
  },
];

export type IrisRevestimientoType = 'individual' | 'corrido' | 'corrido_base_bandeja';

export interface IrisRevestimientoSpec {
  reference: string;
  type: IrisRevestimientoType;
  moduleHeightCm: 32 | 47;
  finalHeightCm: 34 | 49 | 39 | 54;
  standardDepthCm: 46;
  finalWidthCm: number;
  moduleWidthCombos: string[];
  points: number;
  ledPoints: number;
  zocaloRef?: string;
  bancadaRef?: string;
}

export const IRIS_REVESTIMIENTOS: IrisRevestimientoSpec[] = [
  // Individuales alt. 34 (módulo 32 cm) - p. 128 catálogo
  { reference: 'IR1505', type: 'individual', moduleHeightCm: 32, finalHeightCm: 34, standardDepthCm: 46, finalWidthCm: 64, moduleWidthCombos: ['62'], points: 30, ledPoints: 46 },
  { reference: 'IR1506', type: 'individual', moduleHeightCm: 32, finalHeightCm: 34, standardDepthCm: 46, finalWidthCm: 94, moduleWidthCombos: ['92'], points: 35, ledPoints: 46 },
  { reference: 'IR1507', type: 'individual', moduleHeightCm: 32, finalHeightCm: 34, standardDepthCm: 46, finalWidthCm: 124, moduleWidthCombos: ['122'], points: 40, ledPoints: 46 },
  { reference: 'IR1508', type: 'individual', moduleHeightCm: 32, finalHeightCm: 34, standardDepthCm: 46, finalWidthCm: 139, moduleWidthCombos: ['137'], points: 42, ledPoints: 63 },
  { reference: 'IR1509', type: 'individual', moduleHeightCm: 32, finalHeightCm: 34, standardDepthCm: 46, finalWidthCm: 154, moduleWidthCombos: ['152'], points: 45, ledPoints: 63 },
  { reference: 'IR1510', type: 'individual', moduleHeightCm: 32, finalHeightCm: 34, standardDepthCm: 46, finalWidthCm: 184, moduleWidthCombos: ['182'], points: 50, ledPoints: 63 },
  { reference: 'IR1511', type: 'individual', moduleHeightCm: 32, finalHeightCm: 34, standardDepthCm: 46, finalWidthCm: 214, moduleWidthCombos: ['212'], points: 58, ledPoints: 63 },
  // Individuales alt. 49 (módulo 47 cm) - p. 128 catálogo
  { reference: 'IR1512', type: 'individual', moduleHeightCm: 47, finalHeightCm: 49, standardDepthCm: 46, finalWidthCm: 64, moduleWidthCombos: ['62'], points: 33, ledPoints: 46 },
  { reference: 'IR1513', type: 'individual', moduleHeightCm: 47, finalHeightCm: 49, standardDepthCm: 46, finalWidthCm: 94, moduleWidthCombos: ['92'], points: 38, ledPoints: 46 },
  { reference: 'IR1514', type: 'individual', moduleHeightCm: 47, finalHeightCm: 49, standardDepthCm: 46, finalWidthCm: 124, moduleWidthCombos: ['122'], points: 43, ledPoints: 46 },
  { reference: 'IR1515', type: 'individual', moduleHeightCm: 47, finalHeightCm: 49, standardDepthCm: 46, finalWidthCm: 139, moduleWidthCombos: ['137'], points: 45, ledPoints: 63 },
  { reference: 'IR1516', type: 'individual', moduleHeightCm: 47, finalHeightCm: 49, standardDepthCm: 46, finalWidthCm: 154, moduleWidthCombos: ['152'], points: 48, ledPoints: 63 },
  { reference: 'IR1517', type: 'individual', moduleHeightCm: 47, finalHeightCm: 49, standardDepthCm: 46, finalWidthCm: 184, moduleWidthCombos: ['182'], points: 53, ledPoints: 63 },
  { reference: 'IR1518', type: 'individual', moduleHeightCm: 47, finalHeightCm: 49, standardDepthCm: 46, finalWidthCm: 214, moduleWidthCombos: ['212'], points: 60, ledPoints: 63 },

  // Corridos alt. 34 (módulos 32 cm) - p. 129 catálogo
  { reference: 'IR1519', type: 'corrido', moduleHeightCm: 32, finalHeightCm: 34, standardDepthCm: 46, finalWidthCm: 127, moduleWidthCombos: ['62+62'], points: 43, ledPoints: 46, zocaloRef: 'IR1615 (117 cm)', bancadaRef: 'IR1641 (109 cm)' },
  { reference: 'IR1520', type: 'corrido', moduleHeightCm: 32, finalHeightCm: 34, standardDepthCm: 46, finalWidthCm: 157, moduleWidthCombos: ['62+92'], points: 48, ledPoints: 63, zocaloRef: 'IR1616 (147 cm)', bancadaRef: 'IR1642 (139 cm)' },
  { reference: 'IR1521', type: 'corrido', moduleHeightCm: 32, finalHeightCm: 34, standardDepthCm: 46, finalWidthCm: 187, moduleWidthCombos: ['62+122', '92+92'], points: 53, ledPoints: 63, zocaloRef: 'IR1617 (177 cm)', bancadaRef: 'IR1643 (169 cm)' },
  { reference: 'IR1522', type: 'corrido', moduleHeightCm: 32, finalHeightCm: 34, standardDepthCm: 46, finalWidthCm: 202, moduleWidthCombos: ['62+137'], points: 55, ledPoints: 63, zocaloRef: 'IR1618 (192 cm)', bancadaRef: 'IR1644 (184 cm)' },
  { reference: 'IR1523', type: 'corrido', moduleHeightCm: 32, finalHeightCm: 34, standardDepthCm: 46, finalWidthCm: 217, moduleWidthCombos: ['62+152', '92+122'], points: 58, ledPoints: 63, zocaloRef: 'IR1619 (207 cm)', bancadaRef: 'IR1645 (199 cm)' },
  { reference: 'IR1524', type: 'corrido', moduleHeightCm: 32, finalHeightCm: 34, standardDepthCm: 46, finalWidthCm: 232, moduleWidthCombos: ['92+137'], points: 60, ledPoints: 80, zocaloRef: 'IR1620 (222 cm)', bancadaRef: 'IR1646 (214 cm)' },
  { reference: 'IR1525', type: 'corrido', moduleHeightCm: 32, finalHeightCm: 34, standardDepthCm: 46, finalWidthCm: 247, moduleWidthCombos: ['62+182', '92+152', '122+122'], points: 63, ledPoints: 80, zocaloRef: 'IR1621 (237 cm)', bancadaRef: 'IR1647 (229 cm)' },
  { reference: 'IR1526', type: 'corrido', moduleHeightCm: 32, finalHeightCm: 34, standardDepthCm: 46, finalWidthCm: 262, moduleWidthCombos: ['122+137'], points: 65, ledPoints: 80, zocaloRef: 'IR1622 (252 cm)', bancadaRef: 'IR1648 (244 cm)' },
  { reference: 'IR1527', type: 'corrido', moduleHeightCm: 32, finalHeightCm: 34, standardDepthCm: 46, finalWidthCm: 277, moduleWidthCombos: ['92+182', '122+152', '137+137', '62+212'], points: 68, ledPoints: 80, zocaloRef: 'IR1623 (267 cm)', bancadaRef: 'IR1650 (262 cm)' },

  // Corridos alt. 49 (módulos 47 cm) - p. 129 catálogo
  { reference: 'IR1528', type: 'corrido', moduleHeightCm: 47, finalHeightCm: 49, standardDepthCm: 46, finalWidthCm: 127, moduleWidthCombos: ['62+62'], points: 46, ledPoints: 46, zocaloRef: 'IR1615 (117 cm)', bancadaRef: 'IR1641 (109 cm)' },
  { reference: 'IR1529', type: 'corrido', moduleHeightCm: 47, finalHeightCm: 49, standardDepthCm: 46, finalWidthCm: 157, moduleWidthCombos: ['62+92'], points: 51, ledPoints: 63, zocaloRef: 'IR1616 (147 cm)', bancadaRef: 'IR1642 (139 cm)' },
  { reference: 'IR1530', type: 'corrido', moduleHeightCm: 47, finalHeightCm: 49, standardDepthCm: 46, finalWidthCm: 187, moduleWidthCombos: ['62+122', '92+92'], points: 56, ledPoints: 63, zocaloRef: 'IR1617 (177 cm)', bancadaRef: 'IR1643 (169 cm)' },
  { reference: 'IR1531', type: 'corrido', moduleHeightCm: 47, finalHeightCm: 49, standardDepthCm: 46, finalWidthCm: 202, moduleWidthCombos: ['62+137'], points: 58, ledPoints: 63, zocaloRef: 'IR1618 (192 cm)', bancadaRef: 'IR1644 (184 cm)' },
  { reference: 'IR1532', type: 'corrido', moduleHeightCm: 47, finalHeightCm: 49, standardDepthCm: 46, finalWidthCm: 217, moduleWidthCombos: ['62+152', '92+122'], points: 61, ledPoints: 63, zocaloRef: 'IR1619 (207 cm)', bancadaRef: 'IR1645 (199 cm)' },
  { reference: 'IR1533', type: 'corrido', moduleHeightCm: 47, finalHeightCm: 49, standardDepthCm: 46, finalWidthCm: 232, moduleWidthCombos: ['92+137'], points: 63, ledPoints: 80, zocaloRef: 'IR1620 (222 cm)', bancadaRef: 'IR1646 (214 cm)' },
  { reference: 'IR1534', type: 'corrido', moduleHeightCm: 47, finalHeightCm: 49, standardDepthCm: 46, finalWidthCm: 247, moduleWidthCombos: ['62+182', '92+152', '122+122'], points: 66, ledPoints: 80, zocaloRef: 'IR1621 (237 cm)', bancadaRef: 'IR1647 (229 cm)' },
  { reference: 'IR1535', type: 'corrido', moduleHeightCm: 47, finalHeightCm: 49, standardDepthCm: 46, finalWidthCm: 262, moduleWidthCombos: ['122+137'], points: 68, ledPoints: 80, zocaloRef: 'IR1622 (252 cm)', bancadaRef: 'IR1648 (244 cm)' },
  { reference: 'IR1536', type: 'corrido', moduleHeightCm: 47, finalHeightCm: 49, standardDepthCm: 46, finalWidthCm: 277, moduleWidthCombos: ['92+182', '122+152', '137+137', '62+212'], points: 71, ledPoints: 80, zocaloRef: 'IR1623 (267 cm)', bancadaRef: 'IR1650 (262 cm)' },

  // Corridos con base y bandeja alt. 39 (módulos 32 cm) - p. 130 catálogo
  { reference: 'IR1537', type: 'corrido_base_bandeja', moduleHeightCm: 32, finalHeightCm: 39, standardDepthCm: 46, finalWidthCm: 127, moduleWidthCombos: ['62+62'], points: 82, ledPoints: 46, zocaloRef: 'IR1615 (117 cm)', bancadaRef: 'IR1641 (109 cm)' },
  { reference: 'IR1538', type: 'corrido_base_bandeja', moduleHeightCm: 32, finalHeightCm: 39, standardDepthCm: 46, finalWidthCm: 157, moduleWidthCombos: ['62+92'], points: 88, ledPoints: 63, zocaloRef: 'IR1616 (147 cm)', bancadaRef: 'IR1642 (139 cm)' },
  { reference: 'IR1539', type: 'corrido_base_bandeja', moduleHeightCm: 32, finalHeightCm: 39, standardDepthCm: 46, finalWidthCm: 187, moduleWidthCombos: ['62+122', '92+92'], points: 94, ledPoints: 63, zocaloRef: 'IR1617 (177 cm)', bancadaRef: 'IR1643 (169 cm)' },
  { reference: 'IR1540', type: 'corrido_base_bandeja', moduleHeightCm: 32, finalHeightCm: 39, standardDepthCm: 46, finalWidthCm: 202, moduleWidthCombos: ['62+137'], points: 98, ledPoints: 63, zocaloRef: 'IR1618 (192 cm)', bancadaRef: 'IR1644 (184 cm)' },
  { reference: 'IR1541', type: 'corrido_base_bandeja', moduleHeightCm: 32, finalHeightCm: 39, standardDepthCm: 46, finalWidthCm: 217, moduleWidthCombos: ['62+152', '92+122'], points: 102, ledPoints: 63, zocaloRef: 'IR1619 (207 cm)', bancadaRef: 'IR1645 (199 cm)' },
  { reference: 'IR1542', type: 'corrido_base_bandeja', moduleHeightCm: 32, finalHeightCm: 39, standardDepthCm: 46, finalWidthCm: 232, moduleWidthCombos: ['92+137'], points: 108, ledPoints: 80, zocaloRef: 'IR1620 (222 cm)', bancadaRef: 'IR1646 (214 cm)' },
  { reference: 'IR1543', type: 'corrido_base_bandeja', moduleHeightCm: 32, finalHeightCm: 39, standardDepthCm: 46, finalWidthCm: 247, moduleWidthCombos: ['62+182', '92+152', '122+122'], points: 114, ledPoints: 80, zocaloRef: 'IR1621 (237 cm)', bancadaRef: 'IR1647 (229 cm)' },
  { reference: 'IR1544', type: 'corrido_base_bandeja', moduleHeightCm: 32, finalHeightCm: 39, standardDepthCm: 46, finalWidthCm: 262, moduleWidthCombos: ['122+137'], points: 121, ledPoints: 80, zocaloRef: 'IR1622 (252 cm)', bancadaRef: 'IR1648 (244 cm)' },
  { reference: 'IR1545', type: 'corrido_base_bandeja', moduleHeightCm: 32, finalHeightCm: 39, standardDepthCm: 46, finalWidthCm: 277, moduleWidthCombos: ['92+182', '122+152', '137+137', '62+212'], points: 129, ledPoints: 80, zocaloRef: 'IR1623 (267 cm)', bancadaRef: 'IR1650 (262 cm)' },

  // Corridos con base y bandeja alt. 54 (módulos 47 cm) - p. 130 catálogo
  { reference: 'IR1546', type: 'corrido_base_bandeja', moduleHeightCm: 47, finalHeightCm: 54, standardDepthCm: 46, finalWidthCm: 127, moduleWidthCombos: ['62+62'], points: 87, ledPoints: 46, zocaloRef: 'IR1615 (117 cm)', bancadaRef: 'IR1641 (109 cm)' },
  { reference: 'IR1547', type: 'corrido_base_bandeja', moduleHeightCm: 47, finalHeightCm: 54, standardDepthCm: 46, finalWidthCm: 157, moduleWidthCombos: ['62+92'], points: 93, ledPoints: 63, zocaloRef: 'IR1616 (147 cm)', bancadaRef: 'IR1642 (139 cm)' },
  { reference: 'IR1548', type: 'corrido_base_bandeja', moduleHeightCm: 47, finalHeightCm: 54, standardDepthCm: 46, finalWidthCm: 187, moduleWidthCombos: ['62+122', '92+92'], points: 99, ledPoints: 63, zocaloRef: 'IR1617 (177 cm)', bancadaRef: 'IR1643 (169 cm)' },
  { reference: 'IR1549', type: 'corrido_base_bandeja', moduleHeightCm: 47, finalHeightCm: 54, standardDepthCm: 46, finalWidthCm: 202, moduleWidthCombos: ['62+137'], points: 103, ledPoints: 63, zocaloRef: 'IR1618 (192 cm)', bancadaRef: 'IR1644 (184 cm)' },
  { reference: 'IR1550', type: 'corrido_base_bandeja', moduleHeightCm: 47, finalHeightCm: 54, standardDepthCm: 46, finalWidthCm: 217, moduleWidthCombos: ['62+152', '92+122'], points: 107, ledPoints: 63, zocaloRef: 'IR1619 (207 cm)', bancadaRef: 'IR1645 (199 cm)' },
  { reference: 'IR1551', type: 'corrido_base_bandeja', moduleHeightCm: 47, finalHeightCm: 54, standardDepthCm: 46, finalWidthCm: 232, moduleWidthCombos: ['92+137'], points: 113, ledPoints: 80, zocaloRef: 'IR1620 (222 cm)', bancadaRef: 'IR1646 (214 cm)' },
  { reference: 'IR1552', type: 'corrido_base_bandeja', moduleHeightCm: 47, finalHeightCm: 54, standardDepthCm: 46, finalWidthCm: 247, moduleWidthCombos: ['62+182', '92+152', '122+122'], points: 120, ledPoints: 80, zocaloRef: 'IR1621 (237 cm)', bancadaRef: 'IR1647 (229 cm)' },
  { reference: 'IR1553', type: 'corrido_base_bandeja', moduleHeightCm: 47, finalHeightCm: 54, standardDepthCm: 46, finalWidthCm: 262, moduleWidthCombos: ['122+137'], points: 127, ledPoints: 80, zocaloRef: 'IR1622 (252 cm)', bancadaRef: 'IR1648 (244 cm)' },
  { reference: 'IR1554', type: 'corrido_base_bandeja', moduleHeightCm: 47, finalHeightCm: 54, standardDepthCm: 46, finalWidthCm: 277, moduleWidthCombos: ['92+182', '122+152', '137+137', '62+212'], points: 135, ledPoints: 80, zocaloRef: 'IR1623 (267 cm)', bancadaRef: 'IR1650 (262 cm)' },
];

export interface RevestimientoRecommendation {
  spec: IrisRevestimientoSpec | null;
  targetWidthCm: number;
  isExceedingMaxBoard: boolean;
  isSpecialDepthOrMeasure: boolean;
  dividerRuleAlert: string | null;
}

export function recommendIrisRevestimiento(params: {
  type: IrisRevestimientoType;
  moduleHeightCm: 32 | 47;
  module1WidthCm: number;
  module2WidthCm?: number;
  moduleDepthCm: number;
}): RevestimientoRecommendation {
  const { type, moduleHeightCm, module1WidthCm, module2WidthCm = 0, moduleDepthCm } = params;
  const isSingle = type === 'individual';
  const targetWidthCm = isSingle ? module1WidthCm + 2 : module1WidthCm + module2WidthCm + 3;
  const isExceedingMaxBoard = !isSingle && targetWidthCm > 277;

  const candidates = IRIS_REVESTIMIENTOS.filter(
    (r) => r.type === type && r.moduleHeightCm === moduleHeightCm
  ).sort((a, b) => a.finalWidthCm - b.finalWidthCm);

  // Exact match or next upper standard size up to 277 cm
  const exact = candidates.find((c) => c.finalWidthCm === targetWidthCm);
  const nextUpper = candidates.find((c) => c.finalWidthCm >= targetWidthCm);
  const spec = exact || nextUpper || null;

  const isSpecialDepthOrMeasure = moduleDepthCm !== 46 || (!exact && !isExceedingMaxBoard);
  const dividerRuleAlert = isSpecialDepthOrMeasure
    ? `Revestimiento especial (fondo ${moduleDepthCm} cm${!exact && spec ? `, ancho ${targetWidthCm} cm sobre ${spec.finalWidthCm} cm` : ''}): LOS SEPARADORES deben pedirse exactamente a la medida del revestimiento (fondo ${moduleDepthCm} cm y alto interior correspondiente).`
    : null;

  return {
    spec,
    targetWidthCm,
    isExceedingMaxBoard,
    isSpecialDepthOrMeasure,
    dividerRuleAlert,
  };
}

const CURATED_SEED_ITEMS: CatalogItem[] = [
  // ======================== IRIS 2.0 (SALONES) ========================
  {
    id: 'seed-iris-ir1001',
    catalogId: 'iris',
    reference: 'IR1001',
    name: 'Módulo bajo 1 puerta abatible con revestimiento',
    description: 'Bajo modular con revestimiento lateral de 10 mm y frente de 19 mm. Admite apoyo regulable, zócalo, base, colgado o pata metálica.',
    category: 'Bajos con revestimiento',
    dimensions: '62 x 34/49 x 46 cm',
    points: 185,
    finishes: 'Casco/Rev: Base · Frente: Base o Mármol Oro/Gris',
    combinations: 'Rayado S/T/X/Y/Z opcional en frente',
    surcharges: 'Herraje colgar disponible · Reducción +30% · Cajeado +40%',
    accessories: 'Sistemas apoyo IR1605-IR1654',
    notes: 'En altura 19 cm revisar X (no colgable). Indicar colores 1, 2 y 3 en dibujo.',
    source: 'base_pdf',
    flags: {
      hasHangingHardwareOption: true,
      isSpecialCutCandidate: true,
      isDoorModule: true,
      supportsRevestimiento: true,
    },
  },
  {
    id: 'seed-iris-ir1078',
    catalogId: 'iris',
    reference: 'IR1078',
    name: 'Módulo bajo TV fondo 52 con cajón y hueco diáfano',
    description: 'Bajo especial TV fondo 52 cm con pasacables opcional y frente push o tirador embutido.',
    category: 'Bajos TV con revestimiento',
    dimensions: '152 x 34 x 52 cm',
    points: 342,
    finishes: 'Base · Frente Base o Mármol',
    combinations: 'Tirador embutido Blanco/Grafito o Push',
    surcharges: 'Reducción fondo mín. 36 cm (+40% cajones) · Apoyo colgado NO permitido (X)',
    accessories: 'Suplemento TV IR1555-IR1567',
    notes: 'Atención: marcado con X para colgado en catálogo técnico TV.',
    source: 'base_pdf',
    flags: {
      hasHangingHardwareOption: false,
      hangingHardwareForbidden: true,
      isSpecialCutCandidate: true,
      supportsRevestimiento: true,
    },
  },
  {
    id: 'seed-iris-ir1120',
    catalogId: 'iris',
    reference: 'IR1120',
    name: 'Módulo bajo vitrina 2 puertas cristal con revestimiento',
    description: 'Módulo bajo vitrina con marco de aluminio Blanco/Grafito y cristal Transparente, Gris Parsol o Rayado.',
    category: 'Bajos con revestimiento y cristal',
    dimensions: '122 x 49 x 46 cm',
    points: 398,
    finishes: 'Marco aluminio Blanco/Grafito · Cristal a elegir',
    combinations: 'Barra de LED embutida interior opcional (+46 / +63 pts)',
    surcharges: 'LED embutida +46 / +63 pts · Puerta cristal SOLO admite reducción de fondo (+30%)',
    accessories: 'Herraje colgar opcional o apoyo suelo · Bulto puerta cristal',
    notes: 'Confirmar siempre tipo de cristal, color de marco, bulto de puerta de cristal y preguntar a Miguel Jordán.',
    source: 'base_pdf',
    flags: {
      hasLedOption: true,
      ledOptionsSummary: 'Barra LED embutida (+46 / +63 pts)',
      hasHangingHardwareOption: true,
      isDoorModule: true,
      isCrystalDoorDefault: true,
      supportsRevestimiento: true,
    },
  },
  {
    id: 'seed-iris-ir1158',
    catalogId: 'iris',
    reference: 'IR1158',
    name: 'Bajo para revestimiento corrido 1 cajón alt. 32',
    description: 'Módulo bajo diseñado para composición con revestimiento corrido superior (rev. 34 cm o 39 cm con base y bandeja). Requiere definir apoyo o herraje de colgar.',
    category: 'Bajos para revestimiento corrido',
    dimensions: '62 x 32 x 46 cm',
    points: 162,
    finishes: 'Base · Frente Base/Mármol',
    combinations: 'Apertura Push o Tirador embutido (Blanco/Grafito)',
    surcharges: 'INCREMENTO HERRAJE DE COLGAR: +27 pts (anchos 62/92) · +39 pts (122–212)',
    accessories: 'Revestimiento recomendado: IR1505 (64x34) o corrido IR1519–IR1527 (alt. 34) / IR1537–IR1545 (alt. 39)',
    notes: 'Si se reduce el fondo del módulo (ej. fondo 34 cm), el revestimiento y los separadores deben ir a la misma medida especial.',
    source: 'base_pdf',
    flags: {
      hasHangingHardwareOption: true,
      hangingHardwareCost: '+27 pts (62/92 cm) · +39 pts (122-212 cm)',
      isSpecialCutCandidate: true,
      supportsRevestimiento: true,
    },
  },
  {
    id: 'seed-iris-ir1210',
    catalogId: 'iris',
    reference: 'IR1210',
    name: 'Bajo para revestimiento corrido 2 puertas + 2 cajones alt. 47',
    description: 'Módulo bajo modular para revestimiento corrido altura 47 cm (rev. 49 cm o 54 cm con base y bandeja), fondo 46 cm.',
    category: 'Bajos para revestimiento corrido',
    dimensions: '152 x 47 x 46 cm',
    points: 356,
    finishes: 'Casco Base · Frentes Base o Mármol Oro/Gris',
    combinations: 'Rayado S/T/X/Y/Z opcional · Cambio puerta madera a cristal +75 pts',
    surcharges: 'INCREMENTO HERRAJE DE COLGAR: +39 pts (ancho 152 cm) · Cambio a puerta cristal +75 pts',
    accessories: 'Herraje de colgar · Revestimiento IR1516 (154x49) o corrido IR1528–IR1536 / IR1546–IR1554',
    notes: 'Si lleva cambio de puerta madera por cristal: +75 pts, bulto de puerta de cristal y preguntar a Miguel Jordán.',
    source: 'base_pdf',
    flags: {
      hasHangingHardwareOption: true,
      hangingHardwareCost: '+39 pts (anchos 122–212 cm)',
      isSpecialCutCandidate: true,
      isDoorModule: true,
      supportsRevestimiento: true,
    },
  },
  {
    id: 'seed-iris-ir1325',
    catalogId: 'iris',
    reference: 'IR1325',
    name: 'Aparador 4 puertas con revestimiento alt. 79',
    description: 'Módulo aparador alto 79 cm fondo 46 cm con estantes interiores regulables.',
    category: 'Aparadores y verticales',
    dimensions: '182 x 79 x 46 cm',
    points: 512,
    finishes: 'Base · Frentes Mármol o Base',
    combinations: 'Estante madera adicional +15 pts · Puerta aluminio/cristal +75 pts',
    surcharges: 'Reducción ancho/alto/fondo +30% · Cajeado +40% · Puerta cristal +75 pts',
    accessories: 'Bancada metálica +18 cm / Pata metálica +14 cm · Bulto puerta cristal si cambia',
    notes: 'Aparador de suelo: no colgar en pared. Si cambia puerta de madera por cristal: bulto puerta cristal + preguntar a Miguel Jordán.',
    source: 'base_pdf',
    flags: {
      hasHangingHardwareOption: false,
      hangingHardwareForbidden: true,
      isSpecialCutCandidate: true,
      isDoorModule: true,
      supportsRevestimiento: true,
    },
  },
  {
    id: 'seed-iris-ir1505',
    catalogId: 'iris',
    reference: 'IR1505–IR1518',
    name: 'Revestimiento individual con LED opcional en suelo (alt. 34 / 49 cm)',
    description: 'Revestimiento individual de 10 mm para 1 módulo bajo de altura 32 cm (total 34 cm) o altura 47 cm (total 49 cm). Anchos 64 a 214 cm, fondo 46 cm.',
    category: 'Revestimientos y Suplementos TV',
    dimensions: '64/94/124/139/154/184/214 x 34/49 x 46 cm',
    points: 35,
    finishes: 'Colores Base Iris 2.0 (10 mm)',
    combinations: 'Para 1 módulo bajo alt. 32 (IR1505–IR1511) o alt. 47 (IR1512–IR1518)',
    surcharges: 'LED en suelo +46 pts (64–124 cm) / +63 pts (139–214 cm) · Especiales +15%/+30%',
    accessories: 'Separadores interiores según medida del revestimiento',
    notes: 'AVISO: Si el revestimiento es especial (ej. fondo 34 cm o medida reducida), los separadores deben ser de la medida exacta del revestimiento.',
    source: 'base_pdf',
    flags: {
      hasLedOption: true,
      ledOptionsSummary: 'LED en suelo (+46 / +63 pts)',
      isSpecialCutCandidate: true,
      supportsRevestimiento: true,
      isRevestimientoItem: true,
    },
  },
  {
    id: 'seed-iris-ir1519',
    catalogId: 'iris',
    reference: 'IR1519–IR1536',
    name: 'Revestimiento corrido tapa + suelo + costados + separador 1 cm (alt. 34 / 49 cm)',
    description: 'Revestimiento corrido continuo (máx. 277 cm) para unir 2 módulos de altura 32 cm (total 34 cm) o 47 cm (total 49 cm), incluye separador vertical de 1 cm.',
    category: 'Revestimientos y Suplementos TV',
    dimensions: '127–277 x 34/49 x 46 cm',
    points: 53,
    finishes: 'Colores Base Iris 2.0 (10 mm)',
    combinations: 'IR1519–IR1527 (alt. 34) · IR1528–IR1536 (alt. 49) · Zócalos IR1615–IR1623',
    surcharges: 'LED +46 pts (127 cm) / +63 pts (157–217 cm) / +80 pts (232–277 cm)',
    accessories: 'Separador vertical 1 cm incluido · Zócalo/Bancada corrido',
    notes: 'AVISO: En revestimientos corridos especiales (ej. fondo reducido 34 cm), vigilar que los separadores tengan la medida exacta del revestimiento.',
    source: 'base_pdf',
    flags: {
      hasLedOption: true,
      ledOptionsSummary: 'LED corrido (+46 / +63 / +80 pts)',
      isSpecialCutCandidate: true,
      supportsRevestimiento: true,
      isRevestimientoItem: true,
    },
  },
  {
    id: 'seed-iris-ir1537',
    catalogId: 'iris',
    reference: 'IR1537–IR1554',
    name: 'Revestimiento corrido con base y bandeja (alt. 39 / 54 cm)',
    description: 'Revestimiento corrido con base inferior y bandeja superior (máx. 277 cm). Alt. 39 cm para módulos de 32 cm (IR1537–IR1545) o alt. 54 cm para módulos de 47 cm (IR1546–IR1554).',
    category: 'Revestimientos y Suplementos TV',
    dimensions: '127–277 x 39/54 x 46 cm',
    points: 94,
    finishes: 'Colores Base · Especificar módulo con bandeja y módulo con base',
    combinations: 'Incluye tapa, suelo, costados, separador de 1 cm, base y bandeja',
    surcharges: 'LED +46 / +63 / +80 pts · Medidas especiales +30%',
    accessories: 'Separador vertical a medida del revestimiento',
    notes: 'AVISO: Indicar qué módulo lleva bandeja y cuál base. Si el revestimiento es especial, los separadores deben ir a la medida exacta del revestimiento.',
    source: 'base_pdf',
    flags: {
      hasLedOption: true,
      ledOptionsSummary: 'LED corrido (+46 / +63 / +80 pts)',
      isSpecialCutCandidate: true,
      supportsRevestimiento: true,
      isRevestimientoItem: true,
    },
  },
  {
    id: 'seed-iris-ir1420',
    catalogId: 'iris',
    reference: 'IR1420',
    name: 'Módulo alto puerta elevable fondo 35',
    description: 'Módulo alto colgado con puerta elevable y compases hidráulicos.',
    category: 'Altos horizontales y verticales',
    dimensions: '120 x 35 x 35 cm',
    points: 204,
    finishes: 'Base · Frente Base/Mármol/Cristal',
    combinations: 'Rayado tipo U exclusivo en elevables · Luz LED interior opcional',
    surcharges: 'Herraje de colgar incluido en altos · LED opcional +46/+63 pts',
    accessories: 'Estante adicional +15 pts',
    notes: 'Confirmar sentido de apertura y si incorpora iluminación LED.',
    source: 'base_pdf',
    flags: { hasLedOption: true, ledOptionsSummary: 'Opcional LED interior (+46 / +63 pts)', hasHangingHardwareOption: true, hangingHardwareCost: 'Incluido en módulos altos' },
  },
  {
    id: 'seed-iris-pac',
    catalogId: 'iris',
    reference: 'PAC',
    name: 'Panel Alistonado Centrado (Iris 2.0)',
    description: 'Panel alistonado central decorativo (trasera 1,9 cm + listón 2,5 cm) con herraje de colgar metálico. Admite tiras LED 1L, 2L, 3L o 4L.',
    category: 'Paneles decorativos y LED',
    dimensions: 'Según módulo (ej. 120/150/180 x 120–210 cm)',
    points: 290,
    finishes: 'Base · Listones a juego o contraste',
    combinations: 'Marco trasero opcional · Rebaje de rodapié · Dirección de veta obligatoria',
    surcharges: 'LED: 1L (+63 pts) · 2L (+101 pts) · 3L (+121 pts) · 4L (+142 pts)',
    accessories: 'Transformador LED, interruptor/sensor, marco trasero y rebaje de rodapié',
    notes: 'AVISO CRÍTICO: Confirmar LED (1L-4L), marco trasero, rebaje de rodapié e indicar SIEMPRE la dirección de la veta.',
    source: 'base_pdf',
    flags: { isPanel: true, isAlistonadoPanel: true, hasLedOption: true, ledOptionsSummary: '1L (+63) · 2L (+101) · 3L (+121) · 4L (+142 pts)' },
  },
  {
    id: 'seed-iris-pal',
    catalogId: 'iris',
    reference: 'PAL',
    name: 'Panel Alistonado Lateral (Iris 2.0)',
    description: 'Panel alistonado lateral decorativo (trasera 1,9 cm + listón 2,5 cm) para remate lateral de salón o TV con herraje de colgar metálico.',
    category: 'Paneles decorativos y LED',
    dimensions: 'Anchos 25–59 cm (3–7 listones) x Alto 31–277 cm',
    points: 108,
    finishes: 'Base · Listones a juego o contraste',
    combinations: 'Marco trasero opcional · Rebaje de rodapié · Dirección de veta obligatoria',
    surcharges: 'LED: 1L (+63 pts) · 2L (+101 pts) · 3L (+121 pts) · 4L (+142 pts)',
    accessories: 'Marco trasero, rebaje de rodapié y transformador LED si aplica',
    notes: 'AVISO CRÍTICO: Confirmar LED, marco trasero, rebaje de rodapié e indicar SIEMPRE la dirección de la veta.',
    source: 'base_pdf',
    flags: { isPanel: true, isAlistonadoPanel: true, hasLedOption: true, ledOptionsSummary: '1L (+63) · 2L (+101) · 3L (+121) · 4L (+142 pts)' },
  },
  {
    id: 'seed-iris-pl',
    catalogId: 'iris',
    reference: 'PL',
    name: 'Panel Liso (Iris 2.0)',
    description: 'Panel trasero liso de 1,9 cm con herraje de colgar metálico para salones, compatible con estantes, suplemento TV y barras LED.',
    category: 'Paneles decorativos y LED',
    dimensions: '30–275 x 30–205 cm (según composición)',
    points: 121,
    finishes: 'Base · Mármol Oro / Mármol Gris',
    combinations: 'Marco trasero · Rebaje rodapié · Dirección de veta obligatoria',
    surcharges: 'LED: 1L (+63 pts) · 2L (+101 pts) · 3L (+121 pts) · 4L (+142 pts)',
    accessories: 'Marco trasero y rebaje rodapié',
    notes: 'AVISO CRÍTICO: Indicar SIEMPRE la dirección de la veta (vertical u horizontal). Confirmar si lleva LED.',
    source: 'base_pdf',
    flags: { isPanel: true, hasLedOption: true, ledOptionsSummary: '1L (+63) · 2L (+101) · 3L (+121) · 4L (+142 pts)' },
  },
  {
    id: 'seed-iris-pr',
    catalogId: 'iris',
    reference: 'PR',
    name: 'Panel Rayado (Iris 2.0)',
    description: 'Panel trasero rayado de 1,9 cm con herraje de colgar metálico para salones y zonas de TV.',
    category: 'Paneles decorativos y LED',
    dimensions: '30–275 x 30–205 cm (según composición)',
    points: 204,
    finishes: 'Base · Mármol Oro / Mármol Gris',
    combinations: 'Rayado vertical u horizontal · Dirección de veta obligatoria',
    surcharges: 'LED: 1L (+63 pts) · 2L (+101 pts) · 3L (+121 pts) · 4L (+142 pts)',
    accessories: 'Marco trasero y rebaje rodapié',
    notes: 'AVISO CRÍTICO: Indicar SIEMPRE la dirección de la veta (vertical u horizontal). Confirmar si lleva LED.',
    source: 'base_pdf',
    flags: { isPanel: true, hasLedOption: true, ledOptionsSummary: '1L (+63) · 2L (+101) · 3L (+121) · 4L (+142 pts)' },
  },
  {
    id: 'seed-iris-ir1555',
    catalogId: 'iris',
    reference: 'IR1555',
    name: 'Suplemento TV con pasacables y opción LED',
    description: 'Suplemento elevador para televisor sobre bajo modular con canaleta oculta.',
    category: 'Suplementos TV y Revestimientos',
    dimensions: '120 x 16 x 35 cm',
    points: 118,
    finishes: 'Base · Mármol',
    combinations: 'Iluminación LED trasera opcional',
    surcharges: 'Opción barra LED trasera (+63 pts)',
    accessories: 'Herraje fijación',
    notes: 'Confirmar si lleva LED trasera y ancho exacto de TV.',
    source: 'base_pdf',
    flags: { hasLedOption: true, ledOptionsSummary: 'Barra LED trasera (+63 pts)' },
  },

  // ======================== NOA ROSAMOR (DORMITORIOS) ========================
  {
    id: 'seed-noa-n5000',
    catalogId: 'noa',
    reference: 'N5000',
    name: 'Cabezal Modelo 1 liso con detalle central',
    description: 'Cabezal de dormitorio en tablero de 19/40 mm para cama de 135/150/180 cm. Admite iluminación LED integrada.',
    category: 'Cabezales',
    dimensions: '264/284 x 120/140 x 4 cm',
    points: 280,
    finishes: 'Base · Combinación Mármol Calacata/Roma/Travertino',
    combinations: 'Altura 140/142 cm (+32/+23 pts) recomendada para mesitas 3 cajones',
    surcharges: 'Barra LED (+66 pts) · 2 barras LED (+72/+105 pts) · 2 focos LED (+46 pts) · USB (+20)',
    accessories: 'Llaves de luz blancas/negras (+76/+38 pts) · Cargadores USB',
    notes: 'AVISO: Preguntar siempre si quiere LED, altura 120 o 140, y lado de mesitas/llaves.',
    source: 'base_pdf',
    flags: { isCabezal: true, hasLedOption: true, ledOptionsSummary: 'Barra LED (+66) · 2 barras (+72/+105) · 2 focos (+46 pts)' },
  },
  {
    id: 'seed-noa-n5095',
    catalogId: 'noa',
    reference: 'N5095',
    name: 'Cabezal Alistonado Nº 24 / 25 con opción LED sensor exterior',
    description: 'Cabezal alistonado de gran formato con paneles laterales para mesitas.',
    category: 'Cabezales',
    dimensions: '284 x 120/142 x 5,5 cm',
    points: 412,
    finishes: 'Base · Combinación Mármol o Tapizado',
    combinations: 'Altura 142 cm opcional para mesitas 3 cajones',
    surcharges: '2 barras LED con sensor exterior (+70 pts) · 1 barra lateral (+35 pts) · USB (+20)',
    accessories: 'Juego llaves de luz · Herraje fijación pared',
    notes: 'AVISO: Confirmar obligatoriamente LED con sensor exterior y si lleva llaves de luz.',
    source: 'base_pdf',
    flags: { isCabezal: true, hasLedOption: true, ledOptionsSummary: '2 barras LED con sensor exterior (+70 pts)' },
  },
  {
    id: 'seed-noa-n5208',
    catalogId: 'noa',
    reference: 'N5208',
    name: 'Mesita 2 cajones Modelo Nº 40 / 41 (opción colgada)',
    description: 'Mesita de noche de 2 cajones compatible con herraje de colgar a pared o apoyo al suelo.',
    category: 'Mesitas, cómodas y xinfoniers',
    dimensions: '50/60 x 42 x 41 cm',
    points: 148,
    finishes: 'Base · Frentes Mármol opcional',
    combinations: 'Tiradores Noa (Lingote Nº 42 solo Grafito)',
    surcharges: 'Herraje de colgar: +27 pts (45–94 cm) · +39 pts (124–184 cm) · Reducción ancho/fondo +28 pts',
    accessories: 'Incremento 1 cajón alto (+35 pts)',
    notes: 'Confirmar si va colgada (+27 pts) o apoyada al suelo, y cantidad (1 o 2 unidades).',
    source: 'base_pdf',
    flags: { hasHangingHardwareOption: true, hangingHardwareCost: '+27 pts (45–94 cm) · +39 pts (124–184 cm)', isSpecialCutCandidate: true },
  },
  {
    id: 'seed-noa-pac',
    catalogId: 'noa',
    reference: 'PAC',
    name: 'Panel Alistonado Centrado (Noa Rosamor)',
    description: 'Panel mural alistonado central para zonas de cama o vestidor con opción de iluminación LED.',
    category: 'Paneles decorativos y LED',
    dimensions: 'Según composición',
    points: 260,
    finishes: 'Base · Mármol Calacata/Roma/Travertino',
    combinations: 'Marco trasero · Rebaje rodapié · Dirección de veta obligatoria',
    surcharges: 'LED: 1L (+63) · 2L (+101) · 3L (+121) · 4L (+142) · 2 focos LED (+46 pts)',
    accessories: 'Marco trasero y rebaje de rodapié',
    notes: 'AVISO CRÍTICO: Confirmar LED, marco trasero, rebaje de rodapié e indicar SIEMPRE la dirección de la veta.',
    source: 'base_pdf',
    flags: { isPanel: true, isAlistonadoPanel: true, hasLedOption: true, ledOptionsSummary: '1L (+63) · 2L (+101) · 3L (+121) · 4L (+142) · 2 focos (+46 pts)' },
  },
  {
    id: 'seed-noa-pal',
    catalogId: 'noa',
    reference: 'PAL',
    name: 'Panel Alistonado Lateral (Noa Rosamor)',
    description: 'Panel mural alistonado lateral para cabeceros, mesitas o vestidor con herraje de colgar.',
    category: 'Paneles decorativos y LED',
    dimensions: 'Anchos 25–59 cm x Alto según composición',
    points: 123,
    finishes: 'Base · Combinación Mármol',
    combinations: 'Marco trasero · Rebaje rodapié · Dirección de veta obligatoria',
    surcharges: 'LED: 1L (+63) · 2L (+101) · 3L (+121) · 4L (+142) · 2 focos LED (+46 pts)',
    accessories: 'Marco trasero y rebaje de rodapié',
    notes: 'AVISO CRÍTICO: Confirmar LED, marco trasero, rebaje de rodapié e indicar SIEMPRE la dirección de la veta.',
    source: 'base_pdf',
    flags: { isPanel: true, isAlistonadoPanel: true, hasLedOption: true, ledOptionsSummary: '1L (+63) · 2L (+101) · 3L (+121) · 4L (+142) · 2 focos (+46 pts)' },
  },
  {
    id: 'seed-noa-pl-pr',
    catalogId: 'noa',
    reference: 'PL / PR',
    name: 'Panel Decorativo Liso o Rayado (Noa)',
    description: 'Panel mural liso o rayado de 1,9 cm para zonas de cama o vestidor con opción de iluminación LED.',
    category: 'Paneles decorativos y LED',
    dimensions: 'Según composición',
    points: 204,
    finishes: 'Base · Mármol Calacata/Roma/Travertino',
    combinations: 'Marco trasero · Rebaje rodapié · Dirección de veta obligatoria',
    surcharges: 'LED: 1L (+63) · 2L (+101) · 3L (+121) · 4L (+142) · 2 focos LED (+46 pts)',
    accessories: 'Estante integrado (Panel Nº 49 N5259) con LED superior +63 pts',
    notes: 'AVISO CRÍTICO: Indicar SIEMPRE la dirección de la veta en todos los paneles. Confirmar si lleva LED.',
    source: 'base_pdf',
    flags: { isPanel: true, hasLedOption: true, ledOptionsSummary: '1L (+63) · 2L (+101) · 3L (+121) · 4L (+142) · 2 focos (+46 pts)' },
  },
  {
    id: 'seed-noa-n5510',
    catalogId: 'noa',
    reference: 'N5510',
    name: 'Armario 4 puertas batientes (2 cuerpos)',
    description: 'Armario de puertas batientes altura 220/240/260 cm, fondo 60 cm. Incluye de serie 1 estante y 1 barra por cuerpo.',
    category: 'Armarios puertas batientes',
    dimensions: '180 x 220/240/260 x 60 cm',
    points: 645,
    finishes: 'Base · Puertas lisas o Mármol · Tiradores A–G',
    combinations: 'Admite divisores a suelo (54 cm) o con cajonera (46,5 cm)',
    surcharges: 'Reducciones sin incremento (tarifa medida superior) · Cajeado +105 pts/cuerpo (+15%) · LED +63/+103',
    accessories: 'Estante normal 54 cm (N6818) · Estante cajonera 46,5 cm (N6829)',
    notes: 'Montaje mínimo: +2 cm alto y +5 cm ancho. Si es especial, indicar qué cuerpo se corta.',
    source: 'base_pdf',
    flags: {
      isWardrobe: true,
      isSpecialCutCandidate: true,
      supportsDrawerDivider: true,
      hasLedOption: true,
      ledOptionsSummary: '1 barra LED/hueco (+63) · 2 barras (+103 pts)',
      defaultShelfDepthCm: 54,
    },
  },
  {
    id: 'seed-noa-n5940',
    catalogId: 'noa',
    reference: 'N5940',
    name: 'Armario 4 puertas plegables (2 cuerpos)',
    description: 'Armario de puertas plegables (N5887–N6111). CONSIDERADO ESPECIAL: requiere indicar qué cuerpo hay que cortar en medidas especiales y cumple restricciones de cajoneras y tiradores.',
    category: 'Armarios puertas plegables',
    dimensions: '182 x 220/240/260 x 60 cm',
    points: 785,
    finishes: 'Base · Combinación · Solo tiradores A, C, D (vertical) o A, E (horizontal)',
    combinations: 'SOLO ADMITE CAJONERAS ASIMÉTRICAS (N6721–N6745) · Requiere suelo cajonera si aplica',
    surcharges: 'Reducciones tarifa medida superior · Cajeado +105 pts/cuerpo · Separador colgador abatible N6863 (+5 pts)',
    accessories: 'Cajonera asimétrica · Suelo cajonera N6838–N6846 · Separador N6863',
    notes: 'ALERTA ESPECIAL: Puertas plegables requiere aviso de QUÉ CUERPO HAY QUE CORTAR si lleva reducción/cajeado. Estantes 46,5 cm si lleva divisor con cajonera, o 54 cm si no.',
    source: 'base_pdf',
    flags: {
      isWardrobe: true,
      isFoldingDoorWardrobe: true,
      isSpecialCutCandidate: true,
      supportsDrawerDivider: true,
      requiresAsymmetricDrawers: true,
      requiresDrawerFloor: true,
      hasLedOption: true,
      ledOptionsSummary: '1 barra LED/hueco (+63) · 2 barras (+103 pts)',
      defaultShelfDepthCm: 54,
    },
  },
  {
    id: 'seed-noa-n6335',
    catalogId: 'noa',
    reference: 'N6335',
    name: 'Armario 2 puertas correderas colgadas',
    description: 'Armario de puertas correderas colgadas (N6278–N6481), fondo 66 cm. De serie puerta exterior izquierda.',
    category: 'Armarios puertas correderas colgadas',
    dimensions: '202 x 220/240/260 x 66 cm',
    points: 830,
    finishes: 'Base · Perfilería y combinaciones según tarifa',
    combinations: 'Anchos marcados en rojo en catálogo SOLO ADMITEN CAJONERAS ASIMÉTRICAS',
    surcharges: 'Reducciones tarifa medida superior · Cajeado +105 pts/cuerpo (+10%) · LED +63/+103',
    accessories: 'OBLIGATORIO SUELO DE CAJONERA (N6838–N6846) si lleva cajonera · Divisor colgada',
    notes: 'ALERTA CORREDERA COLGADA: Necesita suelo de cajonera. Montaje mínimo: +5 cm alto, +5 cm ancho.',
    source: 'base_pdf',
    flags: {
      isWardrobe: true,
      isSlidingWardrobe: true,
      slidingType: 'colgada',
      isSpecialCutCandidate: true,
      supportsDrawerDivider: true,
      requiresDrawerFloor: true,
      hasLedOption: true,
      ledOptionsSummary: '1 barra LED/hueco (+63) · 2 barras (+103 pts)',
      defaultShelfDepthCm: 54,
    },
  },
  {
    id: 'seed-noa-n6550',
    catalogId: 'noa',
    reference: 'N6550',
    name: 'Armario 2 puertas correderas embutidas al suelo',
    description: 'Armario de puertas correderas embutidas al suelo (N6482–N6685), fondo 68 cm, costados y suelo de 25 mm.',
    category: 'Armarios puertas correderas embutidas',
    dimensions: '218 x 220/240/260 x 68 cm',
    points: 945,
    finishes: 'Base · Frentes lisos/cristal/combinados',
    combinations: 'Ancho 218 cm y huecos centrales en rojo SOLO ADMITEN CAJONERAS ASIMÉTRICAS',
    surcharges: 'Reducciones tarifa medida superior · Cajeado +105 pts/cuerpo (+10%) · LED +63/+103',
    accessories: 'OBLIGATORIO SUELO DE CAJONERA (N6838–N6846, 46,5 cm) · Jambas encastre N6929–N6932',
    notes: 'ALERTA CORREDERA EMBUTIDA: La cajonera necesita suelo de cajonera. Montaje mínimo: +4 cm alto, +5 cm ancho.',
    source: 'base_pdf',
    flags: {
      isWardrobe: true,
      isSlidingWardrobe: true,
      slidingType: 'embutida',
      isSpecialCutCandidate: true,
      supportsDrawerDivider: true,
      requiresAsymmetricDrawers: true,
      requiresDrawerFloor: true,
      hasLedOption: true,
      ledOptionsSummary: '1 barra LED/hueco (+63) · 2 barras (+103 pts)',
      defaultShelfDepthCm: 54,
    },
  },
  {
    id: 'seed-noa-n6695',
    catalogId: 'noa',
    reference: 'N6695',
    name: 'Cajonera interior armario 3 cajones (fondo 46,5 cm)',
    description: 'Cajonera estándar interior (N6686–N6720). Para 1–3 cajones suspendida exige estante inferior de 46,5 cm; en correderas/plegables exige suelo de cajonera.',
    category: 'Accesorios interiores de armario',
    dimensions: 'Ancho 40/44/48/72/82/90/98 x Fondo 46,5 cm',
    points: 138,
    finishes: 'Mismo color interior que armario',
    combinations: 'Versión asimétrica N6721–N6745 obligatoria en plegables y huecos rojos corredera',
    surcharges: 'Reducción ancho/fondo sin incremento (puntos medida superior)',
    accessories: 'Suelo de cajonera N6838–N6846 (correderas/plegables) · Estante 46,5 cm N6829–N6837',
    notes: '4 y 5 cajones NO son válidos para montaje suspendido (van siempre a suelo).',
    source: 'base_pdf',
    flags: { isWardrobe: true, requiresDrawerFloor: true, supportsDrawerDivider: true, defaultShelfDepthCm: 46.5 },
  },
  {
    id: 'seed-noa-n6818',
    catalogId: 'noa',
    reference: 'N6818–N6828',
    name: 'Estante normal de armario (Fondo 54 cm · 25 mm)',
    description: 'Estante interior estándar de armario en grosor 25 mm y fondo 54 cm. Válido cuando NO hay divisor con cajonera en ese hueco.',
    category: 'Estantes y divisores de armario',
    dimensions: 'Anchos 32–114 cm x Fondo 54 cm x 25 mm',
    points: 24,
    finishes: 'Base interior armario',
    combinations: 'Compatible con divisor a suelo N6882–N6896',
    surcharges: 'Reducción medida sin incremento (tarifa medida superior)',
    accessories: 'Soportes incluidos',
    notes: 'RECORDATORIO: Fondo 54 cm solo si NO lleva divisor con cajonera. Con divisor con cajonera usar 46,5 cm.',
    source: 'base_pdf',
    flags: { isWardrobe: true, supportsDrawerDivider: true, defaultShelfDepthCm: 54 },
  },
  {
    id: 'seed-noa-n6829',
    catalogId: 'noa',
    reference: 'N6829–N6837',
    name: 'Estante para cajonera suspendida / divisor cajonera (Fondo 46,5 cm)',
    description: 'Estante reducido a 46,5 cm de fondo para combinar con divisor de cajonera (2/3/4/5 cajones) o cajonera suspendida.',
    category: 'Estantes y divisores de armario',
    dimensions: 'Anchos 40–114 cm x Fondo 46,5 cm x 25 mm',
    points: 24,
    finishes: 'Base interior armario',
    combinations: 'Obligatorio cuando hay divisor con cajonera',
    surcharges: 'Reducción medida sin incremento (tarifa medida superior)',
    accessories: 'Divisor cajonera N6897–N6920',
    notes: 'Si el armario lleva divisor con cajonera, los estantes de ese cuerpo son de 46,5 cm.',
    source: 'base_pdf',
    flags: { isWardrobe: true, supportsDrawerDivider: true, defaultShelfDepthCm: 46.5 },
  },
  {
    id: 'seed-noa-n6838',
    catalogId: 'noa',
    reference: 'N6838–N6846',
    name: 'Suelo sin mecanizar para cajonera (Fondo 46,5 cm)',
    description: 'Base obligatoria para apoyar cajoneras en armarios de puertas correderas (embutidas al suelo y colgadas) y puertas plegables.',
    category: 'Accesorios interiores de armario',
    dimensions: 'Anchos 40–114 cm x Fondo 46,5 cm x 25 mm',
    points: 29,
    finishes: 'Base interior armario',
    combinations: 'Imprescindible en correderas con cajonera y plegables con cajonera a suelo',
    surcharges: 'Reducción sin incremento (medida superior)',
    accessories: 'Cajoneras N6686–N6745',
    notes: 'AVISO CRÍTICO: No olvidar incluir este suelo cuando un armario de corredera lleve cajonera.',
    source: 'base_pdf',
    flags: { isWardrobe: true, isSlidingWardrobe: true, requiresDrawerFloor: true, defaultShelfDepthCm: 46.5 },
  },
  {
    id: 'seed-noa-n6897',
    catalogId: 'noa',
    reference: 'N6897–N6920',
    name: 'Divisor para cajonera 2, 3, 4 o 5 cajones (Fondo 46,5 cm)',
    description: 'Divisor vertical de 25 mm recortado a la altura exacta sobre la cajonera (distinta medida en batiente/colgada vs embutida).',
    category: 'Estantes y divisores de armario',
    dimensions: 'Fondo 46,5 cm · Alto según cajones y tipo de armario',
    points: 52,
    finishes: 'Base interior armario',
    combinations: 'Obliga a que los estantes del hueco sean de 46,5 cm',
    surcharges: 'Verificar tabla de cortes exactos según 220/240/260 cm',
    accessories: 'Estante 46,5 cm N6829–N6837',
    notes: 'AVISO: Al llevar divisor con cajonera, los estantes deben ser de 46,5 cm (no 54 cm).',
    source: 'base_pdf',
    flags: { isWardrobe: true, supportsDrawerDivider: true, defaultShelfDepthCm: 46.5 },
  },
];

const curatedKeys = new Set(
  CURATED_SEED_ITEMS.map((item) => `${item.catalogId}:${item.reference.toUpperCase()}`)
);

export const SEED_CATALOG_ITEMS: CatalogItem[] = [
  ...CURATED_SEED_ITEMS,
  ...EXTRACTED_PDF_ITEMS.filter(
    (item) => !curatedKeys.has(`${item.catalogId}:${item.reference.toUpperCase()}`)
  ),
];
