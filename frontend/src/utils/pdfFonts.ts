// src/utils/pdfFonts.ts
import { PDFDocument, StandardFonts, type PDFFont } from "pdf-lib";
import type { FontFamily } from "../hooks/usePlacedFields";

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

export async function embedAllFonts(
  pdfDoc: PDFDocument
): Promise<EmbeddedFonts> {
  const helvetica = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const helveticaBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const helveticaItalic = await pdfDoc.embedFont(
    StandardFonts.HelveticaOblique
  );
  const helveticaBoldItalic = await pdfDoc.embedFont(
    StandardFonts.HelveticaBoldOblique
  );

  const times = await pdfDoc.embedFont(StandardFonts.TimesRoman);
  const timesBold = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);
  const timesItalic = await pdfDoc.embedFont(StandardFonts.TimesRomanItalic);
  const timesBoldItalic = await pdfDoc.embedFont(
    StandardFonts.TimesRomanBoldItalic
  );

  const courier = await pdfDoc.embedFont(StandardFonts.Courier);
  const courierBold = await pdfDoc.embedFont(StandardFonts.CourierBold);
  const courierItalic = await pdfDoc.embedFont(StandardFonts.CourierOblique);
  const courierBoldItalic = await pdfDoc.embedFont(
    StandardFonts.CourierBoldOblique
  );

  return {
    helvetica,
    helveticaBold,
    helveticaItalic,
    helveticaBoldItalic,
    times,
    timesBold,
    timesItalic,
    timesBoldItalic,
    courier,
    courierBold,
    courierItalic,
    courierBoldItalic,
  };
}

export function pickFont(
  family: FontFamily,
  bold: boolean,
  italic: boolean,
  fonts: EmbeddedFonts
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
