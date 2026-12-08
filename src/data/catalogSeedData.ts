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
  // ======================== IRIS 2.0 (PANELES Y SEPARADOR) ========================
  {
    id: 'seed-iris-pac',
    catalogId: 'iris',
    reference: 'PAC',
    name: 'Panel Alistonado Centrado (PAC)',
    description: 'Trasera de 1,9 cm + listón de 2,5 cm de grosor con herraje de colgar metálico (Catálogo técnico Iris 2.0, pág. 125).',
    category: 'Paneles alistonados',
    dimensions: '23–90 cm (3–11 listones) x 0–277 cm alto',
    points: 26,
    finishes: 'Base Iris 2.0 · Listones a juego o contraste',
    combinations: 'Marco trasero opcional · Rebaje de rodapié · Dirección de veta obligatoria',
    surcharges: 'Puntos según medida (26–299 pts) · LED: 1L (+63) · 2L (+101) · 3L (+121) · 4L (+142) · 2 focos (+46 pts)',
    accessories: 'Marco trasero, rebaje de rodapié, barras LED 1L–4L o focos LED',
    notes: 'AVISO CRÍTICO: Confirmar LED (1L–4L), marco trasero, rebaje de rodapié e indicar SIEMPRE la dirección de la veta.',
    source: 'base_pdf',
    flags: { isPanel: true, isAlistonadoPanel: true, hasLedOption: true, ledOptionsSummary: '1L (+63) · 2L (+101) · 3L (+121) · 4L (+142) · 2 focos (+46 pts)' },
  },
  {
    id: 'seed-iris-pal',
    catalogId: 'iris',
    reference: 'PAL',
    name: 'Panel Alistonado Lateral (PAL)',
    description: 'Trasera de 1,9 cm + listón de 2,5 cm de grosor con herraje de colgar metálico. Especificar mano Izquierdo o Derecho (Iris 2.0, pág. 125).',
    category: 'Paneles alistonados',
    dimensions: '25–92 cm (3–11 listones) x 0–277 cm alto',
    points: 26,
    finishes: 'Base Iris 2.0 · Listones a juego o contraste',
    combinations: 'Izquierdo / Derecho · Marco trasero opcional · Rebaje de rodapié · Dirección de veta obligatoria',
    surcharges: 'Puntos según medida (26–299 pts) · LED: 1L (+63) · 2L (+101) · 3L (+121) · 4L (+142) · 2 focos (+46 pts)',
    accessories: 'Marco trasero, rebaje de rodapié y transformador LED si aplica',
    notes: 'AVISO CRÍTICO: Indicar mano (Izquierdo/Derecho), LED, marco trasero, rebaje de rodapié y SIEMPRE la dirección de la veta.',
    source: 'base_pdf',
    flags: { isPanel: true, isAlistonadoPanel: true, hasLedOption: true, ledOptionsSummary: '1L (+63) · 2L (+101) · 3L (+121) · 4L (+142) · 2 focos (+46 pts)' },
  },
  {
    id: 'seed-iris-pl',
    catalogId: 'iris',
    reference: 'PL',
    name: 'Panel Liso (PL)',
    description: 'Tablero de 1,9 cm de grosor con herraje de colgar metálico (Catálogo técnico Iris 2.0, pág. 126).',
    category: 'Paneles alistonados',
    dimensions: 'Anchos 30–205 cm x Altos 30–275 cm',
    points: 22,
    finishes: 'Colores Base · Mármol Oro / Mármol Gris',
    combinations: 'Marco trasero opcional · Rebaje de rodapié · Dirección de veta obligatoria',
    surcharges: 'Puntos según medida (22–268 pts) · LED: 1L (+63) · 2L (+101) · 3L (+121) · 4L (+142) · 2 focos (+46 pts)',
    accessories: 'Marco trasero y rebaje rodapié',
    notes: 'AVISO CRÍTICO: Indicar SIEMPRE la dirección de la veta (vertical u horizontal). Confirmar marco trasero, rebaje rodapié y LED.',
    source: 'base_pdf',
    flags: { isPanel: true, hasLedOption: true, ledOptionsSummary: '1L (+63) · 2L (+101) · 3L (+121) · 4L (+142) · 2 focos (+46 pts)' },
  },
  {
    id: 'seed-iris-pr',
    catalogId: 'iris',
    reference: 'PR',
    name: 'Panel Rayado (PR)',
    description: 'Tablero de 1,9 cm de grosor con herraje de colgar metálico (Catálogo técnico Iris 2.0, pág. 126).',
    category: 'Paneles alistonados',
    dimensions: 'Anchos 30–205 cm x Altos 30–277 cm',
    points: 27,
    finishes: 'Colores Base · Mármol Oro / Mármol Gris',
    combinations: 'Marco trasero opcional · Rebaje de rodapié · Dirección de veta obligatoria',
    surcharges: 'Puntos según medida (27–598 pts) · LED: 1L (+63) · 2L (+101) · 3L (+121) · 4L (+142) · 2 focos (+46 pts)',
    accessories: 'Marco trasero y rebaje rodapié',
    notes: 'AVISO CRÍTICO: Indicar SIEMPRE la dirección de la veta (vertical u horizontal). Confirmar marco trasero, rebaje rodapié y LED.',
    source: 'base_pdf',
    flags: { isPanel: true, hasLedOption: true, ledOptionsSummary: '1L (+63) · 2L (+101) · 3L (+121) · 4L (+142) · 2 focos (+46 pts)' },
  },
  {
    id: 'seed-iris-sa',
    catalogId: 'iris',
    reference: 'SA',
    name: 'Separador de Ambientes (SA)',
    description: 'Listones pivotantes de 4 cm de grosor y 12 cm de profundidad con marco exterior y niveladores (Catálogo técnico Iris 2.0, pág. 129).',
    category: 'Separador de ambientes',
    dimensions: 'Anchos 61–277 cm x Altos 130–277 cm x 12 cm',
    points: 112,
    finishes: 'Colores Base Iris 2.0',
    combinations: 'Listones pivotantes orientables tras montaje',
    surcharges: 'Puntos según medida (112–370 pts) · LED en listón superior: +46 / +63 / +80 pts según ancho',
    accessories: 'Niveladores inferiores · Transformador oculto en listón lateral a pared',
    notes: 'Si lleva LED en listón superior, el enchufe sale por la parte inferior del listón lateral que topa con pared.',
    source: 'base_pdf',
    flags: { hasLedOption: true, ledOptionsSummary: 'Barras LED listón superior (+46 / +63 / +80 pts según ancho)' },
  },

  // ======================== NOA ROSAMOR (PANELES) ========================
  {
    id: 'seed-noa-pac',
    catalogId: 'noa',
    reference: 'PAC',
    name: 'Panel Alistonado Centrado (PAC)',
    description: 'Trasera de 1,9 cm + listón de 2,5 cm de grosor con herraje de colgar metálico (Catálogo técnico Noa Rosamor, pág. 19).',
    category: 'Auxiliares y paneles',
    dimensions: '23–90 cm (3–11 listones) x 0–277 cm alto',
    points: 26,
    finishes: 'Colores Base Noa · Mármol Calacata/Roma/Travertino',
    combinations: 'Marco trasero opcional · Rebaje de rodapié · Dirección de veta obligatoria',
    surcharges: 'Puntos según medida (26–299 pts) · LED: 1L (+63) · 2L (+101) · 3L (+121) · 4L (+142) · 2 focos (+46 pts)',
    accessories: 'Marco trasero y rebaje de rodapié',
    notes: 'AVISO CRÍTICO: Confirmar LED, marco trasero, rebaje de rodapié e indicar SIEMPRE la dirección de la veta.',
    source: 'base_pdf',
    flags: { isPanel: true, isAlistonadoPanel: true, hasLedOption: true, ledOptionsSummary: '1L (+63) · 2L (+101) · 3L (+121) · 4L (+142) · 2 focos (+46 pts)' },
  },
  {
    id: 'seed-noa-pal',
    catalogId: 'noa',
    reference: 'PAL',
    name: 'Panel Alistonado Lateral (PAL)',
    description: 'Trasera de 1,9 cm + listón de 2,5 cm de grosor con herraje de colgar metálico. Especificar Izquierdo o Derecho (Noa Rosamor, pág. 19).',
    category: 'Auxiliares y paneles',
    dimensions: '25–92 cm (3–11 listones) x 0–277 cm alto',
    points: 26,
    finishes: 'Colores Base Noa · Mármol Calacata/Roma/Travertino',
    combinations: 'Izquierdo / Derecho · Marco trasero opcional · Rebaje de rodapié · Dirección de veta obligatoria',
    surcharges: 'Puntos según medida (26–299 pts) · LED: 1L (+63) · 2L (+101) · 3L (+121) · 4L (+142) · 2 focos (+46 pts)',
    accessories: 'Marco trasero y rebaje de rodapié',
    notes: 'AVISO CRÍTICO: Indicar mano (Izquierdo/Derecho), LED, marco trasero, rebaje de rodapié y SIEMPRE la dirección de la veta.',
    source: 'base_pdf',
    flags: { isPanel: true, isAlistonadoPanel: true, hasLedOption: true, ledOptionsSummary: '1L (+63) · 2L (+101) · 3L (+121) · 4L (+142) · 2 focos (+46 pts)' },
  },
  {
    id: 'seed-noa-pl',
    catalogId: 'noa',
    reference: 'PL',
    name: 'Panel Liso (PL)',
    description: 'Tablero de 1,9 cm de grosor con herraje de colgar metálico (Catálogo técnico Noa Rosamor, pág. 19).',
    category: 'Auxiliares y paneles',
    dimensions: 'Anchos 30–205 cm x Altos 30–275 cm',
    points: 22,
    finishes: 'Colores Base Noa · Mármol Calacata/Roma/Travertino',
    combinations: 'Marco trasero opcional · Rebaje de rodapié · Dirección de veta obligatoria',
    surcharges: 'Puntos según medida (22–268 pts) · LED: 1L (+63) · 2L (+101) · 3L (+121) · 4L (+142) · 2 focos (+46 pts)',
    accessories: 'Marco trasero y rebaje de rodapié',
    notes: 'AVISO CRÍTICO: Indicar SIEMPRE la dirección de la veta en todos los paneles. Confirmar marco trasero, rebaje rodapié y LED.',
    source: 'base_pdf',
    flags: { isPanel: true, hasLedOption: true, ledOptionsSummary: '1L (+63) · 2L (+101) · 3L (+121) · 4L (+142) · 2 focos (+46 pts)' },
  },
  {
    id: 'seed-noa-pr',
    catalogId: 'noa',
    reference: 'PR',
    name: 'Panel Rayado (PR)',
    description: 'Tablero de 1,9 cm de grosor con herraje de colgar metálico (Catálogo técnico Noa Rosamor, pág. 20).',
    category: 'Auxiliares y paneles',
    dimensions: 'Anchos 30–205 cm x Altos 30–277 cm',
    points: 27,
    finishes: 'Colores Base Noa · Mármol Calacata/Roma/Travertino',
    combinations: 'Marco trasero opcional · Rebaje de rodapié · Dirección de veta obligatoria',
    surcharges: 'Puntos según medida (27–598 pts) · LED: 1L (+63) · 2L (+101) · 3L (+121) · 4L (+142) · 2 focos (+46 pts)',
    accessories: 'Marco trasero y rebaje de rodapié',
    notes: 'AVISO CRÍTICO: Indicar SIEMPRE la dirección de la veta en todos los paneles. Confirmar marco trasero, rebaje rodapié y LED.',
    source: 'base_pdf',
    flags: { isPanel: true, hasLedOption: true, ledOptionsSummary: '1L (+63) · 2L (+101) · 3L (+121) · 4L (+142) · 2 focos (+46 pts)' },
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
