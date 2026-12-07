import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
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

function cleanId(raw: string): string {
  const safe = raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
  return safe || `id_${Date.now()}`;
}

export async function ensureUserPreferences(uid: string): Promise<UserPreferences> {
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data();
      return {
        ownerId: uid,
        activeCatalog: (data.activeCatalog as CatalogId) || 'iris',
        defaultZone: (data.defaultZone as ZoneId) || 'madrid_sur',
      };
    }
    const initial: UserPreferences = {
      ownerId: uid,
      activeCatalog: 'iris',
      defaultZone: 'madrid_sur',
    };
    await setDoc(ref, {
      ...initial,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return initial;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveUserPreferences(
  uid: string,
  activeCatalog: CatalogId,
  defaultZone: ZoneId
): Promise<void> {
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);
  try {
    await updateDoc(ref, {
      activeCatalog,
      defaultZone,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function subscribeExcelImports(
  uid: string,
  onData: (imports: ExcelImportRecord[]) => void
): Unsubscribe {
  const path = 'excelImports';
  const q = query(
    collection(db, path),
    where('ownerId', '==', uid),
    limit(50)
  );
  return onSnapshot(
    q,
    (snap) => {
      const list: ExcelImportRecord[] = snap.docs
        .map((d) => {
          const data = d.data();
          return {
            id: d.id,
            ownerId: String(data.ownerId || uid),
            catalogId: (data.catalogId as CatalogId) || 'iris',
            fileName: String(data.fileName || ''),
            sheetName: String(data.sheetName || ''),
            rowCount: Number(data.rowCount || 0),
            createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : undefined,
          };
        })
        .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
      onData(list);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, path)
  );
}

export function subscribeTariffItems(
  uid: string,
  onData: (items: CatalogItem[]) => void
): Unsubscribe {
  const path = 'tariffItems';
  const q = query(
    collection(db, path),
    where('ownerId', '==', uid),
    limit(5000)
  );
  return onSnapshot(
    q,
    (snap) => {
      const items: CatalogItem[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          catalogId: (data.catalogId as CatalogId) || 'iris',
          importId: String(data.importId || ''),
          reference: String(data.reference || ''),
          name: String(data.name || ''),
          description: String(data.description || ''),
          category: String(data.category || ''),
          dimensions: String(data.dimensions || ''),
          points: Number(data.points || 0),
          basePrice: typeof data.basePrice === 'number' ? data.basePrice : undefined,
          finishes: String(data.finishes || ''),
          combinations: String(data.combinations || ''),
          surcharges: String(data.surcharges || ''),
          accessories: String(data.accessories || ''),
          notes: String(data.notes || ''),
          source: 'excel',
        };
      });
      onData(items);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, path)
  );
}

export async function importExcelBatch(
  uid: string,
  catalogId: CatalogId,
  fileName: string,
  sheetName: string,
  items: Omit<CatalogItem, 'id'>[]
): Promise<string> {
  const importId = cleanId(`imp_${catalogId}_${Date.now()}`);
  const importRef = doc(db, 'excelImports', importId);
  const itemsToSave = items.slice(0, 5000);
  try {
    await setDoc(importRef, {
      ownerId: uid,
      catalogId,
      fileName: fileName.slice(0, 180) || 'tarifa.xlsx',
      sheetName: sheetName.slice(0, 120) || 'Hoja1',
      rowCount: itemsToSave.length,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `excelImports/${importId}`);
  }

  // Write tariffItems in chunks of 400 (Firestore batch limit is 500)
  const chunkSize = 400;
  for (let offset = 0; offset < itemsToSave.length; offset += chunkSize) {
    const chunk = itemsToSave.slice(offset, offset + chunkSize);
    const batch = writeBatch(db);
    chunk.forEach((item, idx) => {
      const itemId = cleanId(`${importId}_${offset + idx}`);
      const itemRef = doc(db, 'tariffItems', itemId);
      const payload: Record<string, unknown> = {
        ownerId: uid,
        importId,
        catalogId,
        reference: item.reference.slice(0, 64),
        name: item.name.slice(0, 180),
        category: item.category.slice(0, 120) || 'Tarifa Excel',
        points: Number.isFinite(item.points) ? Math.max(0, item.points) : 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (item.description) payload.description = item.description.slice(0, 600);
      if (item.dimensions) payload.dimensions = item.dimensions.slice(0, 120);
      if (typeof item.basePrice === 'number' && item.basePrice > 0) {
        payload.basePrice = item.basePrice;
      }
      if (item.finishes) payload.finishes = item.finishes.slice(0, 240);
      if (item.combinations) payload.combinations = item.combinations.slice(0, 240);
      if (item.surcharges) payload.surcharges = item.surcharges.slice(0, 300);
      if (item.accessories) payload.accessories = item.accessories.slice(0, 300);
      if (item.notes) payload.notes = item.notes.slice(0, 400);
      batch.set(itemRef, payload);
    });
    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'tariffItems');
    }
  }

  return importId;
}

export async function deleteExcelImport(uid: string, importId: string): Promise<void> {
  const path = `tariffItems`;
  try {
    while (true) {
      const q = query(
        collection(db, path),
        where('ownerId', '==', uid),
        where('importId', '==', importId),
        limit(400)
      );
      const snap = await getDocs(q);
      if (snap.empty) break;
      const batch = writeBatch(db);
      snap.docs.forEach((d) => batch.delete(d.ref));
      await batch.commit();
      if (snap.size < 400) break;
    }
    await deleteDoc(doc(db, 'excelImports', importId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `excelImports/${importId}`);
  }
}

export function subscribeOrders(
  uid: string,
  onData: (orders: OrderReview[]) => void
): Unsubscribe {
  const path = 'orders';
  const q = query(
    collection(db, path),
    where('ownerId', '==', uid),
    limit(100)
  );
  return onSnapshot(
    q,
    (snap) => {
      const list: OrderReview[] = snap.docs
        .map((d) => {
          const data = d.data();
          return {
            id: d.id,
            ownerId: String(data.ownerId || uid),
            orderCode: String(data.orderCode || ''),
            clientName: String(data.clientName || ''),
            catalogId: (data.catalogId as CatalogId) || 'iris',
            zoneId: (data.zoneId as ZoneId) || 'madrid_sur',
            status: (data.status === 'revisado' ? 'revisado' : 'en_revision') as 'en_revision' | 'revisado',
            hasDrawingAttached: Boolean(data.hasDrawingAttached),
            colorsSummary: String(data.colorsSummary || ''),
            packageCount: Number(data.packageCount || 0),
            checkedIds: Array.isArray(data.checkedIds) ? data.checkedIds.map(String) : [],
            notes: String(data.notes || ''),
            createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : undefined,
            updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate().toISOString() : undefined,
          };
        })
        .sort((a, b) => (b.updatedAt || b.createdAt || '').localeCompare(a.updatedAt || a.createdAt || ''));
      onData(list);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, path)
  );
}

export function subscribeOrderLines(
  uid: string,
  orderId: string,
  onData: (lines: OrderLine[]) => void
): Unsubscribe {
  const path = `orders/${orderId}/lines`;
  const q = query(
    collection(db, 'orders', orderId, 'lines'),
    where('ownerId', '==', uid),
    limit(100)
  );
  return onSnapshot(
    q,
    (snap) => {
      const list: OrderLine[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          ownerId: String(data.ownerId || uid),
          orderId: String(data.orderId || orderId),
          reference: String(data.reference || ''),
          name: String(data.name || ''),
          quantity: Number(data.quantity || 1),
          unitPoints: Number(data.unitPoints || 0),
          extraPoints: Number(data.extraPoints || 0),
          ledSelected: data.ledSelected ? String(data.ledSelected) : undefined,
          hangingHardware: Boolean(data.hangingHardware),
          isSpecialCut: Boolean(data.isSpecialCut),
          cutBodyDetail: data.cutBodyDetail ? String(data.cutBodyDetail) : undefined,
          hasDrawerDivider: Boolean(data.hasDrawerDivider),
          shelfDepthCm: typeof data.shelfDepthCm === 'number' ? data.shelfDepthCm : undefined,
          isSlidingWardrobe: Boolean(data.isSlidingWardrobe),
          hasDrawerFloor: Boolean(data.hasDrawerFloor),
          doorWoodToGlassSwap: Boolean(data.doorWoodToGlassSwap),
          isSpecialRevestimiento: Boolean(data.isSpecialRevestimiento),
          specialDepthCm: typeof data.specialDepthCm === 'number' ? data.specialDepthCm : undefined,
          notes: data.notes ? String(data.notes) : undefined,
        };
      });
      onData(list);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, path)
  );
}

export async function createOrder(
  uid: string,
  data: {
    orderCode: string;
    clientName: string;
    catalogId: CatalogId;
    zoneId: ZoneId;
    colorsSummary?: string;
    notes?: string;
  }
): Promise<string> {
  const orderId = cleanId(`ord_${Date.now()}`);
  const ref = doc(db, 'orders', orderId);
  try {
    const payload: Record<string, unknown> = {
      ownerId: uid,
      orderCode: data.orderCode.trim().slice(0, 64),
      clientName: data.clientName.trim().slice(0, 120),
      catalogId: data.catalogId,
      zoneId: data.zoneId,
      status: 'en_revision',
      hasDrawingAttached: false,
      packageCount: 0,
      checkedIds: [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (data.colorsSummary?.trim()) {
      payload.colorsSummary = data.colorsSummary.trim().slice(0, 240);
    }
    if (data.notes?.trim()) {
      payload.notes = data.notes.trim().slice(0, 600);
    }
    await setDoc(ref, payload);
    return orderId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `orders/${orderId}`);
  }
}

export async function updateOrder(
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
): Promise<void> {
  const ref = doc(db, 'orders', orderId);
  try {
    const payload: Record<string, unknown> = {
      updatedAt: serverTimestamp(),
    };
    if (updates.orderCode !== undefined) payload.orderCode = updates.orderCode.slice(0, 64);
    if (updates.clientName !== undefined) payload.clientName = updates.clientName.slice(0, 120);
    if (updates.zoneId !== undefined) payload.zoneId = updates.zoneId;
    if (updates.status !== undefined) payload.status = updates.status;
    if (updates.hasDrawingAttached !== undefined) payload.hasDrawingAttached = updates.hasDrawingAttached;
    if (updates.colorsSummary !== undefined) payload.colorsSummary = updates.colorsSummary.slice(0, 240);
    if (updates.packageCount !== undefined) payload.packageCount = Math.max(0, Math.min(999, updates.packageCount));
    if (updates.checkedIds !== undefined) payload.checkedIds = updates.checkedIds.slice(0, 40);
    if (updates.notes !== undefined) payload.notes = updates.notes.slice(0, 600);
    await updateDoc(ref, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
  }
}

export async function addOrderLine(
  uid: string,
  orderId: string,
  line: Omit<OrderLine, 'id' | 'ownerId' | 'orderId'>
): Promise<void> {
  const lineId = cleanId(`line_${Date.now()}_${Math.floor(Math.random() * 1000)}`);
  const ref = doc(db, 'orders', orderId, 'lines', lineId);
  try {
    const payload: Record<string, unknown> = {
      ownerId: uid,
      orderId,
      reference: line.reference.slice(0, 64),
      name: line.name.slice(0, 180),
      quantity: Math.max(1, Math.min(500, line.quantity)),
      unitPoints: Math.max(0, line.unitPoints),
      extraPoints: Math.max(0, line.extraPoints),
      hangingHardware: Boolean(line.hangingHardware),
      isSpecialCut: Boolean(line.isSpecialCut),
      hasDrawerDivider: Boolean(line.hasDrawerDivider),
      isSlidingWardrobe: Boolean(line.isSlidingWardrobe),
      hasDrawerFloor: Boolean(line.hasDrawerFloor),
      createdAt: serverTimestamp(),
    };
    if (line.ledSelected) payload.ledSelected = line.ledSelected.slice(0, 64);
    if (line.cutBodyDetail) payload.cutBodyDetail = line.cutBodyDetail.slice(0, 160);
    if (typeof line.shelfDepthCm === 'number') payload.shelfDepthCm = line.shelfDepthCm;
    if (line.doorWoodToGlassSwap) payload.doorWoodToGlassSwap = true;
    if (line.isSpecialRevestimiento) payload.isSpecialRevestimiento = true;
    if (typeof line.specialDepthCm === 'number' && line.specialDepthCm !== 46) {
      payload.specialDepthCm = Math.max(15, Math.min(120, line.specialDepthCm));
    }
    if (line.notes) payload.notes = line.notes.slice(0, 300);
    await setDoc(ref, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `orders/${orderId}/lines/${lineId}`);
  }
}

export async function deleteOrderLine(orderId: string, lineId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'orders', orderId, 'lines', lineId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `orders/${orderId}/lines/${lineId}`);
  }
}

export async function deleteOrder(uid: string, orderId: string): Promise<void> {
  try {
    const linesSnap = await getDocs(
      query(collection(db, 'orders', orderId, 'lines'), where('ownerId', '==', uid), limit(100))
    );
    if (!linesSnap.empty) {
      const batch = writeBatch(db);
      linesSnap.docs.forEach((d) => batch.delete(d.ref));
      await batch.commit();
    }
    await deleteDoc(doc(db, 'orders', orderId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `orders/${orderId}`);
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

export function subscribeIncidents(
  uid: string,
  onData: (incidents: IncidentRecord[]) => void
): Unsubscribe {
  const path = 'incidents';
  const q = query(
    collection(db, path),
    where('ownerId', '==', uid),
    limit(200)
  );
  return onSnapshot(
    q,
    (snap) => {
      const list: IncidentRecord[] = snap.docs
        .map((d) => {
          const data = d.data();
          return {
            id: d.id,
            ownerId: String(data.ownerId || uid),
            catalogId: (data.catalogId as CatalogId) || 'iris',
            orderCode: String(data.orderCode || ''),
            reference: String(data.reference || ''),
            errorCategory: data.errorCategory as ErrorCategoryId,
            cause: String(data.cause || ''),
            solution: String(data.solution || ''),
            incidentDate: String(data.incidentDate || ''),
            weekKey: String(data.weekKey || ''),
            status: (data.status === 'resuelta' ? 'resuelta' : 'abierta') as 'abierta' | 'resuelta',
            createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : undefined,
            updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate().toISOString() : undefined,
          };
        })
        .sort((a, b) => b.incidentDate.localeCompare(a.incidentDate));
      onData(list);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, path)
  );
}

export async function createIncident(
  uid: string,
  input: {
    catalogId: CatalogId;
    orderCode?: string;
    reference?: string;
    errorCategory: ErrorCategoryId;
    cause: string;
    solution: string;
    incidentDate: string;
  }
): Promise<string> {
  const id = cleanId(`inc_${Date.now()}`);
  const ref = doc(db, 'incidents', id);
  try {
    const payload: Record<string, unknown> = {
      ownerId: uid,
      catalogId: input.catalogId,
      errorCategory: input.errorCategory,
      cause: input.cause.trim().slice(0, 500),
      solution: input.solution.trim().slice(0, 500),
      incidentDate: input.incidentDate,
      weekKey: getIsoWeekKey(input.incidentDate),
      status: 'abierta',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (input.orderCode?.trim()) payload.orderCode = input.orderCode.trim().slice(0, 64);
    if (input.reference?.trim()) payload.reference = input.reference.trim().slice(0, 64);
    await setDoc(ref, payload);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `incidents/${id}`);
  }
}

export async function resolveIncident(incidentId: string, solution?: string): Promise<void> {
  const ref = doc(db, 'incidents', incidentId);
  try {
    const payload: Record<string, unknown> = {
      status: 'resuelta',
      updatedAt: serverTimestamp(),
    };
    if (solution !== undefined && solution.trim()) {
      payload.solution = solution.trim().slice(0, 500);
    }
    await updateDoc(ref, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `incidents/${incidentId}`);
  }
}

export async function deleteIncident(incidentId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'incidents', incidentId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `incidents/${incidentId}`);
  }
}
