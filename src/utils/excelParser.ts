import * as XLSX from 'xlsx';
import { CatalogId, CatalogItem } from '../types/catalog';

export interface ParsedExcelPreview {
  fileName: string;
  sheetNames: string[];
  activeSheet: string;
  headers: string[];
  rows: Record<string, unknown>[];
}

export interface ExcelColumnMapping {
  reference: string;
  name: string;
  description: string;
  category: string;
  dimensions: string;
  points: string;
  basePrice: string;
  finishes: string;
  combinations: string;
  surcharges: string;
  accessories: string;
  notes: string;
}

const HEADER_ALIASES: Record<keyof ExcelColumnMapping, string[]> = {
  reference: ['referencia', 'ref', 'codigo', 'código', 'cod', 'sku', 'art'],
  name: ['nombre', 'articulo', 'artículo', 'mueble', 'titulo', 'título', 'modelo'],
  description: ['descripcion', 'descripción', 'detalle', 'concepto', 'texto'],
  category: ['categoria', 'categoría', 'familia', 'grupo', 'seccion', 'sección', 'tipo'],
  dimensions: ['medidas', 'medida', 'dimensiones', 'cota', 'cotas', 'tamano', 'tamaño', 'ancho'],
  points: ['puntos', 'pts', 'pto', 'puntuacion', 'puntuación', 'tarifa'],
  basePrice: ['precio', 'pvp', 'importe', 'euros', 'eur', '€'],
  finishes: ['acabados', 'acabado', 'colores', 'color'],
  combinations: ['combinaciones', 'combinacion', 'combinación', 'tapizado', 'marmol', 'mármol'],
  surcharges: ['incrementos', 'incremento', 'suplementos', 'suplemento', 'extras', 'extra', 'led'],
  accessories: ['accesorios', 'accesorio', 'componentes', 'herrajes', 'herraje'],
  notes: ['notas', 'nota', 'observaciones', 'observacion', 'aviso'],
};

function normalizeHeader(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

export async function parseExcelFile(file: File): Promise<ParsedExcelPreview> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array' });
  const sheetNames = workbook.SheetNames;
  const activeSheet = sheetNames[0] || 'Hoja1';
  const worksheet = workbook.Sheets[activeSheet];
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(worksheet, { defval: '' });
  const headers = rows.length > 0 ? Object.keys(rows[0]) : [];
  return {
    fileName: file.name,
    sheetNames,
    activeSheet,
    headers,
    rows,
  };
}

export async function parseExcelSheet(
  file: File,
  sheetName: string
): Promise<{ headers: string[]; rows: Record<string, unknown>[] }> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array' });
  const worksheet = workbook.Sheets[sheetName];
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(worksheet, { defval: '' });
  const headers = rows.length > 0 ? Object.keys(rows[0]) : [];
  return { headers, rows };
}

export function suggestColumnMapping(headers: string[]): ExcelColumnMapping {
  const findMatch = (aliases: string[]): string => {
    for (const h of headers) {
      const norm = normalizeHeader(h);
      if (aliases.some((alias) => norm === alias || norm.includes(alias))) {
        return h;
      }
    }
    return '';
  };

  return {
    reference: findMatch(HEADER_ALIASES.reference),
    name: findMatch(HEADER_ALIASES.name),
    description: findMatch(HEADER_ALIASES.description),
    category: findMatch(HEADER_ALIASES.category),
    dimensions: findMatch(HEADER_ALIASES.dimensions),
    points: findMatch(HEADER_ALIASES.points),
    basePrice: findMatch(HEADER_ALIASES.basePrice),
    finishes: findMatch(HEADER_ALIASES.finishes),
    combinations: findMatch(HEADER_ALIASES.combinations),
    surcharges: findMatch(HEADER_ALIASES.surcharges),
    accessories: findMatch(HEADER_ALIASES.accessories),
    notes: findMatch(HEADER_ALIASES.notes),
  };
}

function parseNumericCell(val: unknown): number {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val !== 'string') return 0;
  const cleaned = val
    .replace(/[€ptsPTS\s]/g, '')
    .replace(/\.(?=\d{3}(?:,|$))/g, '')
    .replace(',', '.');
  const num = Number(cleaned);
  return Number.isFinite(num) && num >= 0 ? num : 0;
}

function cleanTextCell(val: unknown, maxLen: number): string {
  if (val === null || val === undefined) return '';
  return String(val).replace(/\s+/g, ' ').trim().slice(0, maxLen);
}

export function mapRowsToTariffItems(
  rows: Record<string, unknown>[],
  mapping: ExcelColumnMapping,
  catalogId: CatalogId,
  importId: string
): Omit<CatalogItem, 'id'>[] {
  const result: Omit<CatalogItem, 'id'>[] = [];

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const refRaw = mapping.reference ? cleanTextCell(row[mapping.reference], 64) : '';
    const nameRaw = mapping.name ? cleanTextCell(row[mapping.name], 180) : '';
    const descRaw = mapping.description ? cleanTextCell(row[mapping.description], 600) : '';

    const reference = refRaw || (nameRaw ? `EX-${i + 1}` : '');
    const name = nameRaw || descRaw || reference;
    if (!reference || !name) continue;

    const points = mapping.points ? parseNumericCell(row[mapping.points]) : 0;
    const basePrice = mapping.basePrice ? parseNumericCell(row[mapping.basePrice]) : 0;

    result.push({
      catalogId,
      importId,
      reference,
      name,
      description: descRaw,
      category:
        (mapping.category ? cleanTextCell(row[mapping.category], 120) : '') ||
        'Tarifa Excel importada',
      dimensions: mapping.dimensions ? cleanTextCell(row[mapping.dimensions], 120) : '',
      points,
      basePrice: basePrice > 0 ? basePrice : undefined,
      finishes: mapping.finishes ? cleanTextCell(row[mapping.finishes], 240) : '',
      combinations: mapping.combinations ? cleanTextCell(row[mapping.combinations], 240) : '',
      surcharges: mapping.surcharges ? cleanTextCell(row[mapping.surcharges], 300) : '',
      accessories: mapping.accessories ? cleanTextCell(row[mapping.accessories], 300) : '',
      notes: mapping.notes ? cleanTextCell(row[mapping.notes], 400) : '',
      source: 'excel',
    });
  }

  return result;
}
