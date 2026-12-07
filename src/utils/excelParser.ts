import * as XLSX from 'xlsx';
import { CatalogId, CatalogItem } from '../types/catalog';

export const ALL_SHEETS_KEY = '__ALL_SHEETS__';

export interface ParsedExcelPreview {
  fileName: string;
  fileType: 'excel' | 'pdf';
  sheetNames: string[];
  activeSheet: string;
  headers: string[];
  rows: Record<string, unknown>[];
  headerRowIndex?: number;
  pageCount?: number;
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
  reference: ['referencia', 'ref', 'codigo', 'código', 'cod', 'sku', 'art', 'clave', 'modelo'],
  name: ['nombre', 'articulo', 'artículo', 'mueble', 'titulo', 'título', 'producto', 'denominacion', 'denominación'],
  description: ['descripcion', 'descripción', 'detalle', 'concepto', 'texto', 'caracteristicas', 'características'],
  category: ['categoria', 'categoría', 'familia', 'grupo', 'seccion', 'sección', 'tipo', 'hoja', 'serie'],
  dimensions: ['medidas', 'medida', 'dimensiones', 'cota', 'cotas', 'tamano', 'tamaño', 'ancho', 'alto', 'fondo'],
  points: ['puntos', 'pts', 'pto', 'puntuacion', 'puntuación', 'tarifa', 'valor'],
  basePrice: ['precio', 'pvp', 'importe', 'euros', 'eur', '€', 'coste'],
  finishes: ['acabados', 'acabado', 'colores', 'color', 'material'],
  combinations: ['combinaciones', 'combinacion', 'combinación', 'tapizado', 'marmol', 'mármol'],
  surcharges: ['incrementos', 'incremento', 'suplementos', 'suplemento', 'extras', 'extra', 'led'],
  accessories: ['accesorios', 'accesorio', 'componentes', 'herrajes', 'herraje'],
  notes: ['notas', 'nota', 'observaciones', 'observacion', 'aviso', 'comentarios'],
};

const ALL_HEADER_KEYWORDS = Object.values(HEADER_ALIASES).flat();

