import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import { ModulePdfDrawing } from '../data/pdfDrawingBoxes';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

const docCache = new Map<string, Promise<PDFDocumentProxy>>();
const renderedPageCache = new Map<string, Promise<HTMLCanvasElement>>();
const cropDataUrlCache = new Map<string, string>();
const MAX_PAGE_CACHE = 8;
const MAX_CROP_CACHE = 240;

function getCachedPdfDocument(pdfUrl: string): Promise<PDFDocumentProxy> {
  const existing = docCache.get(pdfUrl);
  if (existing) return existing;
  const promise = pdfjsLib
    .getDocument({
      url: pdfUrl,
      verbosity: 0,
    })
    .promise.catch((err) => {
      docCache.delete(pdfUrl);
      throw err;
    });
  docCache.set(pdfUrl, promise);
  return promise;
}

function getRenderedPageCanvas(
  pdfUrl: string,
  pageNumber: number,
  scale: number
): Promise<HTMLCanvasElement> {
  const key = `${pdfUrl}::p${pageNumber}::s${scale.toFixed(2)}`;
  const cached = renderedPageCache.get(key);
  if (cached) {
    // Refresh LRU order
    renderedPageCache.delete(key);
    renderedPageCache.set(key, cached);
    return cached;
  }

  const promise = (async () => {
    const doc = await getCachedPdfDocument(pdfUrl);
    const page = await doc.getPage(pageNumber);
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.ceil(viewport.width));
    canvas.height = Math.max(1, Math.ceil(viewport.height));
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('No se pudo inicializar el lienzo 2D para renderizar el catálogo.');
    }
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    await page.render({
      canvas,
      canvasContext: ctx,
      viewport,
    }).promise;

    return canvas;
  })().catch((err) => {
    renderedPageCache.delete(key);
    throw err;
  });

  renderedPageCache.set(key, promise);
  if (renderedPageCache.size > MAX_PAGE_CACHE) {
    const oldestKey = renderedPageCache.keys().next().value;
    if (oldestKey) renderedPageCache.delete(oldestKey);
  }
  return promise;
}

export async function renderModuleDrawingCrop(
  drawing: ModulePdfDrawing,
  scale = 2.2
): Promise<string> {
  const cacheKey = `crop::${drawing.catalogId}::${drawing.page}::${drawing.x},${drawing.y},${drawing.w},${drawing.h}::s${scale.toFixed(2)}`;
  const existing = cropDataUrlCache.get(cacheKey);
  if (existing) {
    cropDataUrlCache.delete(cacheKey);
    cropDataUrlCache.set(cacheKey, existing);
    return existing;
  }

  const doc = await getCachedPdfDocument(drawing.pdfUrl);
  const page = await doc.getPage(drawing.page);
  const viewport = page.getViewport({ scale });
  const pageCanvas = await getRenderedPageCanvas(drawing.pdfUrl, drawing.page, scale);

  const [vx1, vy1] = viewport.convertToViewportPoint(drawing.x, drawing.y);
  const [vx2, vy2] = viewport.convertToViewportPoint(
    drawing.x + drawing.w,
    drawing.y + drawing.h
  );

  const sx = Math.max(0, Math.floor(Math.min(vx1, vx2)));
  const sy = Math.max(0, Math.floor(Math.min(vy1, vy2)));
  const ex = Math.min(pageCanvas.width, Math.ceil(Math.max(vx1, vx2)));
  const ey = Math.min(pageCanvas.height, Math.ceil(Math.max(vy1, vy2)));
  const sw = Math.max(1, ex - sx);
  const sh = Math.max(1, ey - sy);

  const outCanvas = document.createElement('canvas');
  outCanvas.width = sw;
  outCanvas.height = sh;
  const outCtx = outCanvas.getContext('2d');
  if (!outCtx) {
    throw new Error('No se pudo crear el recorte de la imagen técnica.');
  }
  outCtx.fillStyle = '#ffffff';
  outCtx.fillRect(0, 0, sw, sh);
  outCtx.drawImage(pageCanvas, sx, sy, sw, sh, 0, 0, sw, sh);

  const dataUrl = outCanvas.toDataURL('image/png');
  cropDataUrlCache.set(cacheKey, dataUrl);
  if (cropDataUrlCache.size > MAX_CROP_CACHE) {
    const oldest = cropDataUrlCache.keys().next().value;
    if (oldest) cropDataUrlCache.delete(oldest);
  }
  return dataUrl;
}

export async function renderFullCatalogPageImage(
  pdfUrl: string,
  pageNumber: number,
  scale = 1.6
): Promise<string> {
  const cacheKey = `full::${pdfUrl}::${pageNumber}::s${scale.toFixed(2)}`;
  const existing = cropDataUrlCache.get(cacheKey);
  if (existing) return existing;

  const pageCanvas = await getRenderedPageCanvas(pdfUrl, pageNumber, scale);
  const dataUrl = pageCanvas.toDataURL('image/png');
  cropDataUrlCache.set(cacheKey, dataUrl);
  if (cropDataUrlCache.size > MAX_CROP_CACHE) {
    const oldest = cropDataUrlCache.keys().next().value;
    if (oldest) cropDataUrlCache.delete(oldest);
  }
  return dataUrl;
}
