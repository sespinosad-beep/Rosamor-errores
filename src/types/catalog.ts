export type CatalogId = 'iris' | 'noa';

export type ZoneId = 'madrid_sur' | 'madrid_norte' | 'baleares' | 'canarias';

export interface ZoneConfig {
  id: ZoneId;
  label: string;
  factor: number;
}

export type ErrorCategoryId =
  | 'cantidades_incorrectas'
  | 'olvido_led_panel'
  | 'diferencia_presupuesto_fabricacion'
  | 'medidas_estantes_costados_divisores'
  | 'cajoneras_especiales_huecos'
  | 'accesorios_herrajes_olvidados'
  | 'duplicidad_etiquetas_blancas'
  | 'bultos_carga_pedidos';

export interface CommonErrorGuide {
  id: ErrorCategoryId;
  number: string;
  title: string;
  summary: string;
  whatToCheck: string[];
  howToAvoid: string[];
  whatToDoIfHappens: string[];
  relatedToolLabel: string;
  relatedView: 'tariffs' | 'calculators' | 'orders';
}

export type AlertSeverity = 'critical' | 'warning' | 'info';

export interface SmartAlert {
  id: string;
  severity: AlertSeverity;
  title: string;
  message: string;
  actionHint: string;
  errorCategory: ErrorCategoryId;
}

export interface ItemTechFlags {
  isCabezal?: boolean;
  isPanel?: boolean;
  isAlistonadoPanel?: boolean;
  hasLedOption?: boolean;
  ledOptionsSummary?: string;
  hasHangingHardwareOption?: boolean;
  hangingHardwareForbidden?: boolean;
  hangingHardwareCost?: string;
  isWardrobe?: boolean;
  isSlidingWardrobe?: boolean;
  slidingType?: 'colgada' | 'embutida';
  isFoldingDoorWardrobe?: boolean;
  isSpecialCutCandidate?: boolean;
  supportsDrawerDivider?: boolean;
  requiresAsymmetricDrawers?: boolean;
  requiresDrawerFloor?: boolean;
  defaultShelfDepthCm?: 46.5 | 54;
  isDoorModule?: boolean;
  isCrystalDoorDefault?: boolean;
  supportsRevestimiento?: boolean;
  isRevestimientoItem?: boolean;
}

export interface CatalogItem {
  id: string;
  catalogId: CatalogId;
  reference: string;
  name: string;
  description: string;
  category: string;
  dimensions: string;
  points: number;
  basePrice?: number;
  finishes: string;
  combinations: string;
  surcharges: string;
  accessories: string;
  notes: string;
  source: 'base_pdf' | 'excel';
  importId?: string;
  flags?: ItemTechFlags;
}

export interface ItemConfigState {
  wantsLed: boolean;
  ledOptionLabel: string;
  wantsHangingHardware: boolean;
  isSpecialOrCut: boolean;
  cutBodySide: 'izquierdo' | 'central' | 'derecho' | 'especial' | '';
  hasDrawerDivider: boolean;
  drawerCount: 2 | 3 | 4 | 5;
  isSlidingWithDrawer: boolean;
  includesDrawerFloor: boolean;
  wantsWoodToGlassDoor: boolean;
  isSpecialRevestimiento: boolean;
  specialDepthCm: number;
  panelRearFrame: boolean;
  panelBaseboardCut: boolean;
  panelGrainDirection: 'vertical' | 'horizontal' | '';
  quantity: number;
}

export interface ExcelImportRecord {
  id: string;
  ownerId: string;
  catalogId: CatalogId;
  fileName: string;
  sheetName: string;
  rowCount: number;
  createdAt?: string;
}

export interface OrderLine {
  id: string;
  ownerId: string;
  orderId: string;
  reference: string;
  name: string;
  quantity: number;
  unitPoints: number;
  extraPoints: number;
  ledSelected?: string;
  hangingHardware: boolean;
  isSpecialCut: boolean;
  cutBodyDetail?: string;
  hasDrawerDivider: boolean;
  shelfDepthCm?: number;
  isSlidingWardrobe: boolean;
  hasDrawerFloor: boolean;
  doorWoodToGlassSwap?: boolean;
  isSpecialRevestimiento?: boolean;
  specialDepthCm?: number;
  notes?: string;
}

export interface OrderReview {
  id: string;
  ownerId: string;
  orderCode: string;
  clientName: string;
  catalogId: CatalogId;
  zoneId: ZoneId;
  status: 'en_revision' | 'revisado';
  hasDrawingAttached: boolean;
  colorsSummary: string;
  packageCount: number;
  checkedIds: string[];
  notes: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface IncidentRecord {
  id: string;
  ownerId: string;
  catalogId: CatalogId;
  orderCode: string;
  reference: string;
  errorCategory: ErrorCategoryId;
  cause: string;
  solution: string;
  incidentDate: string;
  weekKey: string;
  status: 'abierta' | 'resuelta';
  createdAt?: string;
  updatedAt?: string;
}

export interface UserPreferences {
  ownerId: string;
  activeCatalog: CatalogId;
  defaultZone: ZoneId;
}
