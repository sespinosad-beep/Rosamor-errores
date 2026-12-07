import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, Image as ImageIcon, Maximize2, X, ZoomIn } from 'lucide-react';
import { getModulePdfDrawing, ModulePdfDrawing } from '../data/pdfDrawingBoxes';
import { CatalogId } from '../types/catalog';
import {
  renderFullCatalogPageImage,
  renderModuleDrawingCrop,
} from '../utils/pdfDrawingRenderer';

interface DrawingModalProps {
  drawing: ModulePdfDrawing;
  reference: string;
  itemName: string;
  initialCropUrl?: string | null;
  onClose: () => void;
}

const ModuleTechDrawingModal: React.FC<DrawingModalProps> = ({
  drawing,
  reference,
  itemName,
  initialCropUrl,
  onClose,
}) => {
  const [modalView, setModalView] = useState<'crop' | 'full'>('crop');
  const [modalCropUrl, setModalCropUrl] = useState<string | null>(initialCropUrl || null);
  const [fullPageUrl, setFullPageUrl] = useState<string | null>(null);
  const [modalLoading, setModalLoading] = useState<boolean>(false);

  useEffect(() => {
    let cancelled = false;
    if (modalView === 'crop') {
      setModalLoading(!modalCropUrl);
      renderModuleDrawingCrop(drawing, 2.8)
        .then((url) => {
          if (!cancelled) {
            setModalCropUrl(url);
            setModalLoading(false);
          }
        })
        .catch(() => {
          if (!cancelled) setModalLoading(false);
        });
    } else if (modalView === 'full' && !fullPageUrl) {
      setModalLoading(true);
      renderFullCatalogPageImage(drawing.pdfUrl, drawing.page, 1.55)
        .then((url) => {
          if (!cancelled) {
            setFullPageUrl(url);
            setModalLoading(false);
          }
        })
        .catch(() => {
          if (!cancelled) setModalLoading(false);
        });
    }
    return () => {
      cancelled = true;
    };
  }, [modalView, drawing, modalCropUrl, fullPageUrl]);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/75 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white border border-slate-300 rounded-lg max-w-5xl w-full max-h-[92vh] flex flex-col overflow-hidden shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-slate-50">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold px-2 py-0.5 bg-slate-900 text-white rounded">
                {reference}
              </span>
              <h3 className="text-sm font-bold text-slate-900">{itemName}</h3>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {drawing.catalogId === 'iris'
                ? 'Catálogo Técnico Iris 2.0'
                : 'Catálogo Técnico Noa Rosamor'}{' '}
              · Página {drawing.page}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center bg-slate-200 p-0.5 rounded-md">
              <button
                type="button"
                onClick={() => setModalView('crop')}
                className={`px-3 py-1 text-xs font-semibold rounded transition-colors cursor-pointer ${
                  modalView === 'crop'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Detalle módulo
              </button>
              <button
                type="button"
                onClick={() => setModalView('full')}
                className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded transition-colors cursor-pointer ${
                  modalView === 'full'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                Página completa ({drawing.page})
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-slate-500 hover:text-slate-900 bg-white border border-slate-300 rounded cursor-pointer"
              title="Cerrar"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto p-5 bg-slate-100 flex items-center justify-center">
          {modalLoading ? (
            <div className="py-16 text-xs font-medium text-slate-600">
              Renderizando página {drawing.page} en alta resolución...
            </div>
          ) : modalView === 'crop' ? (
            <img
              src={modalCropUrl || ''}
              alt={`Detalle técnico ${reference}`}
              className="max-h-[75vh] w-auto max-w-full object-contain bg-white p-3 rounded border border-slate-200 shadow-xs"
            />
          ) : fullPageUrl ? (
            <img
              src={fullPageUrl}
              alt={`Página ${drawing.page} del catálogo técnico`}
              className="max-w-full h-auto bg-white rounded border border-slate-200 shadow-xs"
            />
          ) : null}
        </div>
      </div>
    </div>
  );
};

interface ModuleTechDrawingProps {
  catalogId: CatalogId;
  reference: string;
  itemName: string;
  compactTrigger?: boolean;
}

export const ModuleTechDrawing: React.FC<ModuleTechDrawingProps> = ({
  catalogId,
  reference,
  itemName,
  compactTrigger = false,
}) => {
  const drawing = useMemo(
    () => getModulePdfDrawing(catalogId, reference),
    [catalogId, reference]
  );

  const [cropUrl, setCropUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState<boolean>(false);

  useEffect(() => {
    let cancelled = false;
    setErrorMsg(null);
    setModalOpen(false);

    if (!drawing || compactTrigger) {
      setCropUrl(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    renderModuleDrawingCrop(drawing, 2.2)
      .then((url) => {
        if (!cancelled) {
          setCropUrl(url);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setErrorMsg('No se pudo cargar el croquis del catálogo técnico.');
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [drawing, compactTrigger]);

  if (!drawing) {
    return null;
  }

  if (compactTrigger) {
    return (
      <>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0369A1] hover:text-[#075985] cursor-pointer mt-1"
        >
          <ImageIcon className="w-3 h-3" />
          Ver dibujo técnico (pág. {drawing.page})
        </button>
        {modalOpen && (
          <ModuleTechDrawingModal
            drawing={drawing}
            reference={reference}
            itemName={itemName}
            onClose={() => setModalOpen(false)}
          />
        )}
      </>
    );
  }

  return (
    <>
      <div className="border border-slate-200 rounded-md bg-slate-50/70 overflow-hidden">
        <div className="px-3.5 py-2 border-b border-slate-200 bg-white flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs">
            <ImageIcon className="w-3.5 h-3.5 text-[#0369A1]" />
            <span className="font-semibold text-slate-900">
              Imagen del técnico
            </span>
            <span className="font-mono text-[11px] text-slate-500">
              Pág. {drawing.page}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold text-[#0369A1] bg-white border border-slate-300 rounded hover:bg-slate-50 cursor-pointer"
          >
            <Maximize2 className="w-3 h-3" />
            Ampliar / Ver página
          </button>
        </div>

        <div className="p-3 bg-white flex items-center justify-center min-h-[140px]">
          {loading ? (
            <div className="w-full h-36 bg-slate-100 rounded animate-pulse flex items-center justify-center text-xs text-slate-500">
              Cargando dibujo técnico (Pág. {drawing.page})...
            </div>
          ) : errorMsg ? (
            <div className="text-xs text-slate-500 py-6 text-center">{errorMsg}</div>
          ) : cropUrl ? (
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="group relative w-full flex items-center justify-center cursor-zoom-in focus:outline-none"
              title="Haz clic para ampliar el dibujo o abrir la página completa del técnico"
            >
              <img
                src={cropUrl}
                alt={`Dibujo técnico ${reference} - ${itemName}`}
                className="max-h-52 w-auto max-w-full object-contain rounded"
              />
              <span className="opacity-0 group-hover:opacity-100 transition-opacity absolute bottom-1 right-1 inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold bg-slate-900/85 text-white rounded">
                <ZoomIn className="w-3 h-3" />
                Ampliar
              </span>
            </button>
          ) : null}
        </div>
      </div>

      {modalOpen && (
        <ModuleTechDrawingModal
          drawing={drawing}
          reference={reference}
          itemName={itemName}
          initialCropUrl={cropUrl}
          onClose={() => setModalOpen(false)}
        />
      )}
    </>
  );
};
