import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Lock,
  Plus,
  Trash2,
} from 'lucide-react';
import { formatEuros, formatNumberEs, pointsToEuros } from '../data/zonesAndErrors';
import { CatalogId, OrderLine, OrderReview, ZoneId } from '../types/catalog';
import { ModuleTechDrawing } from './ModuleTechDrawing';

interface OrderReviewViewProps {
  activeCatalog: CatalogId;
  activeZone: ZoneId;
  orders: OrderReview[];
  activeOrderId: string | null;
  activeOrderLines: OrderLine[];
  isAuthenticated: boolean;
  onRequestSignIn: () => void;
  onSelectOrder: (orderId: string) => void;
  onCreateOrder: (data: {
    orderCode: string;
    clientName: string;
    colorsSummary?: string;
    notes?: string;
  }) => Promise<void>;
  onUpdateOrder: (
    orderId: string,
    updates: Partial<{
      hasDrawingAttached: boolean;
      colorsSummary: string;
      packageCount: number;
      checkedIds: string[];
      notes: string;
      status: 'en_revision' | 'revisado';
    }>
  ) => Promise<void>;
  onDeleteOrder: (orderId: string) => Promise<void>;
  onDeleteOrderLine: (orderId: string, lineId: string) => Promise<void>;
}

interface ChecklistRequirement {
  id: string;
  label: string;
  detail: string;
  blocking: boolean;
}

