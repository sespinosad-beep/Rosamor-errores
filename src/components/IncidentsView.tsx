import React, { useEffect, useMemo, useState } from 'react';
import { CalendarCheck2, CheckCircle2, Plus, Trash2 } from 'lucide-react';
import { COMMON_ERRORS, ERROR_CATEGORY_LABELS } from '../data/zonesAndErrors';
import { getIsoWeekKey } from '../services/cloudStore';
import { CatalogId, ErrorCategoryId, IncidentRecord } from '../types/catalog';

interface IncidentsViewProps {
  activeCatalog: CatalogId;
  incidents: IncidentRecord[];
  isAuthenticated: boolean;
  preselectedCategory: ErrorCategoryId | null;
  onRequestSignIn: () => void;
  onCreateIncident: (input: {
    catalogId: CatalogId;
    orderCode?: string;
    reference?: string;
    errorCategory: ErrorCategoryId;
    cause: string;
    solution: string;
    incidentDate: string;
  }) => Promise<void>;
  onResolveIncident: (incidentId: string) => Promise<void>;
  onDeleteIncident: (incidentId: string) => Promise<void>;
}

function getTodayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function getPreviousWeekKey(currentWeekKey: string): string {
  const [yStr, wStr] = currentWeekKey.split('-W');
  const year = Number(yStr);
  const week = Number(wStr);
  if (!year || !week) return currentWeekKey;
  if (week > 1) return `${year}-W${String(week - 1).padStart(2, '0')}`;
  return `${year - 1}-W52`;
}

