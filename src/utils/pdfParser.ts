import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { ParsedExcelPreview } from './excelParser';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

interface PdfToken {
  str: string;
  x: number;
  y: number;
}

interface PdfLine {
  y: number;
  tokens: PdfToken[];
}

function cleanStr(s: string): string {
  return String(s || '').replace(/\s+/g, ' ').trim();
}

function normalizeTitle(s: string): string {
  const cleaned = cleanStr(s);
  if (!cleaned) return '';
  const letters = cleaned.replace(/[^A-Za-zÁÉÍÓÚÑÜáéíóúñü]/g, '');
  const upper = cleaned.replace(/[^A-ZÁÉÍÓÚÑÜ]/g, '');
  if (letters.length > 4 && upper.length / letters.length > 0.75) {
    const lower = cleaned.toLowerCase();
    return lower.charAt(0).toUpperCase() + lower.slice(1);
  }
  return cleaned;
}

function groupIntoLines(tokens: PdfToken[], yTol = 4.5): PdfLine[] {
  const sorted = [...tokens].sort((a, b) => b.y - a.y || a.x - b.x);
  const lines: PdfLine[] = [];
  for (const t of sorted) {
    let line = lines.find((l) => Math.abs(l.y - t.y) <= yTol);
    if (!line) {
      line = { y: t.y, tokens: [] };
      lines.push(line);
    }
    line.tokens.push(t);
  }
  lines.forEach((l) => l.tokens.sort((a, b) => a.x - b.x));
  return lines;
}

function extractDims(text: string): string {
  const m = text.match(
    /(\d{2,3}(?:[.,]\d)?\s*[xX×]\s*\d{2,3}(?:[.,]\d)?(?:\s*[xX×]\s*\d{2,3}(?:[.,]\d)?)?)/
  );
  if (m) return `${m[1].replace(/[xX×]/g, ' x ').replace(/\s+/g, ' ').trim()} cm`;
  return '';
}

// Matches IR1001, N5000, or standard alphanumeric furniture reference codes
const SPECIFIC_REF_RE = /^(?:IR\s?\d{3,4}[A-Z]?|N\s?\d{4}[A-Z]?)$/i;
const GENERIC_REF_RE = /\b(?:IR\s?\d{3,4}[A-Z]?|N\s?\d{4}[A-Z]?|[A-Z]{1,4}[-]?\d{3,5}[A-Z]?)\b/gi;

interface ExtractedPdfRow {
  Referencia: string;
  Nombre: string;
  Categoría: string;
  Medidas: string;
  Puntos: number;
  'Precio (€)': string;
  Suplementos: string;
  Accesorios: string;
  Notas: string;
}

function upsertPdfRow(map: Map<string, ExtractedPdfRow>, row: ExtractedPdfRow) {
  const key = row.Referencia.toUpperCase();
  const existing = map.get(key);
  if (!existing || (row.Puntos > 0 && existing.Puntos === 0)) {
    map.set(key, row);
  } else if (existing && row.Puntos > 0 && existing.Nombre.length < row.Nombre.length && existing.Nombre.startsWith('Artículo ')) {
    map.set(key, row);
  }
}

