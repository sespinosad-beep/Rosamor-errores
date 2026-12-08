import {
  CatalogId,
  CatalogItem,
  ErrorCategoryId,
  ExcelImportRecord,
  IncidentRecord,
  OrderLine,
  OrderReview,
  UserPreferences,
  ZoneId,
} from '../types/catalog';

const STORAGE_KEYS = {
  prefs: 'rosamor_prefs_v1',
  excelImports: 'rosamor_excel_imports_v1',
  tariffItems: 'rosamor_tariff_items_v1',
  orders: 'rosamor_orders_v1',
  orderLines: 'rosamor_order_lines_v1',
  incidents: 'rosamor_incidents_v1',
} as const;

const LOCAL_OWNER_ID = 'local';

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private browsing errors cleanly
  }
}

export function getIsoWeekKey(dateStr: string): string {
  const date = new Date(`${dateStr}T12:00:00Z`);
  if (Number.isNaN(date.getTime())) return '2026-W01';
  const dayNum = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((date.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${date.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

export function loadPreferences(): UserPreferences {
  const stored = readJson<Partial<UserPreferences>>(STORAGE_KEYS.prefs, {});
  return {
    ownerId: LOCAL_OWNER_ID,
    activeCatalog: stored.activeCatalog === 'noa' ? 'noa' : 'iris',
    defaultZone: stored.defaultZone || 'madrid_sur',
  };
}

export function savePreferences(activeCatalog: CatalogId, defaultZone: ZoneId): void {
  writeJson<UserPreferences>(STORAGE_KEYS.prefs, {
    ownerId: LOCAL_OWNER_ID,
    activeCatalog,
    defaultZone,
  });
}

export function loadExcelImports(): ExcelImportRecord[] {
  return readJson<ExcelImportRecord[]>(STORAGE_KEYS.excelImports, []).sort((a, b) =>
    (b.createdAt || '').localeCompare(a.createdAt || '')
  );
}

export function loadTariffItems(): CatalogItem[] {
  return readJson<CatalogItem[]>(STORAGE_KEYS.tariffItems, []);
}

export function importExcelBatchLocal(
  catalogId: CatalogId,
  fileName: string,
  sheetName: string,
  items: Omit<CatalogItem, 'id'>[]
): { imports: ExcelImportRecord[]; items: CatalogItem[] } {
  const importId = `imp_${catalogId}_${Date.now()}`;
  const nowIso = new Date().toISOString();

  const newImport: ExcelImportRecord = {
    id: importId,
    ownerId: LOCAL_OWNER_ID,
    catalogId,
    fileName: fileName.slice(0, 180) || 'tarifa.xlsx',
    sheetName: sheetName.slice(0, 120) || 'Hoja1',
    rowCount: items.length,
    createdAt: nowIso,
  };

  const newItems: CatalogItem[] = items.map((item, idx) => ({
    ...item,
    id: `${importId}_${idx}`,
    catalogId,
    importId,
    source: 'excel',
  }));

  const nextImports = [newImport, ...loadExcelImports()];
  const nextItems = [...loadTariffItems(), ...newItems];

  writeJson(STORAGE_KEYS.excelImports, nextImports);
  writeJson(STORAGE_KEYS.tariffItems, nextItems);

  return { imports: nextImports, items: nextItems };
}

export function deleteExcelImportLocal(importId: string): {
  imports: ExcelImportRecord[];
  items: CatalogItem[];
} {
  const nextImports = loadExcelImports().filter((imp) => imp.id !== importId);
  const nextItems = loadTariffItems().filter((item) => item.importId !== importId);

  writeJson(STORAGE_KEYS.excelImports, nextImports);
  writeJson(STORAGE_KEYS.tariffItems, nextItems);

  return { imports: nextImports, items: nextItems };
}

export function loadOrders(): OrderReview[] {
  return readJson<OrderReview[]>(STORAGE_KEYS.orders, []).sort((a, b) =>
    (b.updatedAt || b.createdAt || '').localeCompare(a.updatedAt || a.createdAt || '')
  );
}

function loadAllOrderLinesMap(): Record<string, OrderLine[]> {
  return readJson<Record<string, OrderLine[]>>(STORAGE_KEYS.orderLines, {});
}

export function loadOrderLines(orderId: string): OrderLine[] {
  const map = loadAllOrderLinesMap();
  return map[orderId] || [];
}

export function createOrderLocal(data: {
  orderCode: string;
  clientName: string;
  catalogId: CatalogId;
  zoneId: ZoneId;
  colorsSummary?: string;
  notes?: string;
}): { orderId: string; orders: OrderReview[] } {
  const orderId = `ord_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
  const nowIso = new Date().toISOString();

  const created: OrderReview = {
    id: orderId,
    ownerId: LOCAL_OWNER_ID,
    orderCode: data.orderCode.trim().slice(0, 64),
    clientName: data.clientName.trim().slice(0, 120),
    catalogId: data.catalogId,
    zoneId: data.zoneId,
    status: 'en_revision',
    hasDrawingAttached: false,
    colorsSummary: data.colorsSummary?.trim().slice(0, 240) || '',
    packageCount: 0,
    checkedIds: [],
    notes: data.notes?.trim().slice(0, 600) || '',
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  const nextOrders = [created, ...loadOrders()];
  writeJson(STORAGE_KEYS.orders, nextOrders);
  return { orderId, orders: nextOrders };
}

export function updateOrderLocal(
  orderId: string,
  updates: Partial<{
    orderCode: string;
    clientName: string;
    zoneId: ZoneId;
    status: 'en_revision' | 'revisado';
    hasDrawingAttached: boolean;
    colorsSummary: string;
    packageCount: number;
    checkedIds: string[];
    notes: string;
  }>
): OrderReview[] {
  const nowIso = new Date().toISOString();
  const nextOrders = loadOrders().map((order) => {
    if (order.id !== orderId) return order;
    return {
      ...order,
      ...updates,
      updatedAt: nowIso,
    };
  });
  writeJson(STORAGE_KEYS.orders, nextOrders);
  return loadOrders();
}

export function deleteOrderLocal(orderId: string): OrderReview[] {
  const nextOrders = loadOrders().filter((order) => order.id !== orderId);
  writeJson(STORAGE_KEYS.orders, nextOrders);

  const linesMap = loadAllOrderLinesMap();
  delete linesMap[orderId];
  writeJson(STORAGE_KEYS.orderLines, linesMap);

  return nextOrders;
}

export function addOrderLineLocal(
  orderId: string,
  line: Omit<OrderLine, 'id' | 'ownerId' | 'orderId'>
): OrderLine[] {
  const lineId = `line_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
  const createdLine: OrderLine = {
    ...line,
    id: lineId,
    ownerId: LOCAL_OWNER_ID,
    orderId,
  };
  const linesMap = loadAllOrderLinesMap();
  const nextOrderLines = [...(linesMap[orderId] || []), createdLine];
  linesMap[orderId] = nextOrderLines;
  writeJson(STORAGE_KEYS.orderLines, linesMap);
  return nextOrderLines;
}

export function deleteOrderLineLocal(orderId: string, lineId: string): OrderLine[] {
  const linesMap = loadAllOrderLinesMap();
  const nextOrderLines = (linesMap[orderId] || []).filter((line) => line.id !== lineId);
  linesMap[orderId] = nextOrderLines;
  writeJson(STORAGE_KEYS.orderLines, linesMap);
  return nextOrderLines;
}

export function loadIncidents(): IncidentRecord[] {
  return readJson<IncidentRecord[]>(STORAGE_KEYS.incidents, []).sort((a, b) =>
    b.incidentDate.localeCompare(a.incidentDate)
  );
}

export function createIncidentLocal(input: {
  catalogId: CatalogId;
  orderCode?: string;
  reference?: string;
  errorCategory: ErrorCategoryId;
  cause: string;
  solution: string;
  incidentDate: string;
}): IncidentRecord[] {
  const nowIso = new Date().toISOString();
  const created: IncidentRecord = {
    id: `inc_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    ownerId: LOCAL_OWNER_ID,
    catalogId: input.catalogId,
    orderCode: input.orderCode?.trim().slice(0, 64) || '',
    reference: input.reference?.trim().slice(0, 64) || '',
    errorCategory: input.errorCategory,
    cause: input.cause.trim().slice(0, 500),
    solution: input.solution.trim().slice(0, 500),
    incidentDate: input.incidentDate,
    weekKey: getIsoWeekKey(input.incidentDate),
    status: 'abierta',
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  const next = [created, ...loadIncidents()].sort((a, b) =>
    b.incidentDate.localeCompare(a.incidentDate)
  );
  writeJson(STORAGE_KEYS.incidents, next);
  return next;
}

export function resolveIncidentLocal(incidentId: string, solution?: string): IncidentRecord[] {
  const nowIso = new Date().toISOString();
  const next = loadIncidents().map((inc) => {
    if (inc.id !== incidentId) return inc;
    return {
      ...inc,
      status: 'resuelta' as const,
      solution: solution !== undefined && solution.trim() ? solution.trim() : inc.solution,
      updatedAt: nowIso,
    };
  });
  writeJson(STORAGE_KEYS.incidents, next);
  return next;
}

export function deleteIncidentLocal(incidentId: string): IncidentRecord[] {
  const next = loadIncidents().filter((inc) => inc.id !== incidentId);
  writeJson(STORAGE_KEYS.incidents, next);
  return next;
}
