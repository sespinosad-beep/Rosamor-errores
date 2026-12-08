import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  FileSpreadsheet,
  Info,
  Plus,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import { SEED_CATALOG_ITEMS } from '../data/catalogSeedData';
import { getModulePdfDrawing } from '../data/pdfDrawingBoxes';
import { formatEuros, formatNumberEs, pointsToEuros, ZONES } from '../data/zonesAndErrors';
import {
  CatalogId,
  CatalogItem,
  ExcelImportRecord,
  ItemConfigState,
  OrderLine,
  ZoneId,
} from '../types/catalog';
import {
  evaluateItemAlerts,
  getDefaultItemConfig,
  getItemRevestimientoRecommendation,
  inferItemTraits,
} from '../utils/alertsEngine';
import { ModuleTechDrawing } from './ModuleTechDrawing';

interface TariffsViewProps {
  activeCatalog: CatalogId;
  activeZone: ZoneId;
  excelItems: CatalogItem[];
  excelImports: ExcelImportRecord[];
  isLoadingCloud: boolean;
  onOpenExcelModal: () => void;
  onDeleteImport: (importId: string) => Promise<void>;
  onAddLineToActiveOrder: (line: Omit<OrderLine, 'id' | 'ownerId' | 'orderId'>) => Promise<void>;
  activeOrderCode: string | null;
}