export async function parsePdfTariffFile(file: File): Promise<ParsedExcelPreview> {
  const buffer = await file.arrayBuffer();
  const doc = await pdfjsLib.getDocument({ data: new Uint8Array(buffer), verbosity: 0 }).promise;
  const rowsByRef = new Map<string, ExtractedPdfRow>();
  let currentCategory = 'Tarifa PDF importada';

  for (let p = 1; p <= doc.numPages; p++) {
    const page = await doc.getPage(p);
    const tc = await page.getTextContent();
    const tokens: PdfToken[] = [];

    for (const item of tc.items) {
      if (!('str' in item) || !item.str || !item.str.trim()) continue;
      const transform = item.transform;
      tokens.push({
        str: cleanStr(item.str),
        x: Number(transform[4] || 0),
        y: Number(transform[5] || 0),
      });
    }

    if (tokens.length === 0) continue;

    // Detect if two-column spread (like Noa 1190px width)
    const maxX = tokens.reduce((m, t) => Math.max(m, t.x), 0);
    const hasTwoColumns = maxX > 650;
    const halves = hasTwoColumns
      ? [
          { minX: 0, tokens: tokens.filter((t) => t.x < 595) },
          { minX: 595, tokens: tokens.filter((t) => t.x >= 595) },
        ]
      : [{ minX: 0, tokens }];

    for (const half of halves) {
      const hTokens = half.tokens;
      if (hTokens.length === 0) continue;
      const lines = groupIntoLines(hTokens, 4.5);

      // Update section category from top banner if present
      const topBanner = lines
        .filter(
          (l) =>
            l.y >= 760 &&
            l.y <= 812 &&
            !l.tokens.some((t) => /^(IRIS|2\.0|Dormitorios|NOA|PÁG CATÁLOGO)$/i.test(t.str))
        )
        .map((l) => l.tokens.map((t) => t.str).join(' '))
        .join(' ');
      if (cleanStr(topBanner).length > 3 && !/^\d+$/.test(cleanStr(topBanner))) {
        currentCategory = normalizeTitle(topBanner).slice(0, 115);
      }

      const irOrNRefs = hTokens.filter((t) => SPECIFIC_REF_RE.test(t.str));

      if (irOrNRefs.length > 0) {
        const refLines = groupIntoLines(irOrNRefs, 5);
        const maxRefsOnLine = refLines.reduce((m, l) => Math.max(m, l.tokens.length), 0);
        const isIrisPage = irOrNRefs.some((t) => /^IR/i.test(t.str));

        if (isIrisPage) {
          const catHeightMatch = currentCategory.match(/altura\s+(\d+(?:\s*y\s*\d+)?)\s*cm/i);
          const catDepthMatch = currentCategory.match(/fondo\s+(\d+(?:\s*y\s*\d+)?)\s*cm/i);

          for (const rRow of refLines) {
            const rowY = rRow.y;
            const refsInRow = rRow.tokens;
            const sameLineOther = hTokens.filter(
              (t) => Math.abs(t.y - rowY) <= 7 && !SPECIFIC_REF_RE.test(t.str)
            );
            const isVerticalList =
              refsInRow.length === 1 &&
              sameLineOther.some(
                (t) =>
                  /^\d{1,4}$/.test(t.str) ||
                  /\d+\s*cm/i.test(t.str) ||
                  /\d+x\d+/i.test(t.str) ||
                  /^\(/.test(t.str) ||
                  /PATAS|COSTADO|ESTANTES/i.test(t.str)
              );

            if (isVerticalList) {
              const refTok = refsInRow[0];
              const ref = refTok.str.replace(/\s+/g, '').toUpperCase();
              const headingsAbove = lines.filter(
                (l) =>
                  l.y > rowY + 8 &&
                  l.y < rowY + 320 &&
                  l.y < 785 &&
                  !l.tokens.some((t) => SPECIFIC_REF_RE.test(t.str))
              );
              let title = '';
              for (let hi = headingsAbove.length - 1; hi >= 0; hi--) {
                const cand =
                  headingsAbove[hi].tokens.filter((t) => t.x < 350).map((t) => t.str).join(' ') ||
                  headingsAbove[hi].tokens.map((t) => t.str).join(' ');
                if (
                  cand.length >= 4 &&
                  !/^(REF\.?|PUNTOS|ANCHO|ANCHOS|DIMENSIO|NES|INCREMENTO|BARRA DE LED|EN SUELO|\(|COLOR|ESPECIFICAR|NO REQUIERE|Ø|DESCRIPCIÓN|1:|2:|3:|4:)/i.test(
                    cand
                  ) &&
                  !/^\d+(\s+\d+)*$/.test(cand)
                ) {
                  title = cand;
                  break;
                }
              }

              const rowWindow = hTokens.filter((t) => Math.abs(t.y - rowY) <= 14 && t !== refTok);
              const leftDesc = rowWindow
                .filter((t) => t.x < refTok.x - 10 && t.x > 180)
                .map((t) => t.str)
                .join(' ');
              const rightTokens = rowWindow
                .filter((t) => t.x > refTok.x + 15)
                .sort((a, b) => b.y - a.y || a.x - b.x);
              const rightDesc = rightTokens
                .filter((t) => !/^\d{1,4}$/.test(t.str))
                .map((t) => t.str)
                .join(' ');
              const nums = rightTokens.filter((t) => /^\d{1,4}$/.test(t.str)).sort((a, b) => a.x - b.x);
              let pts = 0;
              if (nums.length === 1) {
                pts = Number(nums[0].str);
              } else if (nums.length >= 2) {
                const headerLine = lines.find(
                  (l) => l.y > rowY && l.y < rowY + 180 && l.tokens.some((t) => /PUNTOS/i.test(t.str))
                );
                const ptsHeader = headerLine?.tokens.find((t) => /PUNTOS/i.test(t.str));
                if (ptsHeader) {
                  const closest = [...nums].sort(
                    (a, b) => Math.abs(a.x - ptsHeader.x) - Math.abs(b.x - ptsHeader.x)
                  )[0];
                  pts = Number(closest.str);
                } else {
                  pts = Number(nums[nums.length - 1].str);
                }
              }

              upsertPdfRow(rowsByRef, {
                Referencia: ref,
                Nombre: cleanStr([normalizeTitle(title || currentCategory), leftDesc || rightDesc].filter(Boolean).join(' · ')).slice(0, 175),
                Categoría: currentCategory,
                Medidas: extractDims(rightDesc) || (nums.length >= 2 ? `${nums[0].str} cm` : ''),
                Puntos: pts,
                'Precio (€)': '',
                Suplementos: nums.length >= 3 ? `LED opcional +${nums[nums.length - 1].str} pts` : '',
                Accesorios: '',
                Notas: `Importado de PDF (pág. ${p})`,
              });
            } else {
              // Horizontal matrix (IR1001..IR1504)
              const titleCandidates = lines.filter((l) => {
                if (l.y <= rowY + 8 || l.y > rowY + 58 || l.y >= 785) return false;
                const leftTxt = cleanStr(l.tokens.filter((t) => t.x < 330).map((t) => t.str).join(' '));
                return leftTxt.length >= 4 && !/^(ANCHOS|APOYO|REF\.?|SIN APOYO|PATA|Z[ÓO]CALO|BASE|COLGADO|1:|2:|3:|4:)/i.test(leftTxt);
              });
              const blockTitle =
                titleCandidates.length > 0
                  ? cleanStr(titleCandidates[titleCandidates.length - 1].tokens.filter((t) => t.x < 330).map((t) => t.str).join(' '))
                  : '';

              const anchosLine = lines.find(
                (l) => l.y > rowY + 4 && l.y <= rowY + 32 && l.tokens.filter((t) => /^\d{2,3}$/.test(t.str)).length >= 2
              );
              const widthTokens = anchosLine ? anchosLine.tokens.filter((t) => /^\d{2,3}$/.test(t.str)) : [];

              const belowLines = lines.filter((l) => l.y < rowY - 4 && l.y >= rowY - 200);
              const effectiveBelow: PdfLine[] = [];
              for (const bl of belowLines) {
                const txt = bl.tokens.map((t) => t.str).join(' ');
                if (bl.tokens.some((t) => SPECIFIC_REF_RE.test(t.str))) break;
                if (/^(COLORES BASE|ESPECIFICAR ABERTURA|EL CASCO)/i.test(txt)) break;
                effectiveBelow.push(bl);
              }

              for (const rt of refsInRow) {
                const ref = rt.str.replace(/\s+/g, '').toUpperCase();
                const centerX = rt.x + 15;
                let widthCm = '';
                if (widthTokens.length > 0) {
                  const nw = [...widthTokens].sort((a, b) => Math.abs(a.x + 8 - centerX) - Math.abs(b.x + 8 - centerX))[0];
                  if (Math.abs(nw.x + 8 - centerX) <= 24) widthCm = nw.str;
                }

                let basePts = 0;
                const supportParts: string[] = [];
                const surcharges: string[] = [];

                for (const bl of effectiveBelow) {
                  const labelTxt = bl.tokens.filter((t) => t.x < 310).map((t) => t.str).join(' ');
                  const valTxt = bl.tokens.filter((t) => t.x >= 310 && Math.abs(t.x + 8 - centerX) <= 22).map((t) => t.str).join(' ');
                  if (!valTxt) continue;
                  if (/SIN APOYO|PUNTOS/i.test(labelTxt) || (!labelTxt && basePts === 0 && /^\d{2,4}$/.test(valTxt))) {
                    const num = Number(valTxt.match(/\d+/)?.[0] || 0);
                    if (num > 0 && basePts === 0) basePts = num;
                    if (/SIN APOYO/i.test(labelTxt)) supportParts.push(`Sin apoyo: ${valTxt}`);
                  } else if (/PATA REGUL/i.test(labelTxt)) {
                    supportParts.push(`Pata reg.+2: ${valTxt}`);
                    if (basePts === 0 && /^\d+$/.test(valTxt)) basePts = Number(valTxt);
                  } else if (/Z[ÓO]CALO/i.test(labelTxt)) {
                    supportParts.push(`Zócalo+8: ${valTxt}`);
                    if (basePts === 0 && /^\d+$/.test(valTxt)) basePts = Number(valTxt);
                  } else if (/^BASE/i.test(labelTxt)) {
                    supportParts.push(`Base+6: ${valTxt}`);
                  } else if (/COLGADO/i.test(labelTxt)) {
                    supportParts.push(/^X$/i.test(valTxt) ? 'Colgado: NO (X)' : `Colgado: ${valTxt}`);
                  } else if (/INCREMENTO|RAYADO|TIRADOR|PUERTA|LED/i.test(labelTxt)) {
                    surcharges.push(`${normalizeTitle(labelTxt)}: +${valTxt} pts`);
                  }
                }

                const hText = catHeightMatch ? catHeightMatch[1].replace(/\s*y\s*/i, '/') : '';
                const dText = catDepthMatch ? catDepthMatch[1].replace(/\s*y\s*/i, '/') : '';
                const dims = [widthCm, hText, dText].filter(Boolean).join(' x ') + (widthCm || hText ? ' cm' : '');

                upsertPdfRow(rowsByRef, {
                  Referencia: ref,
                  Nombre: cleanStr(`${normalizeTitle(blockTitle || currentCategory)}${widthCm ? ` · Ancho ${widthCm} cm` : ''}`).slice(0, 175),
                  Categoría: currentCategory,
                  Medidas: dims,
                  Puntos: basePts,
                  'Precio (€)': '',
                  Suplementos: surcharges.slice(0, 3).join(' · '),
                  Accesorios: supportParts.join(' · '),
                  Notas: `Importado de PDF (pág. ${p})`,
                });
              }
            }
          }
        } else if (maxRefsOnLine >= 3) {
          // Matrix layout (e.g. Noa wardrobes)
          const altoLine = lines.find((l) => l.tokens.filter((t) => /^(220|240|260|180|200|210|230)$/.test(t.str)).length >= 3);
          const heightCols = altoLine
            ? altoLine.tokens.filter((t) => /^(220|240|260|180|200|210|230)$/.test(t.str)).sort((a, b) => a.x - b.x)
            : [];
          const styleLine = altoLine
            ? lines.find((l) => l.y > altoLine.y + 4 && l.y <= altoLine.y + 30 && l.tokens.length >= 2)
            : null;
          const styleTokens = styleLine ? styleLine.tokens.sort((a, b) => a.x - b.x) : [];

          for (const rRow of refLines) {
            const rowY = rRow.y;
            const widthLabel = hTokens
              .filter((t) => t.x < half.minX + 115 && Math.abs(t.y - (rowY - 12)) <= 22 && /^\d{2,3}(\s*\([\d+]+\))?/.test(t.str) && !/^(ALTO|ANCHO|FONDO)/i.test(t.str))
              .map((t) => t.str)
              .join(' ');
            const ptsTokens = hTokens.filter((t) => t.y < rowY - 4 && t.y >= rowY - 32 && /^\d{2,4}$/.test(t.str));

            for (const rt of rRow.tokens) {
              const ref = rt.str.replace(/\s+/g, '').toUpperCase();
              const centerX = rt.x + 12;
              let hVal = '';
              if (heightCols.length > 0) {
                const nh = [...heightCols].sort((a, b) => Math.abs(a.x + 8 - centerX) - Math.abs(b.x + 8 - centerX))[0];
                if (Math.abs(nh.x + 8 - centerX) <= 22) hVal = nh.str;
              }
              let styleVal = '';
              if (styleTokens.length > 0) {
                const stCand = styleTokens.filter((st) => st.x <= centerX + 25);
                if (stCand.length > 0) styleVal = stCand[stCand.length - 1].str;
              }
              let pts = 0;
              if (ptsTokens.length > 0) {
                const np = [...ptsTokens].sort((a, b) => Math.abs(a.x + 8 - centerX) - Math.abs(b.x + 8 - centerX))[0];
                if (Math.abs(np.x + 8 - centerX) <= 20) pts = Number(np.str);
              }
              upsertPdfRow(rowsByRef, {
                Referencia: ref,
                Nombre: cleanStr(`${currentCategory}${styleVal ? ` · ${normalizeTitle(styleVal)}` : ''}${widthLabel ? ` · ${widthLabel}` : ''}${hVal ? ` x ${hVal} cm` : ''}`).slice(0, 175),
                Categoría: currentCategory,
                Medidas: [widthLabel, hVal ? `${hVal} cm` : ''].filter(Boolean).join(' x '),
                Puntos: pts,
                'Precio (€)': '',
                Suplementos: '',
                Accesorios: '',
                Notas: `Importado de PDF (pág. ${p})`,
              });
            }
          }
        } else {
          // List layout (Ref | Descripción | Puntos)
          const sortedRefs = [...irOrNRefs].sort((a, b) => b.y - a.y);
          for (let ri = 0; ri < sortedRefs.length; ri++) {
            const rt = sortedRefs[ri];
            const ref = rt.str.replace(/\s+/g, '').toUpperCase();
            const prevY = ri > 0 ? sortedRefs[ri - 1].y : rt.y + 20;
            const nextY = ri + 1 < sortedRefs.length ? sortedRefs[ri + 1].y : rt.y - 20;
            const upperB = Math.min(rt.y + 8, (rt.y + prevY) / 2);
            const lowerB = Math.max(rt.y - 10, (rt.y + nextY) / 2);

            const rowToks = hTokens.filter((t) => t !== rt && t.y <= upperB && t.y >= lowerB);
            const desc = cleanStr(
              rowToks
                .filter((t) => t.x > rt.x + 15 && t.x < half.minX + 468 && !/^(TOTAL|P[ÁA]G)/i.test(t.str))
                .sort((a, b) => b.y - a.y || a.x - b.x)
                .map((t) => t.str)
                .join(' ')
            );
            const rightNums = rowToks
              .filter((t) => Math.abs(t.y - rt.y) <= 7 && t.x >= half.minX + 465 && /^\d{1,4}$/.test(t.str))
              .sort((a, b) => a.x - b.x);
            const pts = rightNums.length > 0 ? Number(rightNums[rightNums.length - 1].str) : 0;

            upsertPdfRow(rowsByRef, {
              Referencia: ref,
              Nombre: (desc || `${currentCategory} (${ref})`).slice(0, 175),
              Categoría: currentCategory,
              Medidas: extractDims(desc),
              Puntos: pts,
              'Precio (€)': '',
              Suplementos: '',
              Accesorios: '',
              Notas: `Importado de PDF (pág. ${p})`,
            });
          }
        }
      } else {
        // Generic PDF fallback: scan every line for generic reference codes + description + numeric points/price
        for (const line of lines) {
          const lineText = line.tokens.map((t) => t.str).join(' ');
          const matches = lineText.match(GENERIC_REF_RE);
          if (!matches) continue;
          for (const rawCode of matches) {
            const code = rawCode.replace(/\s+/g, '').toUpperCase();
            if (/^\d+$/.test(code)) continue;
            const stripped = cleanStr(lineText.replace(rawCode, ' '));
            const numMatches = stripped.match(/\b\d{1,5}(?:[.,]\d{1,2})?\b/g) || [];
            const lastNum = numMatches.length > 0 ? Number(numMatches[numMatches.length - 1].replace(',', '.')) : 0;
            const hasEuro = /€|eur/i.test(lineText);

            upsertPdfRow(rowsByRef, {
              Referencia: code,
              Nombre: (stripped || `Artículo ${code}`).slice(0, 175),
              Categoría: currentCategory,
              Medidas: extractDims(stripped),
              Puntos: !hasEuro && Number.isFinite(lastNum) ? Math.round(lastNum) : 0,
              'Precio (€)': hasEuro && Number.isFinite(lastNum) ? String(lastNum) : '',
              Suplementos: '',
              Accesorios: '',
              Notas: `Importado de PDF (pág. ${p})`,
            });
          }
        }
      }
    }
  }

  const rows = Array.from(rowsByRef.values()).sort((a, b) =>
    a.Referencia.localeCompare(b.Referencia, 'es')
  ) as unknown as Record<string, unknown>[];

  return {
    fileName: file.name,
    fileType: 'pdf',
    sheetNames: [`PDF completo (${doc.numPages} páginas)`],
    activeSheet: `PDF completo (${doc.numPages} páginas)`,
    headers: [
      'Referencia',
      'Nombre',
      'Categoría',
      'Medidas',
      'Puntos',
      'Precio (€)',
      'Suplementos',
      'Accesorios',
      'Notas',
    ],
    rows,
    pageCount: doc.numPages,
  };
}
