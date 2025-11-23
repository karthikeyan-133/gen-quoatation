// src/utils/drawFields.ts
import type { PDFDocument, PDFFont } from "pdf-lib";
import { rgb } from "pdf-lib";
import type { FontFamily, PlacedItem } from "../hooks/usePlacedFields";

/* -----------------------------------------
   PAGE META
------------------------------------------*/
export interface PageMeta {
  pageNumber: number;
  width: number;
  height: number;
  originalWidth: number;
  originalHeight: number;
  scale: number;
}

/* -----------------------------------------
   MATCHES THE FONT SET FROM pdfFonts.ts
------------------------------------------*/
export interface EmbeddedFonts {
  helvetica: PDFFont;
  helveticaBold: PDFFont;
  helveticaItalic: PDFFont;
  helveticaBoldItalic: PDFFont;

  times: PDFFont;
  timesBold: PDFFont;
  timesItalic: PDFFont;
  timesBoldItalic: PDFFont;

  courier: PDFFont;
  courierBold: PDFFont;
  courierItalic: PDFFont;
  courierBoldItalic: PDFFont;
}

/* -----------------------------------------
   HEX → PDF RGB
------------------------------------------*/
function hexToPdfRgb(hex: string) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return rgb(0, 0, 0);

  const intVal = parseInt(m[1], 16);
  const r = (intVal >> 16) & 255;
  const g = (intVal >> 8) & 255;
  const b = intVal & 255;

  return rgb(r / 255, g / 255, b / 255);
}

/* -----------------------------------------
   PICK CORRECT FONT WEIGHT & STYLE
------------------------------------------*/
function pickFont(
  fonts: EmbeddedFonts,
  family: FontFamily,
  bold: boolean,
  italic: boolean
): PDFFont {
  if (family === "Helvetica") {
    if (bold && italic) return fonts.helveticaBoldItalic;
    if (bold) return fonts.helveticaBold;
    if (italic) return fonts.helveticaItalic;
    return fonts.helvetica;
  }
  if (family === "TimesRoman") {
    if (bold && italic) return fonts.timesBoldItalic;
    if (bold) return fonts.timesBold;
    if (italic) return fonts.timesItalic;
    return fonts.times;
  }

  // Courier
  if (bold && italic) return fonts.courierBoldItalic;
  if (bold) return fonts.courierBold;
  if (italic) return fonts.courierItalic;
  return fonts.courier;
}

/* -----------------------------------------
   DRAW ALL FIELDS ON PDF
------------------------------------------*/
export function drawPlacedItems(
  pdfDoc: PDFDocument,
  items: PlacedItem[],
  metas: PageMeta[],
  fonts: EmbeddedFonts
) {
  if (!items?.length || !metas?.length) return;

  const metaMap = new Map<number, PageMeta>();
  metas.forEach((m) => metaMap.set(m.pageNumber, m));

  for (const item of items) {
    const meta = metaMap.get(item.page);
    if (!meta) continue;

    const raw = (item.text ?? "").toString().trim();
    if (!raw || raw === "—") continue;

    const page = pdfDoc.getPage(item.page - 1);

    const scale = meta.scale;

    // DOM → PDF coordinate conversion
    const paddingLeftPx = 8;
    const paddingTopPx = 6;

    const pdfX = (item.x + paddingLeftPx) / scale;

    const topDom = item.y + paddingTopPx + item.fontSize;
    let pdfY = meta.originalHeight - topDom / scale;

    const font = pickFont(fonts, item.fontFamily, item.bold, item.italic);
    const color = hexToPdfRgb(item.color || "#000000");

    const content =
      item.key === "bankDetails" || item.key === "executive"
        ? item.text
        : item.display;

    const lines = content.toString().split(/\r?\n/);
    const lineSpacing = item.fontSize * 1.25;

    lines.forEach((line, index) => {
      const txt = line.trim();
      if (!txt) return;

      const y = pdfY - index * lineSpacing;

      page.drawText(txt, {
        x: pdfX,
        y,
        size: item.fontSize,
        font,
        color,
        maxWidth: item.width / scale,
        lineHeight: lineSpacing,
      });
    });
  }
}
