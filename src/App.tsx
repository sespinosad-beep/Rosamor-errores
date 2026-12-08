import { useEffect, useState } from 'react';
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
  addOrderLineLocal,
  createIncidentLocal,
  createOrderLocal,
  deleteExcelImportLocal,
  deleteIncidentLocal,
  deleteOrderLineLocal,
  deleteOrderLocal,
  importExcelBatchLocal,
  loadExcelImports,
  loadIncidents,
  loadOrderLines,
  loadOrders,
  loadPreferences,
  loadTariffItems,
  resolveIncidentLocal,
  savePreferences,
  updateOrderLocal,
} from './services/localStore';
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
  const initialPrefs = loadPreferences();
  const [activeView, setActiveView] = useState<AppView>('tariffs');
  const [activeCatalog, setActiveCatalog] = useState<CatalogId>(initialPrefs.activeCatalog);
  const [activeZone, setActiveZone] = useState<ZoneId>(initialPrefs.defaultZone);

  const [excelImports, setExcelImports] = useState<ExcelImportRecord[]>(() => loadExcelImports());
  const [excelItems, setExcelItems] = useState<CatalogItem[]>(() => loadTariffItems());
  const [orders, setOrders] = useState<OrderReview[]>(() => loadOrders());
  const [activeOrderId, setActiveOrderId] = useState<string | null>(null);
  const [activeOrderLines, setActiveOrderLines] = useState<OrderLine[]>([]);
  const [incidents, setIncidents] = useState<IncidentRecord[]>(() => loadIncidents());

  const [isExcelModalOpen, setIsExcelModalOpen] = useState(false);
  const [preselectedErrorCategory, setPreselectedErrorCategory] =
    useState<ErrorCategoryId | null>(null);

  const currentCatalogOrders = orders.filter((o) => o.catalogId === activeCatalog);
  const resolvedActiveOrder =
    currentCatalogOrders.find((o) => o.id === activeOrderId) || currentCatalogOrders[0] || null;
  const resolvedOrderId = resolvedActiveOrder?.id || null;

  useEffect(() => {
    if (!resolvedOrderId) {
      setActiveOrderLines([]);
      return;
    }
    setActiveOrderLines(loadOrderLines(resolvedOrderId));
  }, [resolvedOrderId]);

  const handleCatalogChange = (nextCatalog: CatalogId) => {
    setActiveCatalog(nextCatalog);
    savePreferences(nextCatalog, activeZone);
  };

  const handleZoneChange = (nextZone: ZoneId) => {
    setActiveZone(nextZone);
    savePreferences(activeCatalog, nextZone);
  };

  const handlePrimaryTopAction = () => {
    setActiveView('orders');
  };

  const handleConfirmExcelImport = async (
    catalogId: CatalogId,
    fileName: string,
    sheetName: string,
    items: Omit<CatalogItem, 'id'>[]
  ) => {
    const result = importExcelBatchLocal(catalogId, fileName, sheetName, items);
    setExcelImports(result.imports);
    setExcelItems(result.items);
    setActiveCatalog(catalogId);
    savePreferences(catalogId, activeZone);
  };

  const handleAddLineToActiveOrder = async (
    line: Omit<OrderLine, 'id' | 'ownerId' | 'orderId'>
  ) => {
    let targetOrderId = resolvedOrderId;
    if (!targetOrderId || resolvedActiveOrder?.status === 'revisado') {
      const created = createOrderLocal({
        orderCode: `PED-${new Date().toISOString().slice(2, 10).replace(/-/g, '')}`,
        clientName: 'Cliente en preparación',
        catalogId: activeCatalog,
        zoneId: activeZone,
      });
      targetOrderId = created.orderId;
      setOrders(created.orders);
      setActiveOrderId(targetOrderId);
    }
    const updatedLines = addOrderLineLocal(targetOrderId, line);
    if (targetOrderId === resolvedOrderId || !resolvedOrderId) {
      setActiveOrderLines(updatedLines);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
      <TopBar
        activeView={activeView}
        onNavigate={setActiveView}
        onPrimaryAction={handlePrimaryTopAction}
      />

      <WorkspaceBar
        activeCatalog={activeCatalog}
        onCatalogChange={handleCatalogChange}
        activeZone={activeZone}
        onZoneChange={handleZoneChange}
        activeOrderCode={resolvedActiveOrder?.orderCode || null}
      />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6">
        {activeView === 'tariffs' && (
          <TariffsView
            activeCatalog={activeCatalog}
            activeZone={activeZone}
            excelItems={excelItems}
            excelImports={excelImports}
            isLoadingCloud={false}
            onOpenExcelModal={() => setIsExcelModalOpen(true)}
            onDeleteImport={async (importId) => {
              const result = deleteExcelImportLocal(importId);
              setExcelImports(result.imports);
              setExcelItems(result.items);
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
            onSelectOrder={setActiveOrderId}
            onCreateOrder={async (data) => {
              const created = createOrderLocal({
                ...data,
                catalogId: activeCatalog,
                zoneId: activeZone,
              });
              setOrders(created.orders);
              setActiveOrderId(created.orderId);
            }}
            onUpdateOrder={async (orderId, updates) => {
              setOrders(updateOrderLocal(orderId, updates));
            }}
            onDeleteOrder={async (orderId) => {
              setOrders(deleteOrderLocal(orderId));
            }}
            onDeleteOrderLine={async (orderId, lineId) => {
              setActiveOrderLines(deleteOrderLineLocal(orderId, lineId));
            }}
          />
        )}

        {activeView === 'incidents' && (
          <IncidentsView
            activeCatalog={activeCatalog}
            incidents={incidents}
            preselectedCategory={preselectedErrorCategory}
            onCreateIncident={async (input) => {
              setIncidents(createIncidentLocal(input));
            }}
            onResolveIncident={async (id) => {
              setIncidents(resolveIncidentLocal(id));
            }}
            onDeleteIncident={async (id) => {
              setIncidents(deleteIncidentLocal(id));
            }}
          />
        )}
      </main>

      <ExcelImportModal
        isOpen={isExcelModalOpen}
        onClose={() => setIsExcelModalOpen(false)}
        activeCatalog={activeCatalog}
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