function normalizeHeader(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

const REF_CODE_REGEX = /\b(?:IR\s?\d{3,4}[A-Z]?|N\s?\d{4}[A-Z]?|PAC|PAL|PL|PR|SA|[A-Z]{1,4}[-]?\d{3,5}[A-Z]?)\b/gi;

function extractWorksheetTable(
  worksheet: XLSX.WorkSheet | undefined,
  sheetName: string
): { headers: string[]; rows: Record<string, unknown>[]; headerRowIndex: number } {
  if (!worksheet) return { headers: [], rows: [], headerRowIndex: 0 };

  const matrix = XLSX.utils.sheet_to_json<unknown[]>(worksheet, {
    header: 1,
    defval: '',
    blankrows: false,
  });

  if (matrix.length === 0) return { headers: [], rows: [], headerRowIndex: 0 };

  // Scan the first 35 rows to locate the true header row (instead of blindly assuming Row 0)
  let bestRowIdx = 0;
  let bestScore = -1;
  const scanLimit = Math.min(35, matrix.length);

  for (let r = 0; r < scanLimit; r++) {
    const row = Array.isArray(matrix[r]) ? matrix[r] : [];
    const nonEmptyCells = row.filter((c) => String(c ?? '').trim() !== '');
    if (nonEmptyCells.length === 0) continue;

    let keywordMatches = 0;
    let refLikeCells = 0;
    for (const cell of nonEmptyCells) {
      const txt = String(cell ?? '').trim();
      const norm = normalizeHeader(txt);
      if (ALL_HEADER_KEYWORDS.some((kw) => norm === kw || (norm.length <= 28 && norm.includes(kw)))) {
        keywordMatches += 1;
      }
      if (/^(?:IR\d{3,4}|N\d{4})$/i.test(txt)) {
        refLikeCells += 1;
      }
    }

    // Prefer rows with multiple header keyword matches and multiple columns, penalize data rows with IR/N refs
    const score = keywordMatches * 10 + nonEmptyCells.length - refLikeCells * 8;
    if (score > bestScore) {
      bestScore = score;
      bestRowIdx = r;
    }
  }

  // If the best row is actually a data row (e.g. headerless sheet starting directly with data like IR1001 | ...)
  const bestRowCells = Array.isArray(matrix[bestRowIdx]) ? matrix[bestRowIdx] : [];
  const bestRowHasRefData = bestRowCells.some((c) => /^(?:IR\s?\d{3,4}|N\s?\d{4})/i.test(String(c ?? '').trim()));
  const startDataIdx = bestRowHasRefData && bestScore < 10 ? bestRowIdx : bestRowIdx + 1;

  // Determine widest column count across sheet
  let maxCols = bestRowCells.length;
  for (let r = startDataIdx; r < Math.min(matrix.length, startDataIdx + 100); r++) {
    const row = Array.isArray(matrix[r]) ? matrix[r] : [];
    if (row.length > maxCols) maxCols = row.length;
  }

  const rawHeaders = Array.from({ length: maxCols }, (_, colIdx) => {
    if (bestRowHasRefData && bestScore < 10) return `Columna ${colIdx + 1}`;
    const val = String(bestRowCells[colIdx] ?? '').replace(/\s+/g, ' ').trim();
    return val || `Columna ${colIdx + 1}`;
  });

  // Deduplicate header names cleanly
  const seenHeaders = new Map<string, number>();
  const headers = rawHeaders.map((h) => {
    const count = seenHeaders.get(h) || 0;
    seenHeaders.set(h, count + 1);
    return count === 0 ? h : `${h} (${count + 1})`;
  });

  const rows: Record<string, unknown>[] = [];
  for (let r = startDataIdx; r < matrix.length; r++) {
    const rowArr = Array.isArray(matrix[r]) ? matrix[r] : [];
    const hasContent = rowArr.some((c) => String(c ?? '').trim() !== '');
    if (!hasContent) continue;

    const record: Record<string, unknown> = { __hoja: sheetName };
    for (let c = 0; c < headers.length; c++) {
      record[headers[c]] = rowArr[c] ?? '';
    }
    rows.push(record);
  }

  return { headers, rows, headerRowIndex: bestRowIdx };
}

function parseAllSheetsFromWorkbook(workbook: XLSX.WorkBook): {
  headers: string[];
  rows: Record<string, unknown>[];
} {
  const headerSet = new Set<string>(['Hoja']);
  const allRows: Record<string, unknown>[] = [];

  for (const sheetName of workbook.SheetNames) {
    const { headers, rows } = extractWorksheetTable(workbook.Sheets[sheetName], sheetName);
    if (rows.length === 0) continue;
    headers.forEach((h) => headerSet.add(h));
    rows.forEach((r) => {
      allRows.push({ Hoja: sheetName, ...r });
    });
  }

  return {
    headers: Array.from(headerSet),
    rows: allRows,
  };
}

export async function parseExcelFile(file: File): Promise<ParsedExcelPreview> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array' });
  const sheetNames = workbook.SheetNames;

  if (sheetNames.length > 1) {
    const { headers, rows } = parseAllSheetsFromWorkbook(workbook);
    return {
      fileName: file.name,
      fileType: 'excel',
      sheetNames,
      activeSheet: ALL_SHEETS_KEY,
      headers,
      rows,
    };
  }

  const activeSheet = sheetNames[0] || 'Hoja1';
  const { headers, rows, headerRowIndex } = extractWorksheetTable(
    workbook.Sheets[activeSheet],
    activeSheet
  );
  return {
    fileName: file.name,
    fileType: 'excel',
    sheetNames,
    activeSheet,
    headers,
    rows,
    headerRowIndex,
  };
}

export async function parseExcelSheet(
  file: File,
  sheetName: string
): Promise<{ headers: string[]; rows: Record<string, unknown>[] }> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array' });

  if (sheetName === ALL_SHEETS_KEY) {
    return parseAllSheetsFromWorkbook(workbook);
  }

  const { headers, rows } = extractWorksheetTable(workbook.Sheets[sheetName], sheetName);
  return { headers, rows };
}

