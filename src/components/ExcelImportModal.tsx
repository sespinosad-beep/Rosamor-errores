import React, { useEffect, useState } from 'react';
import { FileSpreadsheet, Upload, X } from 'lucide-react';
import { CatalogId, CatalogItem } from '../types/catalog';
import {
  ExcelColumnMapping,
  mapRowsToTariffItems,
  ParsedExcelPreview,
  parseExcelFile,
  parseExcelSheet,
  suggestColumnMapping,
} from '../utils/excelParser';

interface ExcelImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeCatalog: CatalogId;
  isAuthenticated: boolean;
  onRequestSignIn: () => void;
  onConfirmImport: (
    catalogId: CatalogId,
    fileName: string,
    sheetName: string,
    items: Omit<CatalogItem, 'id'>[]
  ) => Promise<void>;
}

const MAPPING_FIELDS: { key: keyof ExcelColumnMapping; label: string; required?: boolean }[] = [
  { key: 'reference', label: 'Referencia', required: true },
  { key: 'name', label: 'Nombre / Artículo', required: true },
  { key: 'description', label: 'Descripción' },
  { key: 'category', label: 'Categoría / Familia' },
  { key: 'dimensions', label: 'Medidas' },
  { key: 'points', label: 'Puntos' },
  { key: 'basePrice', label: 'Precio directo (€)' },
  { key: 'finishes', label: 'Acabados' },
  { key: 'combinations', label: 'Combinaciones' },
  { key: 'surcharges', label: 'Incrementos / Suplementos' },
  { key: 'accessories', label: 'Componentes / Accesorios' },
  { key: 'notes', label: 'Notas técnicas' },
];