export const OrderReviewView: React.FC<OrderReviewViewProps> = ({
  activeCatalog,
  activeZone,
  orders,
  activeOrderId,
  activeOrderLines,
  isAuthenticated,
  onRequestSignIn,
  onSelectOrder,
  onCreateOrder,
  onUpdateOrder,
  onDeleteOrder,
  onDeleteOrderLine,
}) => {
  const [newOrderCode, setNewOrderCode] = useState('');
  const [newClientName, setNewClientName] = useState('');
  const [newColors, setNewColors] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  const catalogOrders = useMemo(
    () => orders.filter((o) => o.catalogId === activeCatalog),
    [orders, activeCatalog]
  );

  const activeOrder = useMemo(
    () => catalogOrders.find((o) => o.id === activeOrderId) || catalogOrders[0] || null,
    [catalogOrders, activeOrderId]
  );

  const dynamicChecklist = useMemo<ChecklistRequirement[]>(() => {
    const items: ChecklistRequirement[] = [
      {
        id: 'chk_quantities',
        label: 'Cantidades verificadas módulo a módulo frente al croquis',
        detail: 'Comprobar parejas de mesitas, extras de estantes/barras y unidades exactas.',
        blocking: true,
      },
      {
        id: 'chk_budget_vs_fab',
        label: 'Coincidencia total entre lo presupuestado y lo que pasa a fábrica',
        detail:
          activeCatalog === 'iris'
            ? 'Iris 2.0: colores (1) Casco interno, (2) Frentes, (3) Revestimiento externo, rayados S–Z y tirador/push.'
            : 'Noa: colores base, combinación mármol/tapizado, mano apertura puertas y tiradores A–G.',
        blocking: true,
      },
      {
        id: 'chk_led_confirm',
        label: 'Confirmación expresa de iluminación LED (con LED o sin LED)',
        detail: 'Revisado en paneles PAC/PAL/PL/PR, cabezales Noa, vitrinas y suplementos TV.',
        blocking: true,
      },
      {
        id: 'chk_hardware_support',
        label: 'Accesorios y herrajes incluidos (herraje de colgar, patas, separadores, USB)',
        detail:
          activeCatalog === 'iris'
            ? 'Confirmar +27/+39 pts en bajos revestimiento corrido o sistema de apoyo al suelo.'
            : 'Confirmar herraje colgar mesitas 40/41, separador N6863 en plegables con abatible y llaves de luz.',
        blocking: true,
      },
      {
        id: 'chk_white_labels',
        label: 'Etiquetas blancas revisadas sin duplicidades entre bultos/pedidos',
        detail: 'Numeración correlativa única y retirada de etiquetas sobrantes.',
        blocking: true,
      },
      {
        id: 'chk_packages_load',
        label: 'Comprobación física de bultos totales y carga completa',
        detail: 'Módulos, paneles, sobres de herrajes, cristales y piezas largas contabilizados.',
        blocking: true,
      },
    ];

    const hasCutLine = activeOrderLines.some((l) => l.isSpecialCut);
    const hasDrawerDividerLine = activeOrderLines.some((l) => l.hasDrawerDivider);
    const hasSlidingLine = activeOrderLines.some((l) => l.isSlidingWardrobe);
    const hasCrystalDoorLine = activeOrderLines.some((l) => l.doorWoodToGlassSwap);
    const hasSpecialRevLine = activeOrderLines.some((l) => l.isSpecialRevestimiento);
    const hasPanelLine = activeOrderLines.some((l) =>
      /\b(pac|pal|pl|pr)\b|panel/i.test(`${l.reference} ${l.name}`)
    );
    const hasAlistonadoLine = activeOrderLines.some((l) =>
      /\b(pac|pal)\b|alistonado/i.test(`${l.reference} ${l.name}`)
    );

    items.push({
      id: 'chk_panel_grain',
      label: 'AVISO CRÍTICO: Dirección de la veta indicada en TODOS los paneles',
      detail:
        'Comprobar obligatoriamente que todo panel (PAC, PAL, PL, PR) lleva indicada la dirección de la veta (vertical u horizontal) en el croquis.',
      blocking: hasPanelLine,
    });

    items.push({
      id: 'chk_panel_alistonado_extras',
      label: 'Paneles centrales y laterales alistonados (PAC/PAL): LED, marco trasero y rebaje de rodapié',
      detail:
        'Confirmar expresamente si el panel alistonado lleva iluminación LED, marco trasero y rebaje de rodapié.',
      blocking: hasAlistonadoLine,
    });

    if (hasCrystalDoorLine || activeCatalog === 'iris') {
      items.push({
        id: 'chk_crystal_door_miguel',
        label: 'Puerta madera a cristal: bulto de puerta de cristal incluido y consultado con Miguel Jordán',
        detail:
          'Si algún módulo cambia puerta de madera a cristal (+75 pts), debe llevar bulto aparte de puerta de cristal y confirmación previa con Miguel Jordán.',
        blocking: hasCrystalDoorLine,
      });
    }

    if (hasSpecialRevLine || activeCatalog === 'iris') {
      items.push({
        id: 'chk_revestimiento_dividers',
        label: 'Revestimientos especiales: separadores comprobados a la medida exacta del revestimiento',
        detail:
          'Cuando el revestimiento tiene fondo reducido (ej. 34 cm) o medida especial, confirmar que los separadores coinciden con esa medida.',
        blocking: hasSpecialRevLine,
      });
    }

    if (hasCutLine || activeCatalog === 'noa') {
      items.push({
        id: 'chk_cut_body',
        label: 'Cuerpo a cortar especificado en armarios especiales y puertas plegables',
        detail:
          'Indicar en el dibujo qué cuerpo se corta (izquierdo/central/derecho) y tarificar medida superior.',
        blocking: hasCutLine,
      });
    }

    if (hasDrawerDividerLine || activeCatalog === 'noa') {
      items.push({
        id: 'chk_shelf_depth',
        label: 'Profundidad de estantes verificada (46,5 cm con divisor cajonera · 54 cm sin divisor)',
        detail:
          'Confirmado 46,5 cm (N6829–N6837) en huecos con divisor cajonera y 54 cm (N6818–N6828) en huecos sin divisor.',
        blocking: hasDrawerDividerLine,
      });
    }

    if (hasSlidingLine || activeCatalog === 'noa') {
      items.push({
        id: 'chk_drawer_floor',
        label: 'Suelo de cajonera incluido en armarios de corredera (embutidas y colgadas)',
        detail:
          'Añadido suelo sin mecanizar (N6838–N6846) y cajonera asimétrica en anchos marcados en rojo o plegables.',
        blocking: hasSlidingLine,
      });
    }

    return items;
  }, [activeCatalog, activeOrderLines]);

  const blockers = useMemo(() => {
    if (!activeOrder) return [];
    const missing: string[] = [];
    if (!activeOrder.hasDrawingAttached) {
      missing.push('Marcar que el dibujo acotado obligatorio está adjunto.');
    }
    if (activeOrder.packageCount <= 0) {
      missing.push('Indicar el número total de bultos previstos (> 0).');
    }
    for (const req of dynamicChecklist) {
      if (req.blocking && !activeOrder.checkedIds.includes(req.id)) {
        missing.push(req.label);
      }
    }
    for (const line of activeOrderLines) {
      if (line.isSlidingWardrobe && !line.hasDrawerFloor) {
        missing.push(`Confirmar suelo de cajonera en línea ${line.reference}.`);
      }
      if (line.doorWoodToGlassSwap && !activeOrder.checkedIds.includes('chk_crystal_door_miguel')) {
        missing.push(`Línea ${line.reference}: añadir bulto de puerta de cristal y preguntar a Miguel Jordán.`);
      }
      if (line.isSpecialRevestimiento && !activeOrder.checkedIds.includes('chk_revestimiento_dividers')) {
        missing.push(
          `Línea ${line.reference}: verificar que los separadores sean de la medida del revestimiento${line.specialDepthCm ? ` (fondo ${line.specialDepthCm} cm)` : ''}.`
        );
      }
      if (line.notes && line.notes.includes('Veta: POR INDICAR')) {
        missing.push(
          `Línea ${line.reference}: indicar obligatoriamente la dirección de la veta del panel (Vertical u Horizontal).`
        );
      }
    }
    return missing;
  }, [activeOrder, dynamicChecklist, activeOrderLines]);

  const totalOrderPoints = useMemo(() => {
    return activeOrderLines.reduce(
      (sum, l) => sum + (l.unitPoints + l.extraPoints) * l.quantity,
      0
    );
  }, [activeOrderLines]);

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      onRequestSignIn();
      return;
    }
    if (!newOrderCode.trim() || !newClientName.trim()) return;
    setIsCreating(true);
    try {
      await onCreateOrder({
        orderCode: newOrderCode,
        clientName: newClientName,
        colorsSummary: newColors,
      });
      setNewOrderCode('');
      setNewClientName('');
      setNewColors('');
    } finally {
      setIsCreating(false);
    }
  };

  const handleToggleCheck = async (checkId: string) => {
    if (!activeOrder || activeOrder.status === 'revisado') return;
    const exists = activeOrder.checkedIds.includes(checkId);
    const next = exists
      ? activeOrder.checkedIds.filter((id) => id !== checkId)
      : [...activeOrder.checkedIds, checkId];
    await onUpdateOrder(activeOrder.id, { checkedIds: next });
  };

  const handleMarkReviewed = async () => {
    if (!activeOrder || blockers.length > 0 || activeOrder.status === 'revisado') return;
    await onUpdateOrder(activeOrder.id, { status: 'revisado' });
  };

  if (!isAuthenticated) {
    return (
      <div className="bg-white border border-slate-200 rounded-lg p-10 text-center space-y-4">
        <ClipboardCheck className="w-8 h-8 text-[#0369A1] mx-auto" />
        <h1 className="text-lg font-bold text-slate-900">
          Revisión inteligente de pedidos en la nube
        </h1>
        <p className="text-sm text-slate-600 max-w-lg mx-auto">
          Inicia sesión con tu usuario y contraseña o con Google para crear pedidos de {activeCatalog === 'iris' ? 'Iris 2.0' : 'Noa Rosamor'}, añadir artículos desde las tarifas y validar el checklist bloqueante desde cualquier dispositivo.
        </p>
        <button
          type="button"
          onClick={onRequestSignIn}
          className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0369A1] rounded-md hover:bg-[#075985] cursor-pointer"
        >
          Opciones de inicio de sesión
        </button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Column: Orders List + New Order Form */}
      <div className="lg:col-span-4 space-y-5">
        <form
          onSubmit={handleCreateSubmit}
          className="bg-white border border-slate-200 rounded-lg p-5 space-y-3"
        >
          <h2 className="text-sm font-bold text-slate-900">
            Nuevo pedido · {activeCatalog === 'iris' ? 'Iris 2.0' : 'Noa Rosamor'}
          </h2>
          <div className="space-y-2.5 text-xs">
            <input
              type="text"
              required
              value={newOrderCode}
              onChange={(e) => setNewOrderCode(e.target.value)}
              placeholder="Nº de pedido (ej. PED-2026-142)"
              className="w-full px-3 py-2 border border-slate-300 rounded font-mono text-slate-900"
            />
            <input
              type="text"
              required
              value={newClientName}
              onChange={(e) => setNewClientName(e.target.value)}
              placeholder="Cliente o tienda"
              className="w-full px-3 py-2 border border-slate-300 rounded text-slate-900"
            />
            <input
              type="text"
              value={newColors}
              onChange={(e) => setNewColors(e.target.value)}
              placeholder={
                activeCatalog === 'iris'
                  ? 'Colores: 1 Casco / 2 Frentes / 3 Revest.'
                  : 'Colores base + Combinación / Tirador'
              }
              className="w-full px-3 py-2 border border-slate-300 rounded text-slate-900"
            />
            <button
              type="submit"
              disabled={isCreating}
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0369A1] rounded-md hover:bg-[#075985] cursor-pointer disabled:opacity-50"
            >
              <Plus className="w-4 h-4" />
              {isCreating ? 'Creando pedido...' : 'Crear pedido en revisión'}
            </button>
          </div>
        </form>

        <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-200">
          <div className="px-4 py-3 bg-slate-50 text-xs font-bold text-slate-700">
            Pedidos de {activeCatalog === 'iris' ? 'Iris 2.0' : 'Noa Rosamor'} ({catalogOrders.length})
          </div>
          {catalogOrders.length === 0 ? (
            <div className="p-6 text-xs text-slate-500 text-center">
              Aún no hay pedidos creados en este catálogo. Crea uno arriba o añade un artículo desde Tarifas.
            </div>
          ) : (
            catalogOrders.map((ord) => {
              const isSelected = activeOrder?.id === ord.id;
              return (
                <div
                  key={ord.id}
                  onClick={() => onSelectOrder(ord.id)}
                  className={`p-4 cursor-pointer transition-colors flex items-start justify-between gap-2 ${
                    isSelected ? 'bg-[#0369A1]/8' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-mono font-bold text-slate-900">{ord.orderCode}</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={`font-semibold ${
                          ord.status === 'revisado' ? 'text-[#15803D]' : 'text-amber-700'
                        }`}
                      >
                        {ord.status === 'revisado' ? 'Revisado' : 'En revisión'}
                      </span>
                    </div>
                    <div className="text-xs text-slate-600 truncate mt-0.5">{ord.clientName}</div>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      void onDeleteOrder(ord.id);
                    }}
                    className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                    title="Eliminar pedido"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Right Column: Active Order Verification Workspace */}
      <div className="lg:col-span-8 bg-white border border-slate-200 rounded-lg divide-y divide-slate-200">
        {activeOrder ? (
          <>
            {/* Order Header */}
            <div className="p-5 flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-xs text-slate-600">
                  <span className="font-mono font-bold text-slate-900">{activeOrder.orderCode}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeOrder.catalogId === 'iris' ? 'Iris 2.0' : 'Noa Rosamor'}</span>
                  <span aria-hidden="true">·</span>
                  <span
                    className={`font-bold ${
                      activeOrder.status === 'revisado' ? 'text-[#15803D]' : 'text-amber-700'
                    }`}
                  >
                    {activeOrder.status === 'revisado' ? 'REVISADO Y CERRADO' : 'PENDIENTE DE VALIDACIÓN'}
                  </span>
                </div>
                <h1 className="text-lg font-bold text-slate-900 mt-1">{activeOrder.clientName}</h1>
              </div>

              <div className="text-right">
                <div className="text-xs text-slate-500">Total líneas ({activeOrderLines.length})</div>
                <div className="text-lg font-mono font-bold tabular-nums text-slate-900">
                  {formatNumberEs(totalOrderPoints)} pts ·{' '}
                  {formatEuros(pointsToEuros(totalOrderPoints, activeZone))}
                </div>
              </div>
            </div>

            {/* Mandatory Drawing, Colors & Package Count */}
            <div className="p-5 bg-slate-50/70 grid grid-cols-1 md:grid-cols-12 gap-4 text-xs">
              <label className="md:col-span-4 flex items-center gap-2.5 p-3 bg-white border border-slate-200 rounded cursor-pointer">
                <input
                  type="checkbox"
                  disabled={activeOrder.status === 'revisado'}
                  checked={activeOrder.hasDrawingAttached}
                  onChange={(e) =>
                    onUpdateOrder(activeOrder.id, { hasDrawingAttached: e.target.checked })
                  }
                  className="rounded border-slate-300 text-[#0369A1]"
                />
                <span className="font-semibold text-slate-900">
                  Dibujo acotado obligatorio adjunto
                </span>
              </label>

              <div className="md:col-span-5">
                <label className="block text-slate-600 font-medium mb-1">
                  Colores (1 Casco / 2 Frentes / 3 Revestimiento o Combinación)
                </label>
                <input
                  type="text"
                  disabled={activeOrder.status === 'revisado'}
                  value={activeOrder.colorsSummary}
                  onChange={(e) =>
                    onUpdateOrder(activeOrder.id, { colorsSummary: e.target.value })
                  }
                  placeholder="Ej. 1 Blanco · 2 Mármol Oro · 3 Grafito"
                  className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded text-slate-900"
                />
              </div>

              <div className="md:col-span-3">
                <label className="block text-slate-600 font-medium mb-1">
                  Bultos previstos
                </label>
                <input
                  type="number"
                  min={0}
                  max={999}
                  disabled={activeOrder.status === 'revisado'}
                  value={activeOrder.packageCount}
                  onChange={(e) =>
                    onUpdateOrder(activeOrder.id, {
                      packageCount: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                  className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded font-mono text-slate-900"
                />
              </div>
            </div>

            {/* Order Lines */}
            <div className="p-5 space-y-3">
              <h2 className="text-xs font-bold text-slate-900">
                Líneas de artículos en el pedido
              </h2>
              {activeOrderLines.length === 0 ? (
                <p className="text-xs text-slate-500">
                  No hay líneas todavía. Ve a Tarifas, selecciona un artículo y pulsa «Añadir al pedido en revisión».
                </p>
              ) : (
                <div className="overflow-x-auto border border-slate-200 rounded">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                      <tr>
                        <th className="px-3 py-2 font-semibold">Ref.</th>
                        <th className="px-3 py-2 font-semibold">Artículo y avisos aplicados</th>
                        <th className="px-3 py-2 font-semibold text-right">Ud.</th>
                        <th className="px-3 py-2 font-semibold text-right">Puntos</th>
                        <th className="px-3 py-2"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {activeOrderLines.map((line) => {
                        const details: string[] = [];
                        if (line.ledSelected) details.push(line.ledSelected);
                        if (line.hangingHardware) details.push('Herraje colgar');
                        if (line.doorWoodToGlassSwap) {
                          details.push('Bulto puerta de cristal · Preguntar a Miguel Jordán');
                        }
                        if (line.isSpecialRevestimiento) {
                          details.push(
                            `Revest. especial${line.specialDepthCm ? ` (${line.specialDepthCm} cm)` : ''} · Separadores a medida`
                          );
                        }
                        if (line.isSpecialCut) details.push(line.cutBodyDetail || 'Corte especial');
                        if (line.shelfDepthCm) details.push(`Estante ${line.shelfDepthCm} cm`);
                        if (line.isSlidingWardrobe) {
                          details.push(
                            line.hasDrawerFloor ? 'Suelo cajonera OK' : 'FALTA SUELO CAJONERA'
                          );
                        }
                        if (line.notes && line.notes.includes('Veta:')) {
                          details.push(line.notes.split('|')[0].trim());
                        }
                        return (
                          <tr key={line.id}>
                            <td className="px-3 py-2 font-mono font-semibold text-slate-900 align-top">
                              {line.reference}
                            </td>
                            <td className="px-3 py-2 align-top">
                              <div className="font-medium text-slate-900">{line.name}</div>
                              <div className="text-[11px] text-slate-600 mt-0.5">
                                {details.join(' · ') || 'Estándar'}
                              </div>
                              <ModuleTechDrawing
                                catalogId={activeOrder.catalogId}
                                reference={line.reference}
                                itemName={line.name}
                                compactTrigger
                              />
                            </td>
                            <td className="px-3 py-2 font-mono tabular-nums text-right align-top">
                              {line.quantity}
                            </td>
                            <td className="px-3 py-2 font-mono tabular-nums text-right font-semibold align-top">
                              {formatNumberEs((line.unitPoints + line.extraPoints) * line.quantity)}
                            </td>
                            <td className="px-3 py-2 text-right align-top">
                              {activeOrder.status !== 'revisado' && (
                                <button
                                  type="button"
                                  onClick={() => onDeleteOrderLine(activeOrder.id, line.id)}
                                  className="text-slate-400 hover:text-red-600 cursor-pointer"
                                  title="Quitar línea"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Blocking Checklist */}
            <div className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-bold text-slate-900">
                  Lista de comprobación bloqueante antes de fábrica
                </h2>
                <span className="text-xs font-mono tabular-nums text-slate-600">
                  {activeOrder.checkedIds.length} / {dynamicChecklist.length} marcados
                </span>
              </div>

              <div className="space-y-2">
                {dynamicChecklist.map((req) => {
                  const checked = activeOrder.checkedIds.includes(req.id);
                  return (
                    <label
                      key={req.id}
                      className={`flex items-start gap-3 p-3 border rounded-md cursor-pointer transition-colors ${
                        checked
                          ? 'bg-emerald-50/50 border-emerald-200'
                          : 'bg-white border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <input
                        type="checkbox"
                        disabled={activeOrder.status === 'revisado'}
                        checked={checked}
                        onChange={() => handleToggleCheck(req.id)}
                        className="mt-0.5 rounded border-slate-300 text-[#0369A1]"
                      />
                      <div className="text-xs">
                        <div className="font-semibold text-slate-900">{req.label}</div>
                        <div className="text-slate-600 mt-0.5">{req.detail}</div>
                      </div>
                    </label>
                  );
                })}
              </div>

              {/* Blockers Warning or Final Validation CTA */}
              {activeOrder.status === 'revisado' ? (
                <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-md flex items-center gap-2.5 text-xs font-semibold text-[#15803D]">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>
                    Pedido verificado y bloqueado para fabricación sin puntos pendientes.
                  </span>
                </div>
              ) : (
                <div className="pt-2 space-y-3">
                  {blockers.length > 0 && (
                    <div className="p-3.5 bg-red-50 border border-red-200 rounded-md space-y-1.5 text-xs text-red-900">
                      <div className="font-bold flex items-center gap-1.5">
                        <AlertTriangle className="w-4 h-4 text-red-700" />
                        No se puede marcar como revisado hasta completar:
                      </div>
                      <ul className="list-disc pl-5 space-y-0.5">
                        {blockers.map((b, i) => (
                          <li key={i}>{b}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={blockers.length > 0}
                      onClick={handleMarkReviewed}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#15803D] rounded-md hover:bg-[#166534] disabled:bg-slate-300 disabled:text-slate-600 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <Lock className="w-3.5 h-3.5" />
                      Marcar pedido como revisado
                    </button>
                  </div>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="p-10 text-center text-sm text-slate-500">
            Crea o selecciona un pedido de {activeCatalog === 'iris' ? 'Iris 2.0' : 'Noa Rosamor'} para iniciar la comprobación bloqueante.
          </div>
        )}
      </div>
    </div>
  );
};
