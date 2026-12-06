import { useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { CalculatorsView } from './components/CalculatorsView';
import { CommonErrorsView } from './components/CommonErrorsView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ExcelImportModal } from './components/ExcelImportModal';
import { IncidentsView } from './components/IncidentsView';
import { OrderReviewView } from './components/OrderReviewView';
import { TariffsView } from './components/TariffsView';
import { AppView, TopBar } from './components/TopBar';
import { WorkspaceBar } from './components/WorkspaceBar';
import {
  auth,
  checkGoogleRedirectResult,
  formatGoogleAuthError,
  signInWithGoogle,
  signOutUser,
} from './firebase';
import {
  addOrderLine,
  createIncident,
  createOrder,
  deleteExcelImport,
  deleteIncident,
  deleteOrder,
  deleteOrderLine,
  ensureUserPreferences,
  importExcelBatch,
  resolveIncident,
  saveUserPreferences,
  subscribeExcelImports,
  subscribeIncidents,
  subscribeOrderLines,
  subscribeOrders,
  subscribeTariffItems,
  updateOrder,
} from './services/cloudStore';
import {
  CatalogId,
  CatalogItem,
  ErrorCategoryId,
  ExcelImportRecord,
  IncidentRecord,
  OrderLine,
  OrderReview,
  ZoneId,
} from './types/catalog';

function WorkspaceApp() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [activeView, setActiveView] = useState<AppView>('tariffs');
  const [activeCatalog, setActiveCatalog] = useState<CatalogId>('iris');
  const [activeZone, setActiveZone] = useState<ZoneId>('madrid_sur');

  const [excelImports, setExcelImports] = useState<ExcelImportRecord[]>([]);
  const [excelItems, setExcelItems] = useState<CatalogItem[]>([]);
  const [orders, setOrders] = useState<OrderReview[]>([]);
  const [activeOrderId, setActiveOrderId] = useState<string | null>(null);
  const [activeOrderLines, setActiveOrderLines] = useState<OrderLine[]>([]);
  const [incidents, setIncidents] = useState<IncidentRecord[]>([]);
  const [isLoadingCloud, setIsLoadingCloud] = useState(false);

  const [isExcelModalOpen, setIsExcelModalOpen] = useState(false);
  const [preselectedErrorCategory, setPreselectedErrorCategory] =
    useState<ErrorCategoryId | null>(null);
  const [authMessage, setAuthMessage] = useState<string>('');

  useEffect(() => {
    void checkGoogleRedirectResult().catch((err) => {
      setAuthMessage(formatGoogleAuthError(err));
    });
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const uid = user?.uid || null;

  useEffect(() => {
    if (!authReady || !uid) {
      setExcelImports([]);
      setExcelItems([]);
      setOrders([]);
      setActiveOrderLines([]);
      setIncidents([]);
      setIsLoadingCloud(false);
      return;
    }

    setIsLoadingCloud(true);
    void ensureUserPreferences(uid).then((prefs) => {
      setActiveCatalog(prefs.activeCatalog);
      setActiveZone(prefs.defaultZone);
    });

    const unsubImports = subscribeExcelImports(uid, (data) => setExcelImports(data));
    const unsubItems = subscribeTariffItems(uid, (data) => {
      setExcelItems(data);
      setIsLoadingCloud(false);
    });
    const unsubOrders = subscribeOrders(uid, (data) => {
      setOrders(data);
    });
    const unsubIncidents = subscribeIncidents(uid, (data) => setIncidents(data));

    return () => {
      unsubImports();
      unsubItems();
      unsubOrders();
      unsubIncidents();
    };
  }, [authReady, uid]);

  const currentCatalogOrders = orders.filter((o) => o.catalogId === activeCatalog);
  const resolvedActiveOrder =
    currentCatalogOrders.find((o) => o.id === activeOrderId) || currentCatalogOrders[0] || null;
  const resolvedOrderId = resolvedActiveOrder?.id || null;

  useEffect(() => {
    if (!authReady || !uid || !resolvedOrderId) {
      setActiveOrderLines([]);
      return;
    }
    const unsubLines = subscribeOrderLines(uid, resolvedOrderId, (lines) =>
      setActiveOrderLines(lines)
    );
    return unsubLines;
  }, [authReady, uid, resolvedOrderId]);

  const handleSignIn = async () => {
    setAuthMessage('');
    try {
      await signInWithGoogle();
    } catch (err) {
      setAuthMessage(formatGoogleAuthError(err));
    }
  };

  const handleSignOut = async () => {
    await signOutUser();
  };

  const handleCatalogChange = (nextCatalog: CatalogId) => {
    setActiveCatalog(nextCatalog);
    if (uid) {
      void saveUserPreferences(uid, nextCatalog, activeZone);
    }
  };

  const handleZoneChange = (nextZone: ZoneId) => {
    setActiveZone(nextZone);
    if (uid) {
      void saveUserPreferences(uid, activeCatalog, nextZone);
    }
  };

  const handlePrimaryTopAction = () => {
    if (!uid) {
      void handleSignIn();
      return;
    }
    setActiveView('orders');
  };

  const handleConfirmExcelImport = async (
    catalogId: CatalogId,
    fileName: string,
    sheetName: string,
    items: Omit<CatalogItem, 'id'>[]
  ) => {
    if (!uid) return;
    await importExcelBatch(uid, catalogId, fileName, sheetName, items);
    setActiveCatalog(catalogId);
  };

  const handleAddLineToActiveOrder = async (
    line: Omit<OrderLine, 'id' | 'ownerId' | 'orderId'>
  ) => {
    if (!uid) {
      await handleSignIn();
      return;
    }
    let targetOrderId = resolvedOrderId;
    if (!targetOrderId || resolvedActiveOrder?.status === 'revisado') {
      targetOrderId = await createOrder(uid, {
        orderCode: `PED-${new Date().toISOString().slice(2, 10).replace(/-/g, '')}`,
        clientName: 'Cliente en preparación',
        catalogId: activeCatalog,
        zoneId: activeZone,
      });
      setActiveOrderId(targetOrderId);
    }
    await addOrderLine(uid, targetOrderId, line);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
      <TopBar
        activeView={activeView}
        onNavigate={setActiveView}
        isAuthenticated={Boolean(uid)}
        onPrimaryAction={handlePrimaryTopAction}
      />

      <WorkspaceBar
        activeCatalog={activeCatalog}
        onCatalogChange={handleCatalogChange}
        activeZone={activeZone}
        onZoneChange={handleZoneChange}
        userEmail={user?.email || null}
        authReady={authReady}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
        activeOrderCode={resolvedActiveOrder?.orderCode || null}
      />

      {authMessage && (
        <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 pt-4">
          <div className="p-3 bg-red-50 border border-red-200 rounded text-xs text-red-900 flex items-start justify-between gap-3">
            <span>{authMessage}</span>
            <button
              type="button"
              onClick={() => setAuthMessage('')}
              className="font-semibold text-red-700 hover:text-red-900 shrink-0 cursor-pointer"
            >
              Cerrar
            </button>
          </div>
        </div>
      )}

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6">
        {activeView === 'tariffs' && (
          <TariffsView
            activeCatalog={activeCatalog}
            activeZone={activeZone}
            excelItems={excelItems}
            excelImports={excelImports}
            isLoadingCloud={isLoadingCloud}
            onOpenExcelModal={() => setIsExcelModalOpen(true)}
            onDeleteImport={async (importId) => {
              if (uid) await deleteExcelImport(uid, importId);
            }}
            onAddLineToActiveOrder={handleAddLineToActiveOrder}
            activeOrderCode={resolvedActiveOrder?.orderCode || null}
          />
        )}

        {activeView === 'calculators' && (
          <CalculatorsView activeCatalog={activeCatalog} activeZone={activeZone} />
        )}

        {activeView === 'errors' && (
          <CommonErrorsView
            onNavigate={setActiveView}
            onLogIncidentForCategory={(cat) => {
              setPreselectedErrorCategory(cat);
              setActiveView('incidents');
            }}
          />
        )}

        {activeView === 'orders' && (
          <OrderReviewView
            activeCatalog={activeCatalog}
            activeZone={activeZone}
            orders={orders}
            activeOrderId={resolvedOrderId}
            activeOrderLines={activeOrderLines}
            isAuthenticated={Boolean(uid)}
            onRequestSignIn={handleSignIn}
            onSelectOrder={setActiveOrderId}
            onCreateOrder={async (data) => {
              if (!uid) return;
              const createdId = await createOrder(uid, {
                ...data,
                catalogId: activeCatalog,
                zoneId: activeZone,
              });
              setActiveOrderId(createdId);
            }}
            onUpdateOrder={updateOrder}
            onDeleteOrder={async (orderId) => {
              if (uid) await deleteOrder(uid, orderId);
            }}
            onDeleteOrderLine={deleteOrderLine}
          />
        )}

        {activeView === 'incidents' && (
          <IncidentsView
            activeCatalog={activeCatalog}
            incidents={incidents}
            isAuthenticated={Boolean(uid)}
            preselectedCategory={preselectedErrorCategory}
            onRequestSignIn={handleSignIn}
            onCreateIncident={async (input) => {
              if (uid) await createIncident(uid, input);
            }}
            onResolveIncident={async (id) => {
              await resolveIncident(id);
            }}
            onDeleteIncident={deleteIncident}
          />
        )}
      </main>

      <ExcelImportModal
        isOpen={isExcelModalOpen}
        onClose={() => setIsExcelModalOpen(false)}
        activeCatalog={activeCatalog}
        isAuthenticated={Boolean(uid)}
        onRequestSignIn={handleSignIn}
        onConfirmImport={handleConfirmExcelImport}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <WorkspaceApp />
    </ErrorBoundary>
  );
}
