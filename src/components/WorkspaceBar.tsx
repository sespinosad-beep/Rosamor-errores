import React from 'react';
import { Cloud, CloudOff, LogOut } from 'lucide-react';
import { ZONES } from '../data/zonesAndErrors';
import { CatalogId, ZoneId } from '../types/catalog';

interface WorkspaceBarProps {
  activeCatalog: CatalogId;
  onCatalogChange: (catalog: CatalogId) => void;
  activeZone: ZoneId;
  onZoneChange: (zone: ZoneId) => void;
  userEmail: string | null;
  userDisplayName?: string | null;
  providerLabel?: string | null;
  isEmailVerified?: boolean;
  authReady: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  activeOrderCode?: string | null;
}

export const WorkspaceBar: React.FC<WorkspaceBarProps> = ({
  activeCatalog,
  onCatalogChange,
  activeZone,
  onZoneChange,
  userEmail,
  userDisplayName,
  providerLabel,
  isEmailVerified = false,
  authReady,
  onSignIn,
  onSignOut,
  activeOrderCode,
}) => {
  const accountLabel = userDisplayName?.trim() || userEmail;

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

          {activeOrderCode && (
            <>
              <span className="hidden lg:inline text-slate-300" aria-hidden="true">
                |
              </span>
              <span className="text-xs text-slate-700">
                Pedido en curso:{' '}
                <strong className="font-mono font-semibold text-slate-900">
                  {activeOrderCode}
                </strong>
              </span>
            </>
          )}
        </div>

        {/* Cloud Sync / User Session */}
        <div className="flex items-center gap-3 text-xs">
          {!authReady ? (
            <span className="text-slate-500">Comprobando sesión en la nube...</span>
          ) : userEmail ? (
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 text-slate-700 font-medium">
                <Cloud
                  className={`w-3.5 h-3.5 ${
                    isEmailVerified ? 'text-[#15803D]' : 'text-amber-600'
                  }`}
                />
                <span>
                  {isEmailVerified ? 'Sincronizado' : 'Pendiente verificar'} · {accountLabel}
                </span>
                {providerLabel && (
                  <span className="px-1.5 py-0.5 text-[10px] font-semibold bg-white border border-slate-300 rounded text-slate-600">
                    {providerLabel}
                  </span>
                )}
              </span>
              {!isEmailVerified && (
                <button
                  type="button"
                  onClick={onSignIn}
                  className="px-2.5 py-1 text-xs font-semibold text-amber-900 bg-amber-100 border border-amber-300 rounded hover:bg-amber-200 transition-colors cursor-pointer whitespace-nowrap"
                >
                  Verificar o cambiar
                </button>
              )}
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
              >
                <LogOut className="w-3 h-3" />
                Salir
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0369A1] bg-white border border-[#0369A1]/40 rounded hover:bg-[#0369A1]/5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <CloudOff className="w-3.5 h-3.5" />
              Iniciar sesión (Correo o Google)
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
