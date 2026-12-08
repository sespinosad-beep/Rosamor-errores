import { useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { AuthGate } from './components/AuthGate';
import { AuthModal } from './components/AuthModal';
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
  formatAuthError,
  refreshCurrentUser,
  resendVerificationEmail,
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
  const [isEmailVerified, setIsEmailVerified] = useState(false);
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
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [preselectedErrorCategory, setPreselectedErrorCategory] =
    useState<ErrorCategoryId | null>(null);
  const [authMessage, setAuthMessage] = useState<string>('');
  const [verificationFeedback, setVerificationFeedback] = useState<string>('');
  const [isCheckingVerification, setIsCheckingVerification] = useState(false);

  useEffect(() => {
    void checkGoogleRedirectResult().catch((err) => {
      setAuthMessage(formatAuthError(err, 'google'));
    });
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setIsEmailVerified(Boolean(firebaseUser?.emailVerified));
      setAuthReady(true);
      if (firebaseUser?.emailVerified) {
        setAuthMessage('');
        setVerificationFeedback('');
      }
    });
    return unsub;
  }, []);

  const uid = user?.uid || null;
  const canSyncCloud = Boolean(uid && isEmailVerified);

  useEffect(() => {
    if (!authReady || !uid || !isEmailVerified) {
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
  }, [authReady, uid, isEmailVerified]);

  const currentCatalogOrders = orders.filter((o) => o.catalogId === activeCatalog);
  const resolvedActiveOrder =
    currentCatalogOrders.find((o) => o.id === activeOrderId) || currentCatalogOrders[0] || null;
  const resolvedOrderId = resolvedActiveOrder?.id || null;

  useEffect(() => {
    if (!authReady || !uid || !isEmailVerified || !resolvedOrderId) {
      setActiveOrderLines([]);
      return;
    }
    const unsubLines = subscribeOrderLines(uid, resolvedOrderId, (lines) =>
      setActiveOrderLines(lines)
    );
    return unsubLines;
  }, [authReady, uid, isEmailVerified, resolvedOrderId]);

  const handleOpenSignInModal = () => {
    setAuthMessage('');
    setIsAuthModalOpen(true);
  };

  const handleSignOut = async () => {
    setVerificationFeedback('');
    setAuthMessage('');
    await signOutUser();
  };

  const handleSendVerification = async () => {
    if (!user) return;
    setVerificationFeedback('');
    setIsCheckingVerification(true);
    try {
      await resendVerificationEmail(user);
      setVerificationFeedback(
        `Correo de verificación enviado a ${user.email}. Ábrelo y pulsa "Ya lo verifiqué".`
      );
    } catch (err) {
      setAuthMessage(formatAuthError(err, 'email'));
    } finally {
      setIsCheckingVerification(false);
    }
  };

  const handleRefreshVerification = async () => {
    setVerificationFeedback('');
    setIsCheckingVerification(true);
    try {
      const refreshed = await refreshCurrentUser();
      const verified = Boolean(refreshed?.emailVerified);
      setIsEmailVerified(verified);
      if (verified) {
        setAuthMessage('');
        setVerificationFeedback('');
      } else {
        setVerificationFeedback(
          'El correo aún aparece pendiente de verificación. Revisa tu bandeja de entrada o spam.'
        );
      }
    } catch (err) {
      setAuthMessage(formatAuthError(err, 'email'));
    } finally {
      setIsCheckingVerification(false);
    }
  };

  const handleCatalogChange = (nextCatalog: CatalogId) => {
    setActiveCatalog(nextCatalog);
    if (uid && isEmailVerified) {
      void saveUserPreferences(uid, nextCatalog, activeZone);
    }
  };

  const handleZoneChange = (nextZone: ZoneId) => {
    setActiveZone(nextZone);
    if (uid && isEmailVerified) {
      void saveUserPreferences(uid, activeCatalog, nextZone);
    }
  };

  const handlePrimaryTopAction = () => {
    if (!canSyncCloud) {
      handleOpenSignInModal();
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
    if (!uid || !isEmailVerified) return;
    await importExcelBatch(uid, catalogId, fileName, sheetName, items);
    setActiveCatalog(catalogId);
  };

  const handleAddLineToActiveOrder = async (
    line: Omit<OrderLine, 'id' | 'ownerId' | 'orderId'>
  ) => {
    if (!uid || !isEmailVerified) {
      handleOpenSignInModal();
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

  const providerLabel = user?.providerData?.some((p) => p.providerId === 'google.com')
    ? 'Google'
    : user
    ? 'Usuario y contraseña'
    : null;

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center px-4">
        <div className="text-center space-y-3">
          <img
            src="https://mueblesrosamor.com/wp-content/uploads/2022/06/Rosamor-Mobiliario.svg"
            alt="Rosamor Mobiliario"
            className="h-9 w-auto max-w-[200px] mx-auto object-contain block"
          />
          <p className="text-xs font-medium text-slate-600">Comprobando sesión...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthGate initialError={authMessage} />;
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
      <TopBar
        activeView={activeView}
        onNavigate={setActiveView}
        isAuthenticated={canSyncCloud}
        hasPendingVerification={Boolean(uid && !isEmailVerified)}
        onPrimaryAction={handlePrimaryTopAction}
      />

      <WorkspaceBar
        activeCatalog={activeCatalog}
        onCatalogChange={handleCatalogChange}
        activeZone={activeZone}
        onZoneChange={handleZoneChange}
        userEmail={user?.email || null}
        userDisplayName={user?.displayName || null}
        providerLabel={providerLabel}
        isEmailVerified={isEmailVerified}
        authReady={authReady}
        onSignIn={handleOpenSignInModal}
        onSignOut={handleSignOut}
        activeOrderCode={resolvedActiveOrder?.orderCode || null}
      />

      {uid && !isEmailVerified && (
        <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 pt-4">
          <div className="p-3.5 bg-amber-50 border border-amber-300 rounded-lg text-xs text-amber-950 flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5">
              <p className="font-semibold">
                Sesión iniciada como <span className="font-mono">{user?.email}</span> (verificación pendiente)
              </p>
              <p className="text-amber-900">
                {verificationFeedback ||
                  'Verifica tu correo electrónico para activar la sincronización en la nube de pedidos, tarifas e incidencias.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={isCheckingVerification}
                onClick={handleSendVerification}
                className="px-3 py-1.5 font-semibold bg-white border border-amber-400 text-amber-950 rounded hover:bg-amber-100 disabled:opacity-60 cursor-pointer"
              >
                Enviar enlace de verificación
              </button>
              <button
                type="button"
                disabled={isCheckingVerification}
                onClick={handleRefreshVerification}
                className="px-3 py-1.5 font-semibold bg-[#0369A1] text-white rounded hover:bg-[#075985] disabled:opacity-60 cursor-pointer"
              >
                {isCheckingVerification ? 'Comprobando...' : 'Ya lo verifiqué'}
              </button>
            </div>
          </div>
        </div>
      )}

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
              if (uid && isEmailVerified) await deleteExcelImport(uid, importId);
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
            isAuthenticated={canSyncCloud}
            onRequestSignIn={handleOpenSignInModal}
            onSelectOrder={setActiveOrderId}
            onCreateOrder={async (data) => {
              if (!uid || !isEmailVerified) return;
              const createdId = await createOrder(uid, {
                ...data,
                catalogId: activeCatalog,
                zoneId: activeZone,
              });
              setActiveOrderId(createdId);
            }}
            onUpdateOrder={updateOrder}
            onDeleteOrder={async (orderId) => {
              if (uid && isEmailVerified) await deleteOrder(uid, orderId);
            }}
            onDeleteOrderLine={deleteOrderLine}
          />
        )}

        {activeView === 'incidents' && (
          <IncidentsView
            activeCatalog={activeCatalog}
            incidents={incidents}
            isAuthenticated={canSyncCloud}
            preselectedCategory={preselectedErrorCategory}
            onRequestSignIn={handleOpenSignInModal}
            onCreateIncident={async (input) => {
              if (uid && isEmailVerified) await createIncident(uid, input);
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
        isAuthenticated={canSyncCloud}
        onRequestSignIn={handleOpenSignInModal}
        onConfirmImport={handleConfirmExcelImport}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        currentUser={user}
        onUserVerified={(verifiedUser) => {
          setUser(verifiedUser);
          setIsEmailVerified(Boolean(verifiedUser.emailVerified));
        }}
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