export const TariffsView: React.FC<TariffsViewProps> = ({
  activeCatalog,
  activeZone,
  excelItems,
  excelImports,
  isLoadingCloud,
  onOpenExcelModal,
  onDeleteImport,
  onAddLineToActiveOrder,
  activeOrderCode,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [sourceFilter, setSourceFilter] = useState<'all' | 'base_pdf' | 'excel'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [selectedId, setSelectedId] = useState<string>('');
  const [itemConfig, setItemConfig] = useState<ItemConfigState | null>(null);
  const [addedToast, setAddedToast] = useState<string>('');
  const [visibleLimit, setVisibleLimit] = useState<number>(150);

  useEffect(() => {
    setVisibleLimit(150);
  }, [activeCatalog, searchQuery, sourceFilter, categoryFilter]);

  const catalogItems = useMemo(() => {
    const base = SEED_CATALOG_ITEMS.filter((i) => i.catalogId === activeCatalog);
    const imported = excelItems.filter((i) => i.catalogId === activeCatalog);
    return [...imported, ...base];
  }, [activeCatalog, excelItems]);

  const catalogImports = useMemo(
    () => excelImports.filter((imp) => imp.catalogId === activeCatalog),
    [activeCatalog, excelImports]
  );

  const categories = useMemo(() => {
    const set = new Set<string>();
    catalogItems.forEach((item) => {
      if (item.category) set.add(item.category);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'es'));
  }, [catalogItems]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return catalogItems.filter((item) => {
      if (sourceFilter !== 'all' && item.source !== sourceFilter) return false;
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      if (!q) return true;
      const blob = `${item.reference} ${item.name} ${item.description} ${item.category} ${item.finishes} ${item.accessories}`.toLowerCase();
      return blob.includes(q);
    });
  }, [catalogItems, searchQuery, sourceFilter, categoryFilter]);

  const selectedItem = useMemo(() => {
    const found = filteredItems.find((i) => i.id === selectedId) || catalogItems.find((i) => i.id === selectedId);
    return found || filteredItems[0] || null;
  }, [filteredItems, catalogItems, selectedId]);

  const activeConfig: ItemConfigState | null = useMemo(() => {
    if (!selectedItem) return null;
    if (itemConfig && selectedItem.id === selectedId) return itemConfig;
    return getDefaultItemConfig(selectedItem);
  }, [selectedItem, itemConfig, selectedId]);

  const handleSelectItem = (item: CatalogItem) => {
    setSelectedId(item.id);
    setItemConfig(getDefaultItemConfig(item));
    setAddedToast('');
  };

  const traits = useMemo(() => (selectedItem ? inferItemTraits(selectedItem) : null), [selectedItem]);

  const alerts = useMemo(() => {
    if (!selectedItem || !activeConfig) return [];
    return evaluateItemAlerts(selectedItem, activeConfig);
  }, [selectedItem, activeConfig]);

  const extraPointsEstimate = useMemo(() => {
    if (!selectedItem || !activeConfig || !traits) return 0;
    let extra = 0;
    if (activeConfig.wantsLed) {
      if (traits.isPanel) extra += 63;
      else if (traits.isCabezal) extra += 66;
      else extra += 46;
    }
    if (activeConfig.wantsHangingHardware && traits.hasHangingHardwareOption) {
      extra += 27;
    }
    if (activeConfig.wantsWoodToGlassDoor && selectedItem.catalogId === 'iris' && !traits.isCrystalDoorDefault) {
      extra += 75;
    }
    if (
      (activeConfig.isSpecialOrCut || activeConfig.isSpecialRevestimiento || activeConfig.specialDepthCm !== 46) &&
      selectedItem.catalogId === 'iris'
    ) {
      extra += Math.round(selectedItem.points * 0.3);
    }
    if (activeConfig.includesDrawerFloor) {
      extra += 29;
    }
    return extra;
  }, [selectedItem, activeConfig, traits]);

  const inlineRevestimientoRec = useMemo(() => {
    if (!selectedItem || !activeConfig || selectedItem.catalogId !== 'iris' || !traits?.supportsRevestimiento) {
      return null;
    }
    return getItemRevestimientoRecommendation(selectedItem, activeConfig.specialDepthCm, 'individual');
  }, [selectedItem, activeConfig, traits]);

  const handleAddLine = async () => {
    if (!selectedItem || !activeConfig || !traits) return;
    const shelfDepthCm =
      selectedItem.catalogId === 'noa' && traits.supportsDrawerDivider
        ? activeConfig.hasDrawerDivider
          ? 46.5
          : 54
        : undefined;

    const isSpecialRevestimiento =
      selectedItem.catalogId === 'iris' &&
      (activeConfig.isSpecialRevestimiento || activeConfig.specialDepthCm !== 46);

    const doorWoodToGlassSwap =
      selectedItem.catalogId === 'iris' &&
      (activeConfig.wantsWoodToGlassDoor || traits.isCrystalDoorDefault);

    const panelSpecs = traits.isPanel
      ? `Veta: ${activeConfig.panelGrainDirection ? activeConfig.panelGrainDirection.toUpperCase() : 'POR INDICAR'}${
          traits.isAlistonadoPanel || activeConfig.panelRearFrame || activeConfig.panelBaseboardCut
            ? ` · Marco trasero: ${activeConfig.panelRearFrame ? 'Sí' : 'No'} · Rebaje rodapié: ${activeConfig.panelBaseboardCut ? 'Sí' : 'No'}`
            : ''
        }`
      : '';
    const combinedNotes = [panelSpecs, selectedItem.notes].filter(Boolean).join(' | ').slice(0, 300);

    await onAddLineToActiveOrder({
      reference: selectedItem.reference,
      name: selectedItem.name,
      quantity: activeConfig.quantity,
      unitPoints: selectedItem.points,
      extraPoints: extraPointsEstimate,
      ledSelected: activeConfig.wantsLed ? activeConfig.ledOptionLabel : 'Sin LED confirmado',
      hangingHardware: activeConfig.wantsHangingHardware,
      isSpecialCut: traits.isSpecialCutCandidate && activeConfig.isSpecialOrCut,
      cutBodyDetail:
        traits.isSpecialCutCandidate && activeConfig.isSpecialOrCut
          ? `Cuerpo a cortar: ${activeConfig.cutBodySide || 'Por especificar'}`
          : undefined,
      hasDrawerDivider: activeConfig.hasDrawerDivider,
      shelfDepthCm,
      isSlidingWardrobe: traits.isSlidingWardrobe,
      hasDrawerFloor: activeConfig.includesDrawerFloor,
      doorWoodToGlassSwap,
      isSpecialRevestimiento,
      specialDepthCm: isSpecialRevestimiento ? activeConfig.specialDepthCm : undefined,
      notes: combinedNotes || undefined,
    });
    setAddedToast(
      activeOrderCode
        ? `Línea añadida al pedido ${activeOrderCode}.`
        : 'Pedido creado y línea añadida en Revisión.'
    );
  };

  return (
    <div className="space-y-6">
      {/* Header & Search Controls */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              Tarifas y Buscador · {activeCatalog === 'iris' ? 'Iris 2.0 Salones' : 'Noa Rosamor Dormitorios'}
            </h1>
            <p className="text-xs text-slate-600 mt-1">
              {filteredItems.length} artículos disponibles · Catálogo independiente · Alertas técnicas activas por referencia
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenExcelModal}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-md hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Upload className="w-4 h-4" />
            Importar tarifa Excel / PDF
          </button>
        </div>

        {/* Search & Filters */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-6 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar por referencia (IR1158, N5940, PAC), nombre o descripción..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0369A1]"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0369A1]"
            >
              <option value="all">Todas las familias</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3 flex items-center bg-slate-100 p-1 rounded-md border border-slate-200">
            {[
              { id: 'all', label: 'Todos' },
              { id: 'excel', label: 'Excel' },
              { id: 'base_pdf', label: 'Base PDF' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSourceFilter(tab.id as 'all' | 'base_pdf' | 'excel')}
                className={`flex-1 py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer whitespace-nowrap ${
                  sourceFilter === tab.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Cloud Excel imports list for this catalog */}
        {catalogImports.length > 0 && (
          <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center gap-4 text-xs text-slate-700">
            <span className="font-semibold text-slate-900 inline-flex items-center gap-1.5">
              <FileSpreadsheet className="w-3.5 h-3.5 text-[#0369A1]" />
              Hojas Excel cargadas:
            </span>
            {catalogImports.map((imp) => (
              <span key={imp.id} className="inline-flex items-center gap-2 bg-slate-50 border border-slate-200 rounded px-2.5 py-1">
                <span className="font-medium text-slate-800">{imp.fileName}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums text-slate-600">{imp.rowCount} filas</span>
                <button
                  type="button"
                  onClick={() => onDeleteImport(imp.id)}
                  className="text-slate-400 hover:text-red-600 cursor-pointer"
                  title="Eliminar importación Excel"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Main Split Workspace: Tariff Grid + Inspector & Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: High-density Tariff Table */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-lg overflow-hidden">
          {isLoadingCloud ? (
            <div className="p-6 space-y-3">
              {[1, 2, 3, 4, 5].map((n) => (
                <div key={n} className="h-10 bg-slate-100 rounded animate-pulse" />
              ))}
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="p-8 text-center space-y-3">
              <p className="text-sm font-semibold text-slate-900">
                No hay artículos que coincidan con tu búsqueda
              </p>
              <p className="text-xs text-slate-600">
                Prueba otra referencia o importa tus archivos Excel o PDF de {activeCatalog === 'iris' ? 'Iris 2.0' : 'Noa Rosamor'}.
              </p>
              <button
                type="button"
                onClick={onOpenExcelModal}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#0369A1] rounded-md hover:bg-[#075985] cursor-pointer"
              >
                Importar tarifa Excel / PDF
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto max-h-[680px] overflow-y-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 sticky top-0 z-10">
                  <tr>
                    <th className="px-3.5 py-2.5 font-semibold">Ref.</th>
                    <th className="px-3.5 py-2.5 font-semibold">Artículo y medidas</th>
                    <th className="px-3.5 py-2.5 font-semibold text-right">Puntos</th>
                    <th className="px-3.5 py-2.5 font-semibold text-right">Precio zona</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filteredItems.slice(0, visibleLimit).map((item) => {
                    const isSelected = selectedItem?.id === item.id;
                    const price =
                      item.basePrice && item.points === 0
                        ? item.basePrice
                        : pointsToEuros(item.points, activeZone);
                    const pdfInfo = getModulePdfDrawing(item.catalogId, item.reference);
                    return (
                      <tr
                        key={item.id}
                        onClick={() => handleSelectItem(item)}
                        className={`cursor-pointer transition-colors ${
                          isSelected ? 'bg-[#0369A1]/8' : 'hover:bg-slate-50'
                        }`}
                      >
                        <td className="px-3.5 py-2.5 font-mono font-semibold text-slate-900 whitespace-nowrap align-top">
                          {item.reference}
                        </td>
                        <td className="px-3.5 py-2.5 align-top">
                          <div className="font-semibold text-slate-900">{item.name}</div>
                          <div className="text-[11px] text-slate-500 mt-0.5">
                            {item.category}
                            {item.dimensions ? ` · ${item.dimensions}` : ''}
                            {pdfInfo ? ` · Técnico pág. ${pdfInfo.page}` : ''}
                            {item.source === 'excel' ? ' · Importada' : ''}
                          </div>
                        </td>
                        <td className="px-3.5 py-2.5 font-mono tabular-nums text-right text-slate-700 whitespace-nowrap align-top">
                          {formatNumberEs(item.points)} pts
                        </td>
                        <td className="px-3.5 py-2.5 font-mono tabular-nums font-semibold text-right text-slate-900 whitespace-nowrap align-top">
                          {formatEuros(price)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {filteredItems.length > visibleLimit && (
                <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-mono tabular-nums text-slate-600">
                    Mostrando {Math.min(visibleLimit, filteredItems.length)} de {filteredItems.length} referencias
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setVisibleLimit((prev) => prev + 250)}
                      className="px-3 py-1.5 font-semibold text-[#0369A1] bg-white border border-slate-300 rounded hover:bg-slate-50 cursor-pointer"
                    >
                      Cargar 250 más
                    </button>
                    <button
                      type="button"
                      onClick={() => setVisibleLimit(filteredItems.length)}
                      className="px-3 py-1.5 font-semibold text-slate-700 bg-white border border-slate-300 rounded hover:bg-slate-50 cursor-pointer"
                    >
                      Ver todas ({filteredItems.length})
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: Technical Inspector + Smart Alerts */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-lg divide-y divide-slate-200">
          {selectedItem && activeConfig && traits ? (
            <>
              {/* Header */}
              <div className="p-5 space-y-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="font-mono text-sm font-bold text-[#0369A1]">
                    {selectedItem.reference}
                  </span>
                  <span className="text-xs text-slate-500">
                    {selectedItem.category} · {selectedItem.source === 'excel' ? 'Tarifa Excel' : 'Base técnica PDF'}
                  </span>
                </div>
                <h2 className="text-lg font-bold text-slate-900">{selectedItem.name}</h2>
                {selectedItem.description && (
                  <p className="text-sm text-slate-600 leading-relaxed">{selectedItem.description}</p>
                )}
                <ModuleTechDrawing
                  catalogId={selectedItem.catalogId}
                  reference={selectedItem.reference}
                  itemName={selectedItem.name}
                />
              </div>

              {/* Interactive Configuration Checks for Smart Alerts */}
              <div className="p-5 bg-slate-50/70 space-y-3">
                <h3 className="text-xs font-bold text-slate-900">
                  Verificación técnica del artículo
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  {traits.hasLedOption && (
                    <label className="flex items-center gap-2 p-2.5 bg-white border border-slate-200 rounded cursor-pointer">
                      <input
                        type="checkbox"
                        checked={activeConfig.wantsLed}
                        onChange={(e) =>
                          setItemConfig({ ...activeConfig, wantsLed: e.target.checked })
                        }
                        className="rounded border-slate-300 text-[#0369A1]"
                      />
                      <span className="font-medium text-slate-800">
                        {traits.isPanel ? 'Panel lleva iluminación LED' : 'Incluye iluminación LED'}
                      </span>
                    </label>
                  )}

                  {traits.isPanel && (
                    <>
                      <label className="flex items-center gap-2 p-2.5 bg-white border border-slate-200 rounded cursor-pointer">
                        <input
                          type="checkbox"
                          checked={activeConfig.panelRearFrame}
                          onChange={(e) =>
                            setItemConfig({ ...activeConfig, panelRearFrame: e.target.checked })
                          }
                          className="rounded border-slate-300 text-[#0369A1]"
                        />
                        <span className="font-medium text-slate-800">
                          Lleva marco trasero
                        </span>
                      </label>

                      <label className="flex items-center gap-2 p-2.5 bg-white border border-slate-200 rounded cursor-pointer">
                        <input
                          type="checkbox"
                          checked={activeConfig.panelBaseboardCut}
                          onChange={(e) =>
                            setItemConfig({ ...activeConfig, panelBaseboardCut: e.target.checked })
                          }
                          className="rounded border-slate-300 text-[#0369A1]"
                        />
                        <span className="font-medium text-slate-800">
                          Lleva rebaje de rodapié
                        </span>
                      </label>
                    </>
                  )}

                  {traits.hasHangingHardwareOption && (
                    <label className="flex items-center gap-2 p-2.5 bg-white border border-slate-200 rounded cursor-pointer">
                      <input
                        type="checkbox"
                        checked={activeConfig.wantsHangingHardware}
                        onChange={(e) =>
                          setItemConfig({ ...activeConfig, wantsHangingHardware: e.target.checked })
                        }
                        className="rounded border-slate-300 text-[#0369A1]"
                      />
                      <span className="font-medium text-slate-800">
                        Añadir herraje de colgar (+27/+39 pts)
                      </span>
                    </label>
                  )}

                  {traits.isSpecialCutCandidate && (
                    <label className="flex items-center gap-2 p-2.5 bg-white border border-slate-200 rounded cursor-pointer">
                      <input
                        type="checkbox"
                        checked={activeConfig.isSpecialOrCut}
                        onChange={(e) =>
                          setItemConfig({ ...activeConfig, isSpecialOrCut: e.target.checked })
                        }
                        className="rounded border-slate-300 text-[#0369A1]"
                      />
                      <span className="font-medium text-slate-800">
                        {traits.isFoldingDoorWardrobe
                          ? 'Puertas plegables / corte especial'
                          : 'Medida especial / cuerpo a cortar'}
                      </span>
                    </label>
                  )}

                  {selectedItem.catalogId === 'iris' && traits.isDoorModule && (
                    <label className="flex items-center gap-2 p-2.5 bg-white border border-slate-200 rounded cursor-pointer">
                      <input
                        type="checkbox"
                        checked={activeConfig.wantsWoodToGlassDoor || traits.isCrystalDoorDefault}
                        disabled={traits.isCrystalDoorDefault}
                        onChange={(e) =>
                          setItemConfig({ ...activeConfig, wantsWoodToGlassDoor: e.target.checked })
                        }
                        className="rounded border-slate-300 text-[#0369A1]"
                      />
                      <span className="font-medium text-slate-800">
                        {traits.isCrystalDoorDefault
                          ? 'Puerta de cristal de serie (bulto cristal)'
                          : 'Cambio puerta madera a cristal (+75 pts)'}
                      </span>
                    </label>
                  )}

                  {selectedItem.catalogId === 'iris' && traits.supportsRevestimiento && (
                    <label className="flex items-center gap-2 p-2.5 bg-white border border-slate-200 rounded cursor-pointer">
                      <input
                        type="checkbox"
                        checked={activeConfig.isSpecialRevestimiento || activeConfig.specialDepthCm !== 46}
                        onChange={(e) =>
                          setItemConfig({
                            ...activeConfig,
                            isSpecialRevestimiento: e.target.checked,
                            specialDepthCm: e.target.checked && activeConfig.specialDepthCm === 46 ? 34 : e.target.checked ? activeConfig.specialDepthCm : 46,
                          })
                        }
                        className="rounded border-slate-300 text-[#0369A1]"
                      />
                      <span className="font-medium text-slate-800">
                        Revestimiento / fondo especial (ej. 34 cm)
                      </span>
                    </label>
                  )}

                  {selectedItem.catalogId === 'noa' && traits.supportsDrawerDivider && (
                    <label className="flex items-center gap-2 p-2.5 bg-white border border-slate-200 rounded cursor-pointer">
                      <input
                        type="checkbox"
                        checked={activeConfig.hasDrawerDivider}
                        onChange={(e) =>
                          setItemConfig({ ...activeConfig, hasDrawerDivider: e.target.checked })
                        }
                        className="rounded border-slate-300 text-[#0369A1]"
                      />
                      <span className="font-medium text-slate-800">
                        Lleva divisor con cajonera (estante 46,5 cm)
                      </span>
                    </label>
                  )}

                  {selectedItem.catalogId === 'noa' &&
                    (traits.isSlidingWardrobe || traits.isFoldingDoorWardrobe) && (
                      <label className="flex items-center gap-2 p-2.5 bg-white border border-slate-200 rounded cursor-pointer">
                        <input
                          type="checkbox"
                          checked={activeConfig.includesDrawerFloor}
                          onChange={(e) =>
                            setItemConfig({ ...activeConfig, includesDrawerFloor: e.target.checked })
                          }
                          className="rounded border-slate-300 text-[#0369A1]"
                        />
                        <span className="font-medium text-slate-800">
                          Suelo de cajonera incluido (N6838–N6846)
                        </span>
                      </label>
                    )}

                  <div className="flex items-center gap-2 p-2 bg-white border border-slate-200 rounded">
                    <span className="font-medium text-slate-700">Unidades:</span>
                    <input
                      type="number"
                      min={1}
                      max={100}
                      value={activeConfig.quantity}
                      onChange={(e) =>
                        setItemConfig({
                          ...activeConfig,
                          quantity: Math.max(1, Number(e.target.value) || 1),
                        })
                      }
                      className="w-16 px-2 py-1 border border-slate-300 rounded font-mono text-xs text-slate-900"
                    />
                  </div>
                </div>

                {selectedItem.catalogId === 'iris' &&
                  traits.supportsRevestimiento &&
                  (activeConfig.isSpecialRevestimiento || activeConfig.specialDepthCm !== 46) && (
                    <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                      <span className="font-semibold text-slate-800">Fondo especial (cm):</span>
                      <input
                        type="number"
                        min={20}
                        max={65}
                        value={activeConfig.specialDepthCm}
                        onChange={(e) =>
                          setItemConfig({
                            ...activeConfig,
                            isSpecialRevestimiento: true,
                            specialDepthCm: Math.max(20, Math.min(65, Number(e.target.value) || 34)),
                          })
                        }
                        className="w-20 px-2.5 py-1 bg-white border border-slate-300 rounded font-mono text-slate-900"
                      />
                      {[34, 36, 40, 46].map((depth) => (
                        <button
                          key={depth}
                          type="button"
                          onClick={() =>
                            setItemConfig({
                              ...activeConfig,
                              isSpecialRevestimiento: depth !== 46,
                              specialDepthCm: depth,
                            })
                          }
                          className={`px-2 py-1 rounded border font-mono cursor-pointer ${
                            activeConfig.specialDepthCm === depth
                              ? 'bg-[#0369A1] text-white border-[#0369A1]'
                              : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                          }`}
                        >
                          {depth} cm
                        </button>
                      ))}
                    </div>
                  )}

                {inlineRevestimientoRec?.spec && (
                  <div className="p-3 bg-white border border-slate-200 rounded text-xs flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-bold text-slate-900">
                        Revestimiento recomendado ({inlineRevestimientoRec.spec.reference}):
                      </span>{' '}
                      <span className="font-mono text-slate-700">
                        {inlineRevestimientoRec.spec.finalWidthCm} × {inlineRevestimientoRec.spec.finalHeightCm} × {activeConfig.specialDepthCm} cm
                      </span>
                    </div>
                    <span className="font-mono font-semibold text-[#0369A1]">
                      {inlineRevestimientoRec.spec.points} pts · LED +{inlineRevestimientoRec.spec.ledPoints} pts
                    </span>
                  </div>
                )}

                {traits.isPanel && (
                  <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                    <span className="font-bold text-red-700">
                      Dirección de la veta (obligatorio en paneles):
                    </span>
                    {(['vertical', 'horizontal'] as const).map((dir) => (
                      <button
                        key={dir}
                        type="button"
                        onClick={() =>
                          setItemConfig({ ...activeConfig, panelGrainDirection: dir })
                        }
                        className={`px-2.5 py-1 rounded border text-xs font-semibold capitalize cursor-pointer ${
                          activeConfig.panelGrainDirection === dir
                            ? 'bg-red-700 text-white border-red-700'
                            : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        Veta {dir}
                      </button>
                    ))}
                  </div>
                )}

                {traits.isSpecialCutCandidate && activeConfig.isSpecialOrCut && (
                  <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                    <span className="font-semibold text-red-700">Cuerpo a cortar (armario):</span>
                    {(['izquierdo', 'central', 'derecho', 'especial'] as const).map((side) => (
                      <button
                        key={side}
                        type="button"
                        onClick={() => setItemConfig({ ...activeConfig, cutBodySide: side })}
                        className={`px-2.5 py-1 rounded border text-xs font-medium capitalize cursor-pointer ${
                          activeConfig.cutBodySide === side
                            ? 'bg-red-700 text-white border-red-700'
                            : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        {side}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Smart Alerts List */}
              <div className="p-5 space-y-3">
                <h3 className="text-xs font-bold text-slate-900">
                  Avisos técnicos y prevención de errores
                </h3>
                <div className="space-y-2.5">
                  {alerts.map((alert) => {
                    const styles =
                      alert.severity === 'critical'
                        ? 'bg-red-50 border-red-200 text-red-950'
                        : alert.severity === 'warning'
                          ? 'bg-amber-50 border-amber-200 text-amber-950'
                          : 'bg-slate-50 border-slate-200 text-slate-800';
                    const Icon =
                      alert.severity === 'critical'
                        ? AlertTriangle
                        : alert.severity === 'warning'
                          ? AlertTriangle
                          : Info;
                    const iconColor =
                      alert.severity === 'critical'
                        ? 'text-red-700'
                        : alert.severity === 'warning'
                          ? 'text-amber-700'
                          : 'text-[#0369A1]';
                    const severityLabel =
                      alert.severity === 'critical'
                        ? 'Aviso crítico'
                        : alert.severity === 'warning'
                          ? 'Comprobación obligatoria'
                          : 'Nota técnica';

                    return (
                      <div key={alert.id} className={`p-3.5 border rounded-md ${styles}`}>
                        <div className="flex items-start gap-2.5">
                          <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${iconColor}`} />
                          <div className="space-y-1 text-xs">
                            <div className="font-bold">
                              {severityLabel} · {alert.title}
                            </div>
                            <p className="leading-relaxed opacity-90">{alert.message}</p>
                            <p className="font-medium opacity-85">{alert.actionHint}</p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Technical Details & Zone Prices */}
              <div className="p-5 space-y-4">
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <dt className="text-slate-500">Medidas</dt>
                    <dd className="font-mono text-slate-900 font-medium mt-0.5">
                      {selectedItem.dimensions || 'Consultar croquis'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Acabados</dt>
                    <dd className="text-slate-900 font-medium mt-0.5">
                      {selectedItem.finishes || 'Según catálogo'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Combinaciones</dt>
                    <dd className="text-slate-900 mt-0.5">
                      {selectedItem.combinations || 'Estándar'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Incrementos / Suplementos</dt>
                    <dd className="text-slate-900 mt-0.5">
                      {selectedItem.surcharges || 'Sin suplementos adicionales'}
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-slate-500">Componentes y accesorios</dt>
                    <dd className="text-slate-900 mt-0.5">
                      {selectedItem.accessories || 'De serie según ficha'}
                    </dd>
                  </div>
                </dl>

                {/* Zone Conversion Breakdown */}
                <div className="border border-slate-200 rounded overflow-hidden">
                  <table className="w-full text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                      <tr>
                        <th className="px-3 py-2 text-left font-semibold">Zona de tarifa</th>
                        <th className="px-3 py-2 text-right font-semibold">Factor</th>
                        <th className="px-3 py-2 text-right font-semibold">
                          Total ({formatNumberEs((selectedItem.points + extraPointsEstimate) * activeConfig.quantity)} pts)
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {ZONES.map((z) => {
                        const totalPts = (selectedItem.points + extraPointsEstimate) * activeConfig.quantity;
                        const euros = pointsToEuros(totalPts, z.id);
                        const isCurrent = z.id === activeZone;
                        return (
                          <tr key={z.id} className={isCurrent ? 'bg-[#0369A1]/8 font-semibold' : ''}>
                            <td className="px-3 py-2 text-slate-800">{z.label}</td>
                            <td className="px-3 py-2 text-right font-mono tabular-nums text-slate-600">
                              {z.factor.toFixed(2).replace('.', ',')}
                            </td>
                            <td className="px-3 py-2 text-right font-mono tabular-nums text-slate-900">
                              {formatEuros(euros)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  {addedToast ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D]">
                      <CheckCircle2 className="w-4 h-4" />
                      {addedToast}
                    </span>
                  ) : (
                    <span className="text-xs text-slate-500">
                      Se transferirán los avisos de LED, corte, estantes y suelo al pedido.
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={handleAddLine}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0369A1] rounded-md hover:bg-[#075985] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Plus className="w-4 h-4" />
                    Añadir al pedido en revisión
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="p-8 text-center text-sm text-slate-500">
              Selecciona un artículo de la tabla para ver sus medidas, precios por zona y alertas de fabricación.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