export const IncidentsView: React.FC<IncidentsViewProps> = ({
  activeCatalog,
  incidents,
  isAuthenticated,
  preselectedCategory,
  onRequestSignIn,
  onCreateIncident,
  onResolveIncident,
  onDeleteIncident,
}) => {
  const [subTab, setSubTab] = useState<'log' | 'friday'>('log');
  const [catalogFilter, setCatalogFilter] = useState<'all' | CatalogId>('all');

  const [orderCode, setOrderCode] = useState('');
  const [reference, setReference] = useState('');
  const [errorCategory, setErrorCategory] = useState<ErrorCategoryId>(
    preselectedCategory || 'olvido_led_panel'
  );
  const [cause, setCause] = useState('');
  const [solution, setSolution] = useState('');
  const [incidentDate, setIncidentDate] = useState(getTodayIso());
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (preselectedCategory) {
      setErrorCategory(preselectedCategory);
      setSubTab('log');
    }
  }, [preselectedCategory]);

  const currentWeek = useMemo(() => getIsoWeekKey(getTodayIso()), []);
  const previousWeek = useMemo(() => getPreviousWeekKey(currentWeek), [currentWeek]);

  const filteredIncidents = useMemo(() => {
    if (catalogFilter === 'all') return incidents;
    return incidents.filter((i) => i.catalogId === catalogFilter);
  }, [incidents, catalogFilter]);

  const fridayStats = useMemo(() => {
    const thisWeekList = incidents.filter((i) => i.weekKey === currentWeek);
    const prevWeekList = incidents.filter((i) => i.weekKey === previousWeek);
    const openCount = incidents.filter((i) => i.status === 'abierta').length;
    const resolvedCount = incidents.filter((i) => i.status === 'resuelta').length;

    const categoryCounts = COMMON_ERRORS.map((err) => ({
      id: err.id,
      title: err.title,
      total: incidents.filter((i) => i.errorCategory === err.id).length,
      thisWeek: thisWeekList.filter((i) => i.errorCategory === err.id).length,
    })).sort((a, b) => b.total - a.total);

    const maxCount = Math.max(1, ...categoryCounts.map((c) => c.total));
    const delta = thisWeekList.length - prevWeekList.length;

    return {
      thisWeekCount: thisWeekList.length,
      prevWeekCount: prevWeekList.length,
      delta,
      openCount,
      resolvedCount,
      categoryCounts,
      maxCount,
      topRecurring: categoryCounts[0],
    };
  }, [incidents, currentWeek, previousWeek]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      onRequestSignIn();
      return;
    }
    if (!cause.trim() || !solution.trim()) return;
    setIsSaving(true);
    try {
      await onCreateIncident({
        catalogId: activeCatalog,
        orderCode,
        reference,
        errorCategory,
        cause,
        solution,
        incidentDate,
      });
      setOrderCode('');
      setReference('');
      setCause('');
      setSolution('');
    } finally {
      setIsSaving(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="bg-white border border-slate-200 rounded-lg p-10 text-center space-y-4">
        <CalendarCheck2 className="w-8 h-8 text-[#0369A1] mx-auto" />
        <h1 className="text-lg font-bold text-slate-900">
          Registro de incidencias y balance de los viernes
        </h1>
        <p className="text-sm text-slate-600 max-w-lg mx-auto">
          Inicia sesión con tu usuario y contraseña o con Google para guardar cada incidencia, su causa raíz y la solución aplicada, y analizar cada viernes qué errores disminuyen o se repiten.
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
    <div className="space-y-6">
      {/* Header + Sub-tabs */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Registro de incidencias y revisión de los viernes
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            Control histórico de errores, causas y soluciones para medir tu mejora semanal.
          </p>
        </div>

        <div className="inline-flex bg-slate-100 border border-slate-200 rounded-md p-1">
          <button
            type="button"
            onClick={() => setSubTab('log')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded cursor-pointer ${
              subTab === 'log' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            Registro diario ({incidents.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('friday')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded cursor-pointer ${
              subTab === 'friday' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            Revisión de los viernes
          </button>
        </div>
      </div>

      {subTab === 'log' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Form */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-4 bg-white border border-slate-200 rounded-lg p-5 space-y-3 text-xs"
          >
            <h2 className="text-sm font-bold text-slate-900">
              Registrar incidencia ({activeCatalog === 'iris' ? 'Iris 2.0' : 'Noa Rosamor'})
            </h2>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Tipo de error común
              </label>
              <select
                value={errorCategory}
                onChange={(e) => setErrorCategory(e.target.value as ErrorCategoryId)}
                className="w-full px-3 py-2 border border-slate-300 rounded bg-white text-slate-900"
              >
                {COMMON_ERRORS.map((err) => (
                  <option key={err.id} value={err.id}>
                    {err.number}. {err.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Nº Pedido</label>
                <input
                  type="text"
                  value={orderCode}
                  onChange={(e) => setOrderCode(e.target.value)}
                  placeholder="PED-2026-..."
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded font-mono text-slate-900"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Referencia</label>
                <input
                  type="text"
                  value={reference}
                  onChange={(e) => setReference(e.target.value)}
                  placeholder="PAC / N5940..."
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded font-mono text-slate-900"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Fecha</label>
              <input
                type="date"
                required
                value={incidentDate}
                onChange={(e) => setIncidentDate(e.target.value)}
                className="w-full px-3 py-1.5 border border-slate-300 rounded font-mono text-slate-900"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Causa del error</label>
              <textarea
                required
                rows={3}
                value={cause}
                onChange={(e) => setCause(e.target.value)}
                placeholder="Qué ocurrió exactamente (ej. faltó indicar suelo de cajonera en corredera colgada)"
                className="w-full px-3 py-2 border border-slate-300 rounded text-slate-900"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Solución aplicada</label>
              <textarea
                required
                rows={3}
                value={solution}
                onChange={(e) => setSolution(e.target.value)}
                placeholder="Cómo se corrigió y qué medida preventiva se toma"
                className="w-full px-3 py-2 border border-slate-300 rounded text-slate-900"
              />
            </div>

            <button
              type="submit"
              disabled={isSaving}
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0369A1] rounded-md hover:bg-[#075985] cursor-pointer disabled:opacity-50"
            >
              <Plus className="w-4 h-4" />
              {isSaving ? 'Guardando...' : 'Guardar incidencia'}
            </button>
          </form>

          {/* Table */}
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-4 text-xs">
              <span className="font-bold text-slate-900">Historial de incidencias</span>
              <select
                value={catalogFilter}
                onChange={(e) => setCatalogFilter(e.target.value as 'all' | CatalogId)}
                className="px-2.5 py-1 border border-slate-300 rounded bg-white text-slate-800"
              >
                <option value="all">Ambos catálogos</option>
                <option value="iris">Solo Iris 2.0</option>
                <option value="noa">Solo Noa Rosamor</option>
              </select>
            </div>

            {filteredIncidents.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">
                No hay incidencias registradas todavía. Registra la primera desde el formulario.
              </div>
            ) : (
              <div className="divide-y divide-slate-200">
                {filteredIncidents.map((inc) => (
                  <div key={inc.id} className="p-4 text-xs space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2 text-slate-600">
                        <span className="font-mono font-semibold text-slate-900">
                          {inc.incidentDate}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-slate-800">
                          {inc.catalogId === 'iris' ? 'Iris 2.0' : 'Noa Rosamor'}
                        </span>
                        {inc.orderCode && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono">{inc.orderCode}</span>
                          </>
                        )}
                        {inc.reference && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono font-semibold text-[#0369A1]">
                              {inc.reference}
                            </span>
                          </>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        {inc.status === 'abierta' ? (
                          <button
                            type="button"
                            onClick={() => onResolveIncident(inc.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-[#15803D] bg-emerald-50 border border-emerald-200 rounded hover:bg-emerald-100 cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Marcar resuelta
                          </button>
                        ) : (
                          <span className="font-semibold text-[#15803D]">Resuelta</span>
                        )}
                        <button
                          type="button"
                          onClick={() => onDeleteIncident(inc.id)}
                          className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                          title="Eliminar incidencia"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="font-bold text-slate-900">
                      {ERROR_CATEGORY_LABELS[inc.errorCategory]}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-slate-700">
                      <div>
                        <span className="font-semibold text-slate-900">Causa:</span> {inc.cause}
                      </div>
                      <div>
                        <span className="font-semibold text-slate-900">Solución:</span> {inc.solution}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Friday Weekly Review Dashboard */
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 rounded-lg p-5">
              <div className="text-xs text-slate-500">Incidencias esta semana ({currentWeek})</div>
              <div className="text-2xl font-mono font-bold tabular-nums text-slate-900 mt-1">
                {fridayStats.thisWeekCount}
              </div>
              <div className="text-xs text-slate-600 mt-1">
                {fridayStats.delta <= 0
                  ? `${Math.abs(fridayStats.delta)} menos que la semana anterior`
                  : `+${fridayStats.delta} respecto a la semana anterior`}
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-lg p-5">
              <div className="text-xs text-slate-500">Semana previa ({previousWeek})</div>
              <div className="text-2xl font-mono font-bold tabular-nums text-slate-900 mt-1">
                {fridayStats.prevWeekCount}
              </div>
              <div className="text-xs text-slate-600 mt-1">Base de comparación semanal</div>
            </div>

            <div className="bg-white border border-slate-200 rounded-lg p-5">
              <div className="text-xs text-slate-500">Estado de resolución</div>
              <div className="text-2xl font-mono font-bold tabular-nums text-[#15803D] mt-1">
                {fridayStats.resolvedCount} / {incidents.length}
              </div>
              <div className="text-xs text-slate-600 mt-1">
                {fridayStats.openCount} abiertas pendientes
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-lg p-5">
              <div className="text-xs text-slate-500">Fallo más repetido</div>
              <div className="text-sm font-bold text-slate-900 mt-1 leading-snug">
                {fridayStats.topRecurring && fridayStats.topRecurring.total > 0
                  ? fridayStats.topRecurring.title
                  : 'Sin fallos acumulados'}
              </div>
              <div className="text-xs text-slate-600 mt-1 font-mono tabular-nums">
                {fridayStats.topRecurring ? `${fridayStats.topRecurring.total} registros` : '0 registros'}
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Frecuencia por categoría de error (balance de los viernes)
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Identifica de un vistazo qué puntos requieren reforzar la comprobación antes de lanzar pedidos.
              </p>
            </div>

            <div className="space-y-3">
              {fridayStats.categoryCounts.map((row) => {
                const widthPct = Math.round((row.total / fridayStats.maxCount) * 100);
                return (
                  <div key={row.id} className="space-y-1 text-xs">
                    <div className="flex items-center justify-between gap-4">
                      <span className="font-medium text-slate-800">{row.title}</span>
                      <span className="font-mono tabular-nums text-slate-700 whitespace-nowrap">
                        {row.total} total · {row.thisWeek} esta semana
                      </span>
                    </div>
                    <div className="h-2.5 bg-slate-100 rounded overflow-hidden">
                      <div
                        className="h-full bg-[#0369A1] transition-all duration-200"
                        style={{ width: `${row.total > 0 ? Math.max(4, widthPct) : 0}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