export const ExcelImportModal: React.FC<ExcelImportModalProps> = ({
  isOpen,
  onClose,
  activeCatalog,
  isAuthenticated,
  onRequestSignIn,
  onConfirmImport,
}) => {
  const [targetCatalog, setTargetCatalog] = useState<CatalogId>(activeCatalog);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<ParsedExcelPreview | null>(null);
  const [mapping, setMapping] = useState<ExcelColumnMapping | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setTargetCatalog(activeCatalog);
    }
  }, [isOpen, activeCatalog]);

  if (!isOpen) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg('');
    try {
      const parsed = await parseExcelFile(file);
      if (parsed.rows.length === 0) {
        setErrorMsg('La hoja seleccionada no contiene filas de datos.');
        return;
      }
      setSelectedFile(file);
      setPreview(parsed);
      setMapping(suggestColumnMapping(parsed.headers));
    } catch {
      setErrorMsg('No se pudo leer el archivo. Usa formato .xlsx, .xls o .csv válido.');
    }
  };

  const handleSheetChange = async (sheetName: string) => {
    if (!selectedFile || !preview) return;
    try {
      const { headers, rows } = await parseExcelSheet(selectedFile, sheetName);
      setPreview({ ...preview, activeSheet: sheetName, headers, rows });
      setMapping(suggestColumnMapping(headers));
      setErrorMsg('');
    } catch {
      setErrorMsg('Error al cambiar de pestaña en el archivo Excel.');
    }
  };

  const handleSave = async () => {
    if (!preview || !mapping) return;
    if (!isAuthenticated) {
      onRequestSignIn();
      return;
    }
    if (!mapping.reference && !mapping.name) {
      setErrorMsg('Asigna al menos la columna de Referencia o Nombre antes de importar.');
      return;
    }
    const mappedItems = mapRowsToTariffItems(preview.rows, mapping, targetCatalog, 'pending');
    if (mappedItems.length === 0) {
      setErrorMsg('No se encontraron artículos válidos con el mapeo seleccionado.');
      return;
    }
    setIsSaving(true);
    setErrorMsg('');
    try {
      await onConfirmImport(targetCatalog, preview.fileName, preview.activeSheet, mappedItems);
      setSelectedFile(null);
      setPreview(null);
      setMapping(null);
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Error al guardar la tarifa en la nube.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="excel-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-lg max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <FileSpreadsheet className="w-5 h-5 text-[#0369A1]" />
            <h2 id="excel-modal-title" className="text-base font-bold text-slate-900">
              Importar tarifa desde Excel (.xlsx, .xls, .csv)
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-500 hover:text-slate-900 rounded cursor-pointer"
            aria-label="Cerrar importador"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6">
          {/* Step 1: Catalog target + File upload */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Catálogo de destino (independiente)
              </label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setTargetCatalog('iris')}
                  className={`flex-1 py-2 px-3 text-xs font-semibold rounded border cursor-pointer ${
                    targetCatalog === 'iris'
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  Iris 2.0 (Salones)
                </button>
                <button
                  type="button"
                  onClick={() => setTargetCatalog('noa')}
                  className={`flex-1 py-2 px-3 text-xs font-semibold rounded border cursor-pointer ${
                    targetCatalog === 'noa'
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  Noa Rosamor (Dormitorios)
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Archivo de tarifa Excel
              </label>
              <label className="flex items-center justify-center gap-2 px-4 py-2 border border-dashed border-slate-400 rounded-md bg-slate-50 hover:bg-slate-100 cursor-pointer text-xs font-semibold text-slate-800">
                <Upload className="w-4 h-4 text-[#0369A1]" />
                <span>{preview ? preview.fileName : 'Seleccionar archivo .xlsx / .xls / .csv'}</span>
                <input
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {errorMsg && (
            <div className="p-3 bg-red-50 border border-red-200 rounded text-xs font-medium text-red-800">
              {errorMsg}
            </div>
          )}

          {preview && mapping && (
            <>
              {/* Sheet selector + Summary */}
              <div className="flex flex-wrap items-center justify-between gap-4 py-3 border-y border-slate-200 text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-700">Hoja Excel:</span>
                  <select
                    value={preview.activeSheet}
                    onChange={(e) => handleSheetChange(e.target.value)}
                    className="border border-slate-300 rounded px-2.5 py-1 text-xs bg-white"
                  >
                    {preview.sheetNames.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <span className="font-mono tabular-nums text-slate-600">
                  {preview.rows.length} filas detectadas · {preview.headers.length} columnas
                </span>
              </div>

              {/* Column mapping */}
              <div>
                <h3 className="text-xs font-bold text-slate-900 mb-3">
                  Asignación de columnas detectadas
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {MAPPING_FIELDS.map((field) => (
                    <div key={field.key}>
                      <label className="block text-xs font-medium text-slate-600 mb-1">
                        {field.label} {field.required ? '*' : ''}
                      </label>
                      <select
                        value={mapping[field.key]}
                        onChange={(e) =>
                          setMapping({ ...mapping, [field.key]: e.target.value })
                        }
                        className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs bg-white text-slate-900"
                      >
                        <option value="">-- No asignada --</option>
                        {preview.headers.map((h) => (
                          <option key={h} value={h}>
                            {h}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
              </div>

              {/* Preview table */}
              <div>
                <h3 className="text-xs font-bold text-slate-900 mb-2">
                  Vista previa de las primeras 4 filas
                </h3>
                <div className="overflow-x-auto border border-slate-200 rounded">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                      <tr>
                        <th className="px-3 py-2 font-semibold">Referencia</th>
                        <th className="px-3 py-2 font-semibold">Nombre</th>
                        <th className="px-3 py-2 font-semibold">Categoría</th>
                        <th className="px-3 py-2 font-semibold">Medidas</th>
                        <th className="px-3 py-2 font-semibold text-right">Puntos</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {preview.rows.slice(0, 4).map((row, idx) => (
                        <tr key={idx}>
                          <td className="px-3 py-2 font-mono text-slate-900">
                            {mapping.reference ? String(row[mapping.reference] ?? '') : '—'}
                          </td>
                          <td className="px-3 py-2 text-slate-800">
                            {mapping.name ? String(row[mapping.name] ?? '') : '—'}
                          </td>
                          <td className="px-3 py-2 text-slate-600">
                            {mapping.category ? String(row[mapping.category] ?? '') : 'Tarifa Excel'}
                          </td>
                          <td className="px-3 py-2 font-mono text-slate-600">
                            {mapping.dimensions ? String(row[mapping.dimensions] ?? '') : '—'}
                          </td>
                          <td className="px-3 py-2 font-mono tabular-nums text-right text-slate-900">
                            {mapping.points ? String(row[mapping.points] ?? '0') : '0'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>

        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-4">
          <p className="text-xs text-slate-600">
            {isAuthenticated
              ? 'Se guardará en tu nube privada bajo el catálogo elegido.'
              : 'Inicia sesión con Google para guardar tus tarifas Excel en la nube.'}
          </p>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={!preview || isSaving}
              onClick={handleSave}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#0369A1] rounded-md hover:bg-[#075985] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {isSaving ? 'Guardando en la nube...' : 'Guardar tarifa en catálogo'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
