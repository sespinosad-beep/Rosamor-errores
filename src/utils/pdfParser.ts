import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { ParsedExcelPreview } from './excelParser';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

interface PdfToken {
  str: string;
  x: number;
  y: number;
  w: number;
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

function smartJoinTokens(tokens: PdfToken[]): string {
  const parts: string[] = [];
  for (const tok of tokens) {
    const s = tok.str;
    if (parts.length > 0 && parts[parts.length - 1].endsWith('-')) {
      if (
        /^[A-Za-zÁÉÍÓÚÑÜáéíóúñü-]+$/.test(parts[parts.length - 1]) &&
        /^[A-Za-zÁÉÍÓÚÑÜáéíóúñü]+/.test(s)
      ) {
        parts[parts.length - 1] = parts[parts.length - 1].slice(0, -1) + s;
        continue;
      }
    }
    parts.push(s);
  }
  return cleanStr(parts.join(' '));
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
  } else if (
    existing &&
    row.Puntos > 0 &&
    existing.Nombre.length < row.Nombre.length &&
    existing.Nombre.startsWith('Artículo ')
  ) {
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
        w: Number(item.width || 0),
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

      const irOrNRefs = hTokens.filter((t) => SPECIFIC_REF_RE.test(t.str));
      const isIrisPage = irOrNRefs.some((t) => /^IR/i.test(t.str));

      // Update section category from top banner if present
      const bannerMinY = isIrisPage ? 780 : 760;
      const bannerMaxY = isIrisPage ? 812 : 800;
      const topBanner = lines
        .filter(
          (l) =>
            l.y >= bannerMinY &&
            l.y <= bannerMaxY &&
            !l.tokens.some((t) => /^(IRIS|2\.0|Dormitorios|NOA|PÁG CATÁLOGO|PÁG|ARMARIOS\s*\d)$/i.test(t.str))
        )
        .map((l) => l.tokens.map((t) => t.str).join(' '))
        .join(' ');
      if (cleanStr(topBanner).length > 3 && !/^\d+$/.test(cleanStr(topBanner))) {
        currentCategory = normalizeTitle(topBanner).slice(0, 115);
      }

      if (irOrNRefs.length > 0) {
        const refLines = groupIntoLines(irOrNRefs, 5);
        const maxRefsOnLine = refLines.reduce((m, l) => Math.max(m, l.tokens.length), 0);

        if (isIrisPage) {
          const inlineBanners = lines.filter((l) => {
            if (l.y >= 780 || l.y < 100) return false;
            if (l.tokens.length !== 1) return false;
            return /^REVESTIMIENTOS PARA|^SUPLEMENTOS TV|^PIEZAS AUXILIARES|^SISTEMAS DE APOYO|^ESTANTES$/i.test(
              l.tokens[0].str
            );
          });

          for (let rIdx = 0; rIdx < refLines.length; rIdx++) {
            const rRow = refLines[rIdx];
            const rowY = rRow.y;
            const refsInRow = rRow.tokens;

            const activeBanner = inlineBanners.filter((b) => b.y > rowY).sort((a, b) => a.y - b.y)[0];
            const effCategory = activeBanner ? normalizeTitle(activeBanner.tokens[0].str) : currentCategory;
            const catHeightMatch = effCategory.match(/altura\s+(\d+(?:\s*y\s*\d+)?)\s*cm/i);
            const catDepthMatch = effCategory.match(/fondo\s+(\d+(?:\s*y\s*\d+)?)\s*cm/i);

            const sameLineOther = hTokens.filter(
              (t) => Math.abs(t.y - rowY) <= 7 && !SPECIFIC_REF_RE.test(t.str)
            );
            const isVerticalList =
              refsInRow.length === 1 &&
              sameLineOther.some(
                (t) =>
                  /^\d{1,4}$/.test(t.str) ||
                  /\d+\s*cm/i.test(t.str) ||
                  /\d+[xX×]\d+/i.test(t.str) ||
                  /^\(/.test(t.str) ||
                  /PATAS|COSTADO|ESTANTES/i.test(t.str)
              );

            if (isVerticalList) {
              const refTok = refsInRow[0];
              const ref = refTok.str.replace(/\s+/g, '').toUpperCase();

              const headingLinesAbove = lines.filter((l) => {
                if (l.y <= rowY + 8 || l.y > rowY + 340 || l.y >= 788) return false;
                if (l.tokens.some((t) => SPECIFIC_REF_RE.test(t.str))) return false;
                const leftOnly = l.tokens.filter((t) => t.x < 285);
                if (leftOnly.length === 0) return false;
                const txt = smartJoinTokens(leftOnly);
                if (txt.length < 3) return false;
                if (
                  /^(REF\.?|PUNTOS|ANCHO|ANCHOS|ALTO|ALTOS|DIMENSIO|NES|INCREMENTO|BARRA DE LED|EN SUELO|\(|COLOR|ESPECIFICAR|NO REQUIERE|Ø|DESCRIPCIÓN|1:|2:|3:|4:|PATA REGUL|PATA MET[ÁA]LICA|Z[ÓO]CALO|BASE\s*\+|COLGADO|BANCADA\s*\+|EL CASCO|SOLO EN|PUEDEN|ESTE M[ÓO]DULO|TAPA|\*)/i.test(
                    txt
                  )
                ) {
                  return false;
                }
                if (/^\d+(\s+\d+)*$/.test(txt)) return false;
                return true;
              });

              const titleParts: string[] = [];
              if (headingLinesAbove.length > 0) {
                let idx = headingLinesAbove.length - 1;
                titleParts.unshift(smartJoinTokens(headingLinesAbove[idx].tokens.filter((t) => t.x < 285)));
                while (idx > 0 && headingLinesAbove[idx - 1].y - headingLinesAbove[idx].y <= 22) {
                  idx--;
                  titleParts.unshift(smartJoinTokens(headingLinesAbove[idx].tokens.filter((t) => t.x < 285)));
                }
              }
              const title = cleanStr(titleParts.join(' '));

              const prevRefY = rIdx > 0 ? refLines[rIdx - 1].y : rowY + 36;
              const nextRefY = rIdx + 1 < refLines.length ? refLines[rIdx + 1].y : rowY - 36;
              const upperRowY = Math.min(rowY + 14, (rowY + prevRefY) / 2 + 1);
              const lowerRowY = Math.max(rowY - 14, (rowY + nextRefY) / 2 - 1);

              const rowWindow = hTokens.filter(
                (t) => t.y <= upperRowY && t.y >= lowerRowY && t !== refTok && t.x >= 290
              );
              const rightTokens = rowWindow
                .filter((t) => t.x > refTok.x + 15)
                .sort((a, b) => b.y - a.y || a.x - b.x);

              const headerYMin = rowY + 8;
              const headerYMax = rowY + 320;
              const ptsHeader = hTokens
                .filter((t) => t.y > headerYMin && t.y < headerYMax && /^PUNTOS$/i.test(t.str))
                .sort((a, b) => a.y - b.y)[0];
              const ledHeader = hTokens
                .filter((t) => t.y > headerYMin && t.y < headerYMax && /BARRA DE LED|INCREMENTO/i.test(t.str))
                .sort((a, b) => a.y - b.y)[0];

              const nums = rightTokens.filter((t) => /^\d{1,4}$/.test(t.str)).sort((a, b) => a.x - b.x);
              let pts = 0;
              let ptsTok: PdfToken | null = null;
              if (ptsHeader && nums.length > 0) {
                ptsTok = [...nums].sort((a, b) => Math.abs(a.x - ptsHeader.x) - Math.abs(b.x - ptsHeader.x))[0];
                if (Math.abs(ptsTok.x - ptsHeader.x) <= 38) pts = Number(ptsTok.str);
              }
              if (pts === 0 && nums.length > 0) {
                ptsTok = nums[nums.length - 1];
                pts = Number(ptsTok.str);
              }

              let ledPts = 0;
              if (ledHeader) {
                const ledCand = nums.find((n) => n !== ptsTok && n.x >= ledHeader.x - 15);
                if (ledCand) ledPts = Number(ledCand.str);
              }

              const descTokens = rightTokens.filter(
                (t) => t !== ptsTok && (!ptsHeader || t.x < ptsHeader.x - 18)
              );
              const descText = cleanStr(descTokens.map((t) => t.str).join(' '));
              const revDims = extractDims(descText);
              const dimNum = descTokens.find((t) => /^\d{2,3}$/.test(t.str))?.str;
              const cmMatch = descText.match(/(\d{2,3})\s*cm\.?/i);
              const dimLabel = revDims || (cmMatch ? `${cmMatch[1]} cm` : dimNum ? `${dimNum} cm` : '');

              const normTitle = normalizeTitle(title || effCategory);
              const namePart = descText ? `${normTitle} · ${descText}` : normTitle;

              const isRev = /REVESTIMIENTO/i.test(title) || /REVESTIMIENTO/i.test(effCategory);
              const revHeight =
                effCategory.match(/altura\s+(\d+)/i)?.[1] ||
                (isRev && p === 129
                  ? rowY > 180
                    ? '34'
                    : '49'
                  : isRev && p === 130
                    ? rowY > 380
                      ? '34'
                      : '49'
                    : isRev && p === 131
                      ? rowY > 380
                        ? '39'
                        : '54'
                      : '');

              upsertPdfRow(rowsByRef, {
                Referencia: ref,
                Nombre: cleanStr(namePart).slice(0, 175),
                Categoría: effCategory,
                Medidas:
                  revDims ||
                  (isRev && dimLabel && revHeight
                    ? `${dimLabel.replace(' cm', '')} x ${revHeight} x 46 cm`
                    : dimLabel),
                Puntos: pts,
                'Precio (€)': '',
                Suplementos: ledPts > 0 ? `Incremento barra de LED: +${ledPts} pts` : '',
                Accesorios: '',
                Notas: `Catálogo técnico Iris 2.0 (pág. ${p}).`,
              });
            } else {
              // Horizontal matrix (IR1001..IR1504)
              const prevRefY = rIdx > 0 ? refLines[rIdx - 1].y : rowY + 90;
              const upperTitleY = Math.min(rowY + 62, prevRefY - 4, 785);
              const titleCandidates = lines.filter((l) => {
                if (l.y <= rowY + 8 || l.y > upperTitleY) return false;
                if (l.tokens.some((t) => SPECIFIC_REF_RE.test(t.str))) return false;
                const leftTxt = cleanStr(l.tokens.filter((t) => t.x < 248).map((t) => t.str).join(' '));
                return (
                  leftTxt.length >= 3 &&
                  !/^(ANCHOS|ALTOS|APOYO|REF\.?|SIN APOYO|PATA|Z[ÓO]CALO|BASE|COLGADO|BANCADA|1:|2:|3:|4:)/i.test(
                    leftTxt
                  ) &&
                  !/^\d{1,3}(\s+\d{1,3})*$/.test(leftTxt)
                );
              });
              const blockTitle =
                titleCandidates.length > 0
                  ? cleanStr(
                      titleCandidates
                        .map((l) => cleanStr(l.tokens.filter((t) => t.x < 248).map((t) => t.str).join(' ')))
                        .join(' ')
                    )
                  : '';

              const dimHeaderLine = lines.find(
                (l) =>
                  l.y > rowY + 4 &&
                  l.y <= rowY + 34 &&
                  l.tokens.filter((t) => /^\d{2,3}$/.test(t.str) && t.x >= 305).length >= 1
              );
              const axisLabelTok = hTokens
                .filter((t) => t.y > rowY + 4 && t.y <= rowY + 50 && t.x >= 350 && /^(ANCHOS?|ALTOS?)$/i.test(t.str))
                .sort((a, b) => a.y - b.y)[0];
              const isHeightMatrix = axisLabelTok ? /^ALTOS?$/i.test(axisLabelTok.str) : false;
              const dimTokens = dimHeaderLine
                ? dimHeaderLine.tokens.filter((t) => /^\d{2,3}$/.test(t.str) && t.x >= 305)
                : [];

              const belowLines = lines.filter((l) => l.y < rowY - 4 && l.y >= rowY - 210);
              const effectiveBelow: PdfLine[] = [];
              for (const bl of belowLines) {
                const txt = bl.tokens.map((t) => t.str).join(' ');
                if (bl.tokens.some((t) => SPECIFIC_REF_RE.test(t.str))) break;
                if (/^(COLORES BASE|ESPECIFICAR ABERTURA|EL CASCO|EJEMPLO|NO SE PUEDE)/i.test(txt)) break;
                effectiveBelow.push(bl);
              }

              for (const rt of refsInRow) {
                const ref = rt.str.replace(/\s+/g, '').toUpperCase();
                const centerX = rt.x + 15;
                let colMeasure = '';
                if (dimTokens.length > 0) {
                  const nw = [...dimTokens].sort(
                    (a, b) => Math.abs(a.x + 8 - centerX) - Math.abs(b.x + 8 - centerX)
                  )[0];
                  if (Math.abs(nw.x + 8 - centerX) <= 24) colMeasure = nw.str;
                }

                let basePts = 0;
                const supportParts: string[] = [];
                const surcharges: string[] = [];

                for (const bl of effectiveBelow) {
                  const labelTxt = cleanStr(bl.tokens.filter((t) => t.x < 305).map((t) => t.str).join(' '));
                  const colCands = bl.tokens.filter(
                    (t) =>
                      t.x >= 305 &&
                      Math.abs(t.x + 8 - centerX) <= 20 &&
                      (/^\d{1,4}$/.test(t.str) || /^X$/i.test(t.str))
                  );
                  const bestVal = colCands.sort(
                    (a, b) => Math.abs(a.x + 8 - centerX) - Math.abs(b.x + 8 - centerX)
                  )[0];
                  if (!bestVal) continue;
                  const valTxt = bestVal.str;

                  if (/SIN APOYO|PUNTOS/i.test(labelTxt) || (!labelTxt && basePts === 0 && /^\d{1,4}$/.test(valTxt))) {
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
                  } else if (/PATA MET/i.test(labelTxt)) {
                    supportParts.push(`Pata met.+14: ${valTxt}`);
                  } else if (/BANCADA/i.test(labelTxt)) {
                    supportParts.push(`Bancada+18: ${valTxt}`);
                  } else if (/INCREMENTO|RAYADO|TIRADOR|PUERTA|LED|ESTANTE/i.test(labelTxt) && /^\d{1,4}$/.test(valTxt)) {
                    surcharges.push(`${normalizeTitle(labelTxt)}: +${valTxt} pts`);
                  }
                }

                const titleWidthMatch = blockTitle.match(/(\d{2,3})\s*CM/i);
                const hText = isHeightMatrix
                  ? colMeasure
                  : catHeightMatch
                    ? catHeightMatch[1].replace(/\s*y\s*/i, '/')
                    : '';
                const wText = !isHeightMatrix
                  ? colMeasure
                  : titleWidthMatch?.[1] || effCategory.match(/ancho\s+(\d+)/i)?.[1] || '';
                const dText = catDepthMatch ? catDepthMatch[1].replace(/\s*y\s*/i, '/') : '';
                const dims = wText
                  ? [wText, hText, dText].filter(Boolean).join(' x ') + ' cm'
                  : hText && dText
                    ? `Alto ${hText} x ${dText} cm`
                    : hText
                      ? `Alto ${hText} cm`
                      : '';

                const measureSuffix = colMeasure
                  ? isHeightMatrix
                    ? ` · Alto ${colMeasure} cm`
                    : ` · Ancho ${colMeasure} cm`
                  : '';

                upsertPdfRow(rowsByRef, {
                  Referencia: ref,
                  Nombre: cleanStr(`${normalizeTitle(blockTitle || effCategory)}${measureSuffix}`).slice(0, 175),
                  Categoría: effCategory,
                  Medidas: dims,
                  Puntos: basePts,
                  'Precio (€)': '',
                  Suplementos: surcharges.slice(0, 3).join(' · '),
                  Accesorios: supportParts.join(' · '),
                  Notas: `Catálogo técnico Iris 2.0 (pág. ${p}).`,
                });
              }
            }
          }
        } else if (maxRefsOnLine >= 3) {
          // Matrix layout (Noa armarios p.23..38, including stacked sections)
          const altoLines = lines.filter(
            (l) =>
              l.tokens.some((t) => /^ALTO$/i.test(t.str)) ||
              l.tokens.filter((t) => /^(220|240|260|180|200|210|230|80)$/.test(t.str)).length >= 3
          );
          const fondoMatch = hTokens.find((t) => /^FONDO\s*\d+/i.test(t.str));
          const depthText = fondoMatch ? `${fondoMatch.str.match(/\d+/)?.[0]} cm` : '60 cm';

          for (const rRow of refLines) {
            const rowY = rRow.y;
            const altoLine = [...altoLines].filter((l) => l.y > rowY + 4).sort((a, b) => a.y - b.y)[0];
            const heightCols = altoLine
              ? altoLine.tokens
                  .filter((t) => /^(220|240|260|180|200|210|230|80)$/.test(t.str))
                  .sort((a, b) => a.x - b.x)
              : [];

            const styleLine = altoLine
              ? lines.find(
                  (l) =>
                    l.y > altoLine.y + 4 &&
                    l.y <= altoLine.y + 28 &&
                    !l.tokens.some((t) => /^TIRADOR|^FONDO|^ALTO/i.test(t.str))
                )
              : null;
            const styleTokens = styleLine
              ? styleLine.tokens.filter((t) => t.x > half.minX + 100).sort((a, b) => a.x - b.x)
              : [];

            const tiradorLine = altoLine
              ? lines.find(
                  (l) =>
                    l.y > altoLine.y + 22 &&
                    l.y <= altoLine.y + 52 &&
                    l.tokens.some((t) => /TIRADOR/i.test(t.str))
                )
              : null;
            const tiradorTokens = tiradorLine
              ? tiradorLine.tokens.filter((t) => /TIRADOR/i.test(t.str)).sort((a, b) => a.x - b.x)
              : [];

            const sectionHeadingLine = lines
              .filter(
                (l) =>
                  l.y > (altoLine ? altoLine.y + 25 : rowY + 30) &&
                  l.y < 795 &&
                  l.tokens.some((t) =>
                    /ARMARIOS|RINC[ÓO]N|TERMINAL|CHAFL[ÁA]N|PUENTE|CORREDERA|PLEGABLE|BATIENTE/i.test(t.str)
                  ) &&
                  !l.tokens.some((t) => /ESPECIFICAR/i.test(t.str))
              )
              .sort((a, b) => a.y - b.y)[0];
            const sectionCat = sectionHeadingLine
              ? normalizeTitle(sectionHeadingLine.tokens.map((t) => t.str).join(' '))
              : currentCategory;

            const widthLabel = hTokens
              .filter(
                (t) =>
                  t.x < half.minX + 115 &&
                  Math.abs(t.y - (rowY - 14)) <= 22 &&
                  /^\d{2,3}(\s*\([\d+]+\))?/.test(t.str) &&
                  !/^(ALTO|ANCHO|FONDO)/i.test(t.str)
              )
              .sort((a, b) => a.x - b.x)
              .map((t) => t.str)
              .join(' ');
            const ptsTokens = hTokens.filter(
              (t) => t.y < rowY - 4 && t.y >= rowY - 30 && /^\d{2,4}$/.test(t.str)
            );

            for (const rt of rRow.tokens) {
              const ref = rt.str.replace(/\s+/g, '').toUpperCase();
              const centerX = rt.x + (rt.w > 0 ? rt.w / 2 : 12);

              let hVal = '';
              let nhTok: PdfToken | null = null;
              if (heightCols.length > 0) {
                nhTok = [...heightCols].sort(
                  (a, b) =>
                    Math.abs(a.x + (a.w || 16) / 2 - centerX) -
                    Math.abs(b.x + (b.w || 16) / 2 - centerX)
                )[0];
                if (Math.abs(nhTok.x + (nhTok.w || 16) / 2 - centerX) <= 22) hVal = nhTok.str;
              }

              let styleVal = '';
              if (styleTokens.length > 0) {
                const colCenter = nhTok ? nhTok.x + (nhTok.w || 16) / 2 : centerX;
                const stCand = [...styleTokens].sort((a, b) => {
                  const aCenter = a.x + (a.w > 0 ? a.w / 2 : a.str.length * 2.5);
                  const bCenter = b.x + (b.w > 0 ? b.w / 2 : b.str.length * 2.5);
                  return Math.abs(aCenter - colCenter) - Math.abs(bCenter - colCenter);
                })[0];
                if (stCand) styleVal = stCand.str;
              }

              let tiradorVal = '';
              if (tiradorTokens.length > 0) {
                const tCand = [...tiradorTokens].sort((a, b) => {
                  const aC = a.x + (a.w > 0 ? a.w / 2 : 25);
                  const bC = b.x + (b.w > 0 ? b.w / 2 : 25);
                  return Math.abs(aC - centerX) - Math.abs(bC - centerX);
                })[0];
                if (tCand) tiradorVal = tCand.str;
              }

              let pts = 0;
              if (ptsTokens.length > 0) {
                const np = [...ptsTokens].sort(
                  (a, b) =>
                    Math.abs(a.x + (a.w || 16) / 2 - centerX) -
                    Math.abs(b.x + (b.w || 16) / 2 - centerX)
                )[0];
                if (Math.abs(np.x + (np.w || 16) / 2 - centerX) <= 20) pts = Number(np.str);
              }

              const effectiveCat = sectionCat || currentCategory;
              const cleanStyle = styleVal && !/TIRADOR/i.test(styleVal) ? normalizeTitle(styleVal) : '';
              const dimsBody = [widthLabel, hVal, depthText.replace(/\s*cm$/i, '')]
                .filter(Boolean)
                .join(' x ');
              const dims = dimsBody ? `${dimsBody} cm` : '';

              upsertPdfRow(rowsByRef, {
                Referencia: ref,
                Nombre: cleanStr(
                  `${effectiveCat}${cleanStyle ? ` · ${cleanStyle}` : ''}${widthLabel ? ` · ${widthLabel}` : ''}${hVal ? ` x ${hVal} cm` : ''}`
                ).slice(0, 175),
                Categoría: effectiveCat,
                Medidas: dims,
                Puntos: pts,
                'Precio (€)': '',
                Suplementos: tiradorVal ? normalizeTitle(tiradorVal) : '',
                Accesorios: '',
                Notas: `Catálogo técnico Noa Rosamor (pág. ${p}).`,
              });
            }
          }
        } else {
          // List layout (Ref | Descripción | Puntos)
          const refHeaderLines = lines.filter((l) => l.tokens.some((t) => /^Ref\.?$/i.test(t.str)));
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
                .filter(
                  (t) =>
                    t.x > rt.x + 15 &&
                    t.x < half.minX + 475 &&
                    !/^(TOTAL|P[ÁA]G)/i.test(t.str) &&
                    !/^(COLOR BASE|1:\s*Casco)/i.test(t.str)
                )
                .sort((a, b) => b.y - a.y || a.x - b.x)
                .map((t) => t.str)
                .join(' ')
            );
            const rightNums = rowToks
              .filter(
                (t) => Math.abs(t.y - rt.y) <= 7 && t.x >= half.minX + 472 && /^\d{1,4}$/.test(t.str)
              )
              .sort((a, b) => a.x - b.x);
            const pts = rightNums.length > 0 ? Number(rightNums[rightNums.length - 1].str) : 0;

            const closestRefHdr = [...refHeaderLines]
              .filter((l) => l.y > rt.y + 4)
              .sort((a, b) => a.y - b.y)[0];
            let cat = currentCategory;
            if (closestRefHdr) {
              const titleAboveHdr = lines
                .filter(
                  (l) =>
                    l.y > closestRefHdr.y + 4 &&
                    l.y <= closestRefHdr.y + 32 &&
                    l.tokens.some((t) => t.x < half.minX + 480)
                )
                .sort((a, b) => a.y - b.y)[0];
              if (titleAboveHdr) {
                const rawTitle = cleanStr(
                  titleAboveHdr.tokens
                    .filter(
                      (t) =>
                        !/^(MESITAS,?\s*C[ÓO]MODAS|Y XINFONIERS|CABEZALES|ARMARIOS|AUXILIARES|Y PANELES)$/i.test(
                          t.str
                        )
                    )
                    .map((t) => t.str)
                    .join(' ')
                )
                  .replace(/\s*Ref\.?\s*Descripci[óo]n\s*Puntos.*$/i, '')
                  .trim();
                if (rawTitle.length >= 3) cat = normalizeTitle(rawTitle);
              }
            }

            upsertPdfRow(rowsByRef, {
              Referencia: ref,
              Nombre: (desc || `${cat} (${ref})`).slice(0, 175),
              Categoría: cat,
              Medidas: extractDims(desc),
              Puntos: pts,
              'Precio (€)': '',
              Suplementos: '',
              Accesorios: '',
              Notas: `Catálogo técnico Noa Rosamor (pág. ${p}).`,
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
            const lastNum =
              numMatches.length > 0 ? Number(numMatches[numMatches.length - 1].replace(',', '.')) : 0;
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
