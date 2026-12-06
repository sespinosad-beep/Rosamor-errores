import React, { useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { COMMON_ERRORS } from '../data/zonesAndErrors';
import { ErrorCategoryId } from '../types/catalog';
import { AppView } from './TopBar';

interface CommonErrorsViewProps {
  onNavigate: (view: AppView) => void;
  onLogIncidentForCategory: (category: ErrorCategoryId) => void;
}

export const CommonErrorsView: React.FC<CommonErrorsViewProps> = ({
  onNavigate,
  onLogIncidentForCategory,
}) => {
  const [query, setQuery] = useState('');

  const filteredErrors = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return COMMON_ERRORS;
    return COMMON_ERRORS.filter((err) => {
      const blob = [
        err.title,
        err.summary,
        ...err.whatToCheck,
        ...err.howToAvoid,
        ...err.whatToDoIfHappens,
      ]
        .join(' ')
        .toLowerCase();
      return blob.includes(q);
    });
  }, [query]);

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-lg p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Guía de los 8 errores más comunes en taller y pedidos
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            Protocolo operativo en tres bloques: qué comprobar, cómo evitarlo y qué hacer si ocurre.
          </p>
        </div>

        <div className="w-full sm:w-80 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filtrar errores (LED, 46,5, etiquetas, bultos...)"
            className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-300 rounded-md text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0369A1]"
          />
        </div>
      </div>

      <div className="space-y-4">
        {filteredErrors.map((err) => (
          <article
            key={err.id}
            className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-200"
          >
            <div className="p-5 flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1 max-w-3xl">
                <h2 className="text-base font-bold text-slate-900">
                  {err.number}. {err.title}
                </h2>
                <p className="text-sm text-slate-600">{err.summary}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onNavigate(err.relatedView)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0369A1] bg-slate-50 border border-slate-200 rounded hover:bg-slate-100 cursor-pointer whitespace-nowrap"
                >
                  {err.relatedToolLabel}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onLogIncidentForCategory(err.id)}
                  className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                >
                  Registrar incidencia
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-200 text-xs">
              <div className="p-5 space-y-2">
                <h3 className="font-bold text-slate-900">Qué comprobar</h3>
                <ul className="space-y-1.5 text-slate-700 list-disc pl-4 leading-relaxed">
                  {err.whatToCheck.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className="p-5 space-y-2 bg-slate-50/50">
                <h3 className="font-bold text-slate-900">Cómo evitarlo</h3>
                <ul className="space-y-1.5 text-slate-700 list-disc pl-4 leading-relaxed">
                  {err.howToAvoid.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className="p-5 space-y-2">
                <h3 className="font-bold text-slate-900">Qué hacer si ocurre</h3>
                <ul className="space-y-1.5 text-slate-700 list-disc pl-4 leading-relaxed">
                  {err.whatToDoIfHappens.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
