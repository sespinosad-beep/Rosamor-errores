import React from 'react';

export type AppView = 'tariffs' | 'calculators' | 'errors' | 'orders' | 'incidents';

interface TopBarProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  isAuthenticated: boolean;
  hasPendingVerification?: boolean;
  onPrimaryAction: () => void;
}

const NAV_ITEMS: { id: AppView; label: string }[] = [
  { id: 'tariffs', label: 'Tarifas' },
  { id: 'calculators', label: 'Calculadoras' },
  { id: 'errors', label: 'Errores' },
  { id: 'orders', label: 'Revisión' },
  { id: 'incidents', label: 'Incidencias' },
];

export const TopBar: React.FC<TopBarProps> = ({
  activeView,
  onNavigate,
  isAuthenticated,
  hasPendingVerification = false,
  onPrimaryAction,
}) => {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Scaled Brand Logo */}
        <button
          type="button"
          onClick={() => onNavigate('tariffs')}
          aria-label="Rosamor Mobiliario — Inicio"
          className="flex items-center shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] rounded"
        >
          <img
            src="https://mueblesrosamor.com/wp-content/uploads/2022/06/Rosamor-Mobiliario.svg"
            alt="Rosamor Mobiliario"
            className="h-8 sm:h-9 w-auto max-w-[180px] object-contain block"
          />
        </button>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav
          aria-label="Navegación principal"
          className="flex items-center gap-5 sm:gap-7 overflow-x-auto"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`py-2 text-sm font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                  isActive
                    ? 'border-[#0369A1] text-slate-900 font-semibold'
                    : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={onPrimaryAction}
            className="px-4 py-2 text-sm font-semibold text-white bg-[#0369A1] rounded-md hover:bg-[#075985] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isAuthenticated
              ? 'Nuevo pedido'
              : hasPendingVerification
              ? 'Verificar acceso'
              : 'Iniciar sesión'}
          </button>
        </div>
      </div>
    </header>
  );
};