export function suggestColumnMapping(headers: string[]): ExcelColumnMapping {
  const findMatch = (aliases: string[], excludeKeys: string[] = []): string => {
    for (const alias of aliases) {
      for (const h of headers) {
        if (excludeKeys.includes(h)) continue;
        const norm = normalizeHeader(h);
        if (norm === alias) return h;
      }
    }
    for (const h of headers) {
      if (excludeKeys.includes(h)) continue;
      const norm = normalizeHeader(h);
      if (aliases.some((alias) => norm.includes(alias))) {
        return h;
      }
    }
    return '';
  };

  const reference = findMatch(HEADER_ALIASES.reference);
  const name = findMatch(HEADER_ALIASES.name, [reference]);
  const description = findMatch(HEADER_ALIASES.description, [reference, name]);
  const category = findMatch(HEADER_ALIASES.category, [reference, name]);

  return {
    reference,
    name,
    description,
    category,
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
  if (typeof val === 'number' && Number.isFinite(val)) return val >= 0 ? val : 0;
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

function scanRowForReference(row: Record<string, unknown>): string[] {
  const found: string[] = [];
  for (const [key, val] of Object.entries(row)) {
    if (key === '__hoja' || key === 'Hoja') continue;
    const text = String(val ?? '').trim();
    if (!text) continue;
    const matches = text.match(REF_CODE_REGEX);
    if (matches) {
      for (const m of matches) {
        const normalized = m.replace(/\s+/g, '').toUpperCase();
        if (!found.includes(normalized)) found.push(normalized);
      }
    }
  }
  return found;
}

function expandMultiRefCell(rawRef: string): string[] {
  if (!rawRef) return [];
  // Only split if cell explicitly lists multiple valid IR/N codes separated by comma, newline or semicolon
  if (/[,;\n]/.test(rawRef)) {
    const parts = rawRef
      .split(/[,;\n]+/)
      .map((p) => p.replace(/\s+/g, ' ').trim())
      .filter(Boolean);
    if (parts.length > 1 && parts.every((p) => /^(?:IR\d{3,4}|N\d{4}|[A-Z]{1,4}[-]?\d{2,5})/i.test(p))) {
      return parts.map((p) => p.toUpperCase());
    }
  }
  return [rawRef];
}

function inferPointsFromRow(row: Record<string, unknown>, mapping: ExcelColumnMapping): number {
  if (mapping.points) {
    const val = parseNumericCell(row[mapping.points]);
    if (val > 0) return val;
  }
  // Fallback: check any header mentioning punto/pts/tarifa/pvp
  for (const [key, val] of Object.entries(row)) {
    if (key === '__hoja' || key === 'Hoja' || key === mapping.reference || key === mapping.basePrice) continue;
    if (/pts|punto|tarifa/i.test(key)) {
      const n = parseNumericCell(val);
      if (n > 0) return n;
    }
  }
  return 0;
}

function inferFallbackDescription(row: Record<string, unknown>, mapping: ExcelColumnMapping, excludeRef: string): string {
  const parts: string[] = [];
  for (const [key, val] of Object.entries(row)) {
    if (key === '__hoja' || key === 'Hoja' || key === mapping.reference || key === mapping.points || key === mapping.basePrice) {
      continue;
    }
    const text = cleanTextCell(val, 140);
    if (!text || text === excludeRef || /^\d+(?:[.,]\d+)?$/.test(text)) continue;
    parts.push(text);
    if (parts.length >= 2) break;
  }
  return parts.join(' · ').slice(0, 180);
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
    const refRaw = mapping.reference ? cleanTextCell(row[mapping.reference], 120) : '';
    const nameRaw = mapping.name ? cleanTextCell(row[mapping.name], 180) : '';
    const descRaw = mapping.description ? cleanTextCell(row[mapping.description], 600) : '';

    const detectedRefs = refRaw
      ? expandMultiRefCell(refRaw)
      : scanRowForReference(row);

    const references =
      detectedRefs.length > 0
        ? detectedRefs
        : nameRaw || descRaw
          ? [`EX-${i + 1}`]
          : [];

    if (references.length === 0) continue;

    const points = inferPointsFromRow(row, mapping);
    const basePrice = mapping.basePrice ? parseNumericCell(row[mapping.basePrice]) : 0;
    const sheetFallback = cleanTextCell(row.__hoja ?? row.Hoja, 120);
    const category =
      (mapping.category ? cleanTextCell(row[mapping.category], 120) : '') ||
      sheetFallback ||
      'Tarifa importada';

    for (const ref of references) {
      const cleanRef = ref.slice(0, 64);
      const fallbackName = inferFallbackDescription(row, mapping, cleanRef);
      const name = (nameRaw || descRaw || fallbackName || cleanRef).slice(0, 180);

      result.push({
        catalogId,
        importId,
        reference: cleanRef,
        name,
        description: descRaw,
        category,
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
  }

  return result;
}
