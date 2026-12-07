import React, { useMemo, useState } from 'react';
import { AlertTriangle, Calculator, Layers, Ruler } from 'lucide-react';
import {
  CATALOG_TECH_SPECS,
  IrisRevestimientoType,
  NOA_DIVIDER_HEIGHTS,
  recommendIrisRevestimiento,
} from '../data/catalogSeedData';
import { formatEuros, formatNumberEs, pointsToEuros, ZONES } from '../data/zonesAndErrors';
import { CatalogId, ZoneId } from '../types/catalog';

interface CalculatorsViewProps {
  activeCatalog: CatalogId;
  activeZone: ZoneId;
}

const IRIS_MODULE_WIDTHS = [62, 92, 122, 137, 152, 182, 212] as const;

export const CalculatorsView: React.FC<CalculatorsViewProps> = ({
  activeCatalog,
  activeZone,
}) => {
  // 1. Points & Surcharges Calculator State
  const [basePoints, setBasePoints] = useState<number>(300);
  const [ledPreset, setLedPreset] = useState<number>(0);
  const [hangingCost, setHangingCost] = useState<number>(0);
  const [irisPercent, setIrisPercent] = useState<number>(0);
  const [woodToGlassSwap, setWoodToGlassSwap] = useState<boolean>(false);
  const [extraFixedPts, setExtraFixedPts] = useState<number>(0);
  const [cajeadoBodies, setCajeadoBodies] = useState<number>(0);

  // 2A. Iris 2.0 Revestimientos Recommender State
  const [rightToolOverride, setRightToolOverride] = useState<'auto' | 'iris' | 'noa'>('auto');
  const [revType, setRevType] = useState<IrisRevestimientoType>('individual');
  const [revModuleHeight, setRevModuleHeight] = useState<32 | 47>(32);
  const [revWidth1, setRevWidth1] = useState<number>(122);
  const [revWidth2, setRevWidth2] = useState<number>(92);
  const [revDepthCm, setRevDepthCm] = useState<number>(34);
  const [revIncludeLed, setRevIncludeLed] = useState<boolean>(false);

  // 2B. Noa Wardrobe Interior & Divider Calculator State
  const [wardrobeType, setWardrobeType] = useState<'batiente' | 'plegable' | 'colgada' | 'embutida'>('plegable');
  const [wardrobeHeight, setWardrobeHeight] = useState<220 | 240 | 260>(240);
  const [hasSpecialReduction, setHasSpecialReduction] = useState<boolean>(false);
  const [hasDrawerDivider, setHasDrawerDivider] = useState<boolean>(true);
  const [drawerCount, setDrawerCount] = useState<2 | 3 | 4 | 5>(3);

  const activeRightTool = rightToolOverride === 'auto' ? activeCatalog : rightToolOverride;

  const totalPoints = useMemo(() => {
    const pctPoints = activeCatalog === 'iris' ? Math.round((basePoints * irisPercent) / 100) : 0;
    const glassSwapPts = activeCatalog === 'iris' && woodToGlassSwap ? 75 : 0;
    const cajeadoPts = activeCatalog === 'noa' ? cajeadoBodies * 105 : 0;
    return Math.max(0, basePoints + ledPreset + hangingCost + pctPoints + glassSwapPts + extraFixedPts + cajeadoPts);
  }, [basePoints, ledPreset, hangingCost, irisPercent, woodToGlassSwap, extraFixedPts, cajeadoBodies, activeCatalog]);

  const revRecommendation = useMemo(
    () =>
      recommendIrisRevestimiento({
        type: revType,
        moduleHeightCm: revModuleHeight,
        module1WidthCm: revWidth1,
        module2WidthCm: revWidth2,
        moduleDepthCm: revDepthCm,
      }),
    [revType, revModuleHeight, revWidth1, revWidth2, revDepthCm]
  );

  const dividerRow = useMemo(() => {
    const target = hasDrawerDivider ? drawerCount : 0;
    return NOA_DIVIDER_HEIGHTS.find((r) => r.drawerCount === target) || NOA_DIVIDER_HEIGHTS[0];
  }, [hasDrawerDivider, drawerCount]);

  const exactDividerLength = useMemo(() => {
    const key = wardrobeHeight === 220 ? 'h220' : wardrobeHeight === 240 ? 'h240' : 'h260';
    if (wardrobeType === 'colgada') return dividerRow.colgada[key];
    if (wardrobeType === 'embutida') return dividerRow.embutida[key];
    return dividerRow.batiente[key];
  }, [dividerRow, wardrobeHeight, wardrobeType]);

  const clearance =
    wardrobeType === 'colgada'
      ? '+5 cm alto · +5 cm ancho'
      : wardrobeType === 'embutida'
        ? '+4 cm alto · +5 cm ancho'
        : '+2 cm alto · +5 cm ancho';

  const needsCutBodyAlert = wardrobeType === 'plegable' || hasSpecialReduction;
  const needsDrawerFloor =
    wardrobeType === 'colgada' || wardrobeType === 'embutida' || (wardrobeType === 'plegable' && hasDrawerDivider);

  const techSpecs = CATALOG_TECH_SPECS[activeCatalog];

  return (
    <div className="space-y-6">
      {/* Top section: Calculators Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Calculator 1: Points -> Euros & Surcharges */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-lg divide-y divide-slate-200">
          <div className="p-5 flex items-center gap-2.5">
            <Calculator className="w-5 h-5 text-[#0369A1]" />
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Calculadora de puntos, incrementos y zonas
              </h2>
              <p className="text-xs text-slate-500">
                Conversión inmediata a euros según tarifa de zona ({activeCatalog === 'iris' ? 'Iris 2.0' : 'Noa Rosamor'})
              </p>
            </div>
          </div>

          <div className="p-5 space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Puntos base del mueble
                </label>
                <input
                  type="number"
                  min={0}
                  value={basePoints}
                  onChange={(e) => setBasePoints(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full px-3 py-2 border border-slate-300 rounded font-mono text-sm text-slate-900"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Suplemento iluminación LED
                </label>
                <select
                  value={ledPreset}
                  onChange={(e) => setLedPreset(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-slate-300 rounded bg-white text-slate-900"
                >
                  <option value={0}>Sin LED (0 pts)</option>
                  <option value={46}>2 focos LED / Barra vitrina (+46 pts)</option>
                  <option value={63}>Panel 1L / 1 barra armario (+63 pts)</option>
                  <option value={66}>Cabezal 1 barra LED (+66 pts)</option>
                  <option value={70}>Cabezal sensor exterior 2 barras (+70 pts)</option>
                  <option value={80}>Revestimiento corrido LED 232–277 (+80 pts)</option>
                  <option value={101}>Panel 2L (+101 pts)</option>
                  <option value={103}>Armario 2 barras LED/hueco (+103 pts)</option>
                  <option value={121}>Panel 3L (+121 pts)</option>
                  <option value={142}>Panel 4L (+142 pts)</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Herraje de colgar (Iris / Mesitas 40-41)
                </label>
                <select
                  value={hangingCost}
                  onChange={(e) => setHangingCost(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-slate-300 rounded bg-white text-slate-900"
                >
                  <option value={0}>No aplica / Al suelo (0 pts)</option>
                  <option value={27}>Ancho 45–94 cm (+27 pts)</option>
                  <option value={39}>Ancho 122–212 cm (+39 pts)</option>
                </select>
              </div>

              {activeCatalog === 'iris' ? (
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Reducción o cajeado Iris 2.0 (%)
                  </label>
                  <select
                    value={irisPercent}
                    onChange={(e) => setIrisPercent(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-300 rounded bg-white text-slate-900"
                  >
                    <option value={0}>Medida estándar (0%)</option>
                    <option value={15}>Pieza especial (+15%)</option>
                    <option value={30}>Reducción altura/ancho/fondo puertas (+30%)</option>
                    <option value={40}>Reducción cajones o módulo cajeado (+40%)</option>
                  </select>
                </div>
              ) : (
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Cajeados de armario Noa (+105 pts/cuerpo)
                  </label>
                  <select
                    value={cajeadoBodies}
                    onChange={(e) => setCajeadoBodies(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-300 rounded bg-white text-slate-900"
                  >
                    <option value={0}>Sin cajeado (0 pts)</option>
                    <option value={1}>1 cuerpo cajeado (+105 pts)</option>
                    <option value={2}>2 cuerpos cajeados (+210 pts)</option>
                    <option value={3}>3 cuerpos cajeados (+315 pts)</option>
                  </select>
                </div>
              )}

              {activeCatalog === 'iris' && (
                <label className="sm:col-span-2 flex items-center gap-2 p-2.5 bg-slate-50 border border-slate-200 rounded cursor-pointer">
                  <input
                    type="checkbox"
                    checked={woodToGlassSwap}
                    onChange={(e) => setWoodToGlassSwap(e.target.checked)}
                    className="rounded border-slate-300 text-[#0369A1]"
                  />
                  <span className="font-semibold text-slate-800">
                    Cambio de puerta de madera por puerta de cristal (+75 pts)
                  </span>
                </label>
              )}

              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">
                  Otros accesorios / estantes / suelos (pts fijos)
                </label>
                <div className="flex flex-wrap gap-2">
                  <input
                    type="number"
                    min={0}
                    value={extraFixedPts}
                    onChange={(e) => setExtraFixedPts(Math.max(0, Number(e.target.value) || 0))}
                    className="w-28 px-3 py-1.5 border border-slate-300 rounded font-mono text-slate-900"
                  />
                  {activeCatalog === 'iris' ? (
                    <>
                      <button
                        type="button"
                        onClick={() => setExtraFixedPts((p) => p + 15)}
                        className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 rounded font-medium cursor-pointer"
                      >
                        +15 Estante
                      </button>
                      <button
                        type="button"
                        onClick={() => setWoodToGlassSwap((v) => !v)}
                        className={`px-2.5 py-1.5 rounded font-medium cursor-pointer ${
                          woodToGlassSwap
                            ? 'bg-red-700 text-white'
                            : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                        }`}
                      >
                        +75 Puerta cristal
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => setExtraFixedPts((p) => p + 29)}
                        className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 rounded font-medium cursor-pointer"
                      >
                        +29 Suelo cajonera
                      </button>
                      <button
                        type="button"
                        onClick={() => setExtraFixedPts((p) => p + 24)}
                        className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 rounded font-medium cursor-pointer"
                      >
                        +24 Estante interior
                      </button>
                      <button
                        type="button"
                        onClick={() => setExtraFixedPts((p) => p + 5)}
                        className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 rounded font-medium cursor-pointer"
                      >
                        +5 Separador N6863
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setExtraFixedPts(0);
                      setWoodToGlassSwap(false);
                    }}
                    className="px-2.5 py-1.5 border border-slate-300 rounded text-slate-600 hover:bg-slate-50 cursor-pointer"
                  >
                    Reiniciar extras
                  </button>
                </div>
              </div>
            </div>

            {activeCatalog === 'iris' && woodToGlassSwap && (
              <div className="p-3 bg-red-50 border border-red-200 rounded flex items-start gap-2 text-red-900">
                <AlertTriangle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold">AVISO PUERTA DE CRISTAL:</span>{' '}
                  Debe llevar obligatoriamente un <span className="font-bold">bulto de puerta de cristal</span> y{' '}
                  <span className="font-bold">preguntar a Miguel Jordán</span>. Solo admite reducción de fondo (+30%).
                </div>
              </div>
            )}

            {[63, 101, 121, 142].includes(ledPreset) && (
              <div className="p-3 bg-red-50 border border-red-200 rounded flex items-start gap-2 text-red-900">
                <AlertTriangle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold">AVISO CRÍTICO PANELES:</span>{' '}
                  En todos los paneles indicar siempre la <span className="font-bold">dirección de la veta</span>. En paneles centrales y laterales alistonados (PAC/PAL) confirmar si llevan <span className="font-bold">LED, marco trasero y rebaje de rodapié</span>.
                </div>
              </div>
            )}

            {/* Result table across all 4 zones */}
            <div className="border border-slate-200 rounded overflow-hidden">
              <table className="w-full text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="px-3 py-2 text-left font-semibold">Zona</th>
                    <th className="px-3 py-2 text-right font-semibold">Factor</th>
                    <th className="px-3 py-2 text-right font-semibold">
                      Importe ({formatNumberEs(totalPoints)} pts)
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {ZONES.map((z) => {
                    const active = z.id === activeZone;
                    return (
                      <tr key={z.id} className={active ? 'bg-[#0369A1]/8 font-semibold' : ''}>
                        <td className="px-3 py-2 text-slate-900">{z.label}</td>
                        <td className="px-3 py-2 text-right font-mono tabular-nums text-slate-600">
                          {z.factor.toFixed(2).replace('.', ',')}
                        </td>
                        <td className="px-3 py-2 text-right font-mono tabular-nums text-slate-900">
                          {formatEuros(pointsToEuros(totalPoints, z.id))}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Calculator 2: Iris Revestimientos Recommender OR Noa Wardrobe Calculator */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-lg divide-y divide-slate-200">
          <div className="p-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              {activeRightTool === 'iris' ? (
                <Layers className="w-5 h-5 text-[#0369A1]" />
              ) : (
                <Ruler className="w-5 h-5 text-[#0369A1]" />
              )}
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  {activeRightTool === 'iris'
                    ? 'Recomendador de revestimiento Iris 2.0'
                    : 'Calculadora técnica de armarios (Noa Rosamor)'}
                </h2>
                <p className="text-xs text-slate-500">
                  {activeRightTool === 'iris'
                    ? 'Selección exacta según tamaño del módulo y aviso de separadores especiales'
                    : 'Estantes 46,5 vs 54 cm, suelo de cajonera, alturas de divisor y cuerpos a cortar'}
                </p>
              </div>
            </div>

            <div className="flex items-center bg-slate-100 p-0.5 rounded border border-slate-200 text-[11px]">
              <button
                type="button"
                onClick={() => setRightToolOverride('iris')}
                className={`px-2.5 py-1 rounded font-semibold cursor-pointer whitespace-nowrap ${
                  activeRightTool === 'iris' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                Iris Revestimientos
              </button>
              <button
                type="button"
                onClick={() => setRightToolOverride('noa')}
                className={`px-2.5 py-1 rounded font-semibold cursor-pointer whitespace-nowrap ${
                  activeRightTool === 'noa' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                Noa Armarios
              </button>
            </div>
          </div>

          {activeRightTool === 'iris' ? (
            <div className="p-5 space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="block font-semibold text-slate-700 mb-1">
                    Tipo de revestimiento Iris 2.0
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      { id: 'individual', label: 'Individual (1 mód.)' },
                      { id: 'corrido', label: 'Corrido estándar' },
                      { id: 'corrido_base_bandeja', label: 'Corrido base+bandeja' },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setRevType(opt.id as IrisRevestimientoType)}
                        className={`py-2 px-2 rounded border font-semibold cursor-pointer ${
                          revType === opt.id
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Altura del módulo base
                  </label>
                  <div className="flex gap-1.5">
                    {([32, 47] as const).map((h) => (
                      <button
                        key={h}
                        type="button"
                        onClick={() => setRevModuleHeight(h)}
                        className={`flex-1 py-2 font-mono font-semibold rounded border cursor-pointer ${
                          revModuleHeight === h
                            ? 'bg-[#0369A1] text-white border-[#0369A1]'
                            : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        {h} cm → {h === 32 ? (revType === 'corrido_base_bandeja' ? '39' : '34') : revType === 'corrido_base_bandeja' ? '54' : '49'}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Fondo del módulo (cm)
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      min={20}
                      max={65}
                      value={revDepthCm}
                      onChange={(e) => setRevDepthCm(Math.max(20, Math.min(65, Number(e.target.value) || 34)))}
                      className="w-20 px-2.5 py-1.5 border border-slate-300 rounded font-mono text-slate-900"
                    />
                    {[34, 36, 46].map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setRevDepthCm(d)}
                        className={`px-2 py-1.5 rounded border font-mono cursor-pointer ${
                          revDepthCm === d
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Ancho módulo 1 (cm)
                  </label>
                  <select
                    value={revWidth1}
                    onChange={(e) => setRevWidth1(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-300 rounded bg-white font-mono text-slate-900"
                  >
                    {IRIS_MODULE_WIDTHS.map((w) => (
                      <option key={w} value={w}>
                        {w} cm
                      </option>
                    ))}
                  </select>
                </div>

                {revType !== 'individual' ? (
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Ancho módulo 2 (cm)
                    </label>
                    <select
                      value={revWidth2}
                      onChange={(e) => setRevWidth2(Number(e.target.value))}
                      className="w-full px-3 py-2 border border-slate-300 rounded bg-white font-mono text-slate-900"
                    >
                      {IRIS_MODULE_WIDTHS.map((w) => (
                        <option key={w} value={w}>
                          {w} cm
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <label className="flex items-center gap-2 p-2.5 bg-slate-50 border border-slate-200 rounded cursor-pointer self-end">
                    <input
                      type="checkbox"
                      checked={revIncludeLed}
                      onChange={(e) => setRevIncludeLed(e.target.checked)}
                      className="rounded border-slate-300 text-[#0369A1]"
                    />
                    <span className="font-semibold text-slate-800">Incluir LED en revestimiento</span>
                  </label>
                )}

                {revType !== 'individual' && (
                  <label className="sm:col-span-2 flex items-center gap-2 p-2.5 bg-slate-50 border border-slate-200 rounded cursor-pointer">
                    <input
                      type="checkbox"
                      checked={revIncludeLed}
                      onChange={(e) => setRevIncludeLed(e.target.checked)}
                      className="rounded border-slate-300 text-[#0369A1]"
                    />
                    <span className="font-semibold text-slate-800">
                      Incluir LED en revestimiento (+46 / +63 / +80 pts según ancho)
                    </span>
                  </label>
                )}
              </div>

              {/* Recommendation output */}
              {revRecommendation.isExceedingMaxBoard ? (
                <div className="p-4 bg-red-50 border border-red-200 rounded flex items-start gap-2 text-red-900">
                  <AlertTriangle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold">SUPERA EL MÁXIMO DE TABLERO (277 cm):</span>{' '}
                    La combinación {revWidth1}+{revWidth2}+3 cm suma{' '}
                    <span className="font-mono font-bold">{revRecommendation.targetWidthCm} cm</span>. Divide la composición o usa revestimientos individuales.
                  </div>
                </div>
              ) : revRecommendation.spec ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div className="p-3.5 bg-slate-50 border border-slate-200 rounded">
                    <div className="text-slate-500">Revestimiento recomendado según técnico</div>
                    <div className="text-xl font-mono font-bold text-[#0369A1] mt-1">
                      {revRecommendation.spec.reference}
                    </div>
                    <div className="text-[11px] text-slate-600 mt-1 font-mono">
                      Medida final: {revRecommendation.targetWidthCm} × {revRecommendation.spec.finalHeightCm} × {revDepthCm} cm
                    </div>
                  </div>

                  <div className="p-3.5 bg-slate-50 border border-slate-200 rounded">
                    <div className="text-slate-500">Valoración técnica ({ZONES.find((z) => z.id === activeZone)?.label})</div>
                    <div className="text-xl font-mono font-bold text-slate-900 mt-1 tabular-nums">
                      {formatNumberEs(
                        revRecommendation.spec.points + (revIncludeLed ? revRecommendation.spec.ledPoints : 0)
                      )}{' '}
                      pts ·{' '}
                      {formatEuros(
                        pointsToEuros(
                          revRecommendation.spec.points + (revIncludeLed ? revRecommendation.spec.ledPoints : 0),
                          activeZone
                        )
                      )}
                    </div>
                    <div className="text-[11px] text-slate-600 mt-1">
                      LED opcional: +{revRecommendation.spec.ledPoints} pts
                      {revRecommendation.spec.zocaloRef
                        ? ` · Zócalo ${revRecommendation.spec.zocaloRef} / Bancada ${revRecommendation.spec.bancadaRef}`
                        : ''}
                    </div>
                  </div>
                </div>
              ) : null}

              {/* Special Revestimiento Divider Alert */}
              {revRecommendation.dividerRuleAlert && (
                <div className="p-3.5 bg-red-50 border border-red-200 rounded flex items-start gap-2 text-red-900">
                  <AlertTriangle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold">AVISO SEPARADORES EN REVESTIMIENTO ESPECIAL</div>
                    <p className="mt-0.5 leading-relaxed">{revRecommendation.dividerRuleAlert}</p>
                  </div>
                </div>
              )}

              {revType === 'corrido_base_bandeja' && (
                <div className="p-3 bg-amber-50 border border-amber-200 rounded text-amber-950">
                  <span className="font-bold">Regla base y bandeja (p. 130):</span> Especificar obligatoriamente en el dibujo qué módulo lleva la bandeja superior y qué módulo va sobre base.
                </div>
              )}
            </div>
          ) : (
            <div className="p-5 space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Sistema de puertas
                  </label>
                  <select
                    value={wardrobeType}
                    onChange={(e) =>
                      setWardrobeType(
                        e.target.value as 'batiente' | 'plegable' | 'colgada' | 'embutida'
                      )
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded bg-white text-slate-900"
                  >
                    <option value="batiente">Puertas batientes</option>
                    <option value="plegable">Puertas plegables (Especial)</option>
                    <option value="colgada">Corredera colgada</option>
                    <option value="embutida">Corredera embutida al suelo</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Altura del armario
                  </label>
                  <div className="flex gap-1.5">
                    {([220, 240, 260] as const).map((h) => (
                      <button
                        key={h}
                        type="button"
                        onClick={() => setWardrobeHeight(h)}
                        className={`flex-1 py-2 font-mono font-semibold rounded border cursor-pointer ${
                          wardrobeHeight === h
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        {h} cm
                      </button>
                    ))}
                  </div>
                </div>

                <label className="flex items-center gap-2 p-2.5 bg-slate-50 border border-slate-200 rounded cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hasDrawerDivider}
                    onChange={(e) => setHasDrawerDivider(e.target.checked)}
                    className="rounded border-slate-300 text-[#0369A1]"
                  />
                  <span className="font-semibold text-slate-800">
                    Lleva divisor con cajonera
                  </span>
                </label>

                <label className="flex items-center gap-2 p-2.5 bg-slate-50 border border-slate-200 rounded cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hasSpecialReduction}
                    onChange={(e) => setHasSpecialReduction(e.target.checked)}
                    className="rounded border-slate-300 text-[#0369A1]"
                  />
                  <span className="font-semibold text-slate-800">
                    Reducción especial o cajeado
                  </span>
                </label>

                {hasDrawerDivider && (
                  <div className="sm:col-span-2">
                    <label className="block font-semibold text-slate-700 mb-1">
                      Número de cajones de la cajonera
                    </label>
                    <div className="flex gap-2">
                      {([2, 3, 4, 5] as const).map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setDrawerCount(c)}
                          className={`flex-1 py-1.5 font-mono font-semibold rounded border cursor-pointer ${
                            drawerCount === c
                              ? 'bg-[#0369A1] text-white border-[#0369A1]'
                              : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                          }`}
                        >
                          {c} cajones
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Calculated Technical Outputs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded">
                  <div className="text-slate-500">Fondo de estantes del hueco</div>
                  <div className="text-xl font-mono font-bold text-slate-900 mt-1 tabular-nums">
                    {dividerRow.shelfDepthCm.toFixed(1).replace('.', ',')} cm
                  </div>
                  <div className="text-[11px] text-slate-600 mt-1">
                    {hasDrawerDivider
                      ? 'Con divisor con cajonera -> Ref. N6829–N6837'
                      : 'Sin divisor de cajonera -> Ref. N6818–N6828'}
                  </div>
                </div>

                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded">
                  <div className="text-slate-500">Altura exacta del divisor</div>
                  <div className="text-xl font-mono font-bold text-slate-900 mt-1 tabular-nums">
                    {exactDividerLength.toFixed(1).replace('.', ',')} cm
                  </div>
                  <div className="text-[11px] text-slate-600 mt-1">
                    Holgura montaje mínima: {clearance}
                  </div>
                </div>
              </div>

              {/* Critical Rules Output */}
              <div className="space-y-2">
                {needsCutBodyAlert && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded flex items-start gap-2 text-red-900">
                    <AlertTriangle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold">AVISO DE CUERPO A CORTAR:</span>{' '}
                      {wardrobeType === 'plegable'
                        ? 'Las puertas plegables se tratan como especiales. Indica en el dibujo qué cuerpo se corta, usa cajonera asimétrica y separador N6863 si lleva colgador abatible.'
                        : 'Al llevar reducción/cajeado especial, especifica qué cuerpo hay que cortar y tarifica por la medida superior.'}
                    </div>
                  </div>
                )}

                {needsDrawerFloor && (
                  <div className="p-3 bg-amber-50 border border-amber-200 rounded flex items-start gap-2 text-amber-900">
                    <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold">SUELO DE CAJONERA OBLIGATORIO:</span>{' '}
                      En correderas ({wardrobeType === 'colgada' ? 'colgadas' : wardrobeType === 'embutida' ? 'embutidas' : 'y plegables'}) la cajonera necesita suelo de cajonera (Ref. N6838–N6846, fondo 46,5 cm).
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom section: Quick Technical Reference Sheet for Active Catalog */}
      <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Ficha técnica de fabricación · {techSpecs.name} ({techSpecs.referenceRange})
          </h2>
          <p className="text-xs text-red-700 font-semibold mt-1">{techSpecs.mandatoryOrderRule}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
          {/* Espesores */}
          <div className="space-y-2">
            <h3 className="font-bold text-slate-900 pb-1.5 border-b border-slate-200">
              Espesores de tablero
            </h3>
            <ul className="space-y-2">
              {techSpecs.thicknesses.map((t) => (
                <li key={t.mm}>
                  <span className="font-mono font-bold text-slate-900">{t.mm}</span>
                  <span className="text-slate-600"> — {t.usage}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Colores y combinaciones */}
          <div className="space-y-3">
            <h3 className="font-bold text-slate-900 pb-1.5 border-b border-slate-200">
              Colores, frentes y acabados
            </h3>
            {techSpecs.colorRules.map((cr) => (
              <div key={cr.label}>
                <div className="font-semibold text-slate-800">{cr.label}</div>
                <div className="text-slate-600 mt-0.5">{cr.items.join(' · ')}</div>
              </div>
            ))}
          </div>

          {/* Reglas especiales */}
          <div className="space-y-2.5">
            <h3 className="font-bold text-slate-900 pb-1.5 border-b border-slate-200">
              Reglas clave de fabricación
            </h3>
            {techSpecs.specialRules.map((sr) => (
              <div key={sr.title}>
                <div className="font-semibold text-slate-800">{sr.title}</div>
                <p className="text-slate-600 mt-0.5 leading-relaxed">{sr.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
