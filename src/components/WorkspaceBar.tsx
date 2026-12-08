import React from 'react';
import { ZONES } from '../data/zonesAndErrors';
import { CatalogId, ZoneId } from '../types/catalog';

interface WorkspaceBarProps {
  activeCatalog: CatalogId;
  onCatalogChange: (catalog: CatalogId) => void;
  activeZone: ZoneId;
  onZoneChange: (zone: ZoneId) => void;
  activeOrderCode?: string | null;
}

export const WorkspaceBar: React.FC<WorkspaceBarProps> = ({
  activeCatalog,
  onCatalogChange,
  activeZone,
  onZoneChange,
  activeOrderCode,
}) => {
  return (
    <div className="bg-[#F1F5F9] border-b border-slate-200">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-4">
        {/* Independent Catalog Switcher */}
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-600 whitespace-nowrap">
              Catálogo activo
            </span>
            <div className="inline-flex items-center bg-white border border-slate-300 rounded-md p-0.5">
              <button
                type="button"
                onClick={() => onCatalogChange('iris')}
                className={`px-3 py-1.5 text-xs font-semibold rounded transition-colors whitespace-nowrap cursor-pointer ${
                  activeCatalog === 'iris'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                Iris 2.0 · Salones
              </button>
              <button
                type="button"
                onClick={() => onCatalogChange('noa')}
                className={`px-3 py-1.5 text-xs font-semibold rounded transition-colors whitespace-nowrap cursor-pointer ${
                  activeCatalog === 'noa'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                Noa Rosamor · Dormitorios
              </button>
            </div>
          </div>

          <span className="hidden md:inline text-slate-300" aria-hidden="true">
            |
          </span>

          {/* Zone Points Conversion Selector */}
          <div className="flex items-center gap-2">
            <label
              htmlFor="zone-selector"
              className="text-xs font-semibold text-slate-600 whitespace-nowrap"
            >
              Conversión puntos
            </label>
            <select
              id="zone-selector"
              value={activeZone}
              onChange={(e) => onZoneChange(e.target.value as ZoneId)}
              className="bg-white border border-slate-300 rounded-md px-3 py-1.5 text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0369A1]"
            >
              {ZONES.map((z) => (
                <option key={z.id} value={z.id}>
                  {z.label} (×{z.factor.toFixed(2).replace('.', ',')})
                </option>
              ))}
            </select>
          </div>
        </div>

        {activeOrderCode && (
          <span className="text-xs text-slate-700">
            Pedido en curso:{' '}
            <strong className="font-mono font-semibold text-slate-900">
              {activeOrderCode}
            </strong>
          </span>
        )}
      </div>
    </div>
  );
};
