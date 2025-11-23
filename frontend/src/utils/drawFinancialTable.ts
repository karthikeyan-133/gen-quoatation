// src/utils/drawFinancialTable.ts
import { rgb, type PDFDocument } from "pdf-lib";
import type { PageMeta } from "./drawFields";

interface TableBlockLike {
  page: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

interface FinancialRow {
  item: string;
  quantity: number;
  rate: number;
  tax: number;
  total: number;
}

/**
 * Draw the financial investments table into the PDF
 * using the same layout as the on-screen table.
 */
export function drawFinancialTableBlock(
  pdfDoc: PDFDocument,
  tableBlock: TableBlockLike,
  rows: FinancialRow[],
  pageMetas: PageMeta[],
  fonts: any
) {
  if (!rows || rows.length === 0) return;

  const meta = pageMetas.find((m) => m.pageNumber === tableBlock.page);
  if (!meta) return;

  const pageIndex = tableBlock.page - 1;
  if (pageIndex < 0 || pageIndex >= pdfDoc.getPageCount()) return;

  const page = pdfDoc.getPage(pageIndex);

  // scale from rendered width (BASE_PAGE_WIDTH) to real PDF width
  const scale = meta.originalWidth / meta.width;

  const blockX = tableBlock.x * scale;
  const blockYTop = tableBlock.y * scale;
  const blockWidth = tableBlock.width * scale;
  const blockHeight = tableBlock.height * scale;

  // pdf-lib origin is bottom-left
  const pdfY = meta.originalHeight - blockYTop - blockHeight;

  const innerMarginX = 6 * scale;
  const innerMarginY = 6 * scale;
  const innerWidth = blockWidth - innerMarginX * 2;

  const headerHeight = 24 * scale;
  const footerHeight = 26 * scale;
  const availableBodyHeight =
    blockHeight - headerHeight - footerHeight - innerMarginY * 2;
  const rowHeight = Math.max(
    18 * scale,
    availableBodyHeight / Math.max(rows.length, 1)
  );

  const font =
    (fonts && (fonts.Helvetica || fonts.helvetica)) ||
    (fonts && Object.values(fonts)[0]);

  const headerFontSize = 10 * scale;
  const bodyFontSize = 9 * scale;

  const headerBg = rgb(3 / 255, 152 / 255, 212 / 255); // blue
  const rowBg = rgb(232 / 255, 217 / 255, 251 / 255); // purple
  const footerBorder = rgb(126 / 255, 166 / 255, 255 / 255);
  const white = rgb(1, 1, 1);
  const textColor = rgb(0, 0, 0);

  // column width proportions based on your UI widths
  const refWidths = [60, 330, 70, 100, 120, 110, 120];
  const totalRef = refWidths.reduce((a, b) => a + b, 0);
  const colWidths = refWidths.map((w) => (w / totalRef) * innerWidth);

  const headerTitles = [
    "SL.NO",
    "Particulars",
    "QTN",
    "Rate",
    "Amount",
    "Tax @ 5%",
    "Total",
  ];

  // ----- HEADER -----
  let currentY = pdfY + blockHeight - innerMarginY - headerHeight; // bottom of header rect

  // header background full row
  page.drawRectangle({
    x: blockX + innerMarginX,
    y: currentY,
    width: innerWidth,
    height: headerHeight,
    color: headerBg,
  });

  // draw header column borders + text
  let colX = blockX + innerMarginX;
  headerTitles.forEach((title, i) => {
    const w = colWidths[i];

    // column border
    page.drawRectangle({
      x: colX,
      y: currentY,
      width: w,
      height: headerHeight,
      borderColor: white,
      borderWidth: 1,
      color: headerBg,
    });

    if (font) {
      const textWidth = font.widthOfTextAtSize(title, headerFontSize);
      let textX = colX + w / 2 - textWidth / 2;

      // left-align "Particulars" like UI
      if (i === 1) {
        textX = colX + 4 * scale;
      }

      const textY =
        currentY + headerHeight / 2 - headerFontSize / 2 + 3 * scale;

      page.drawText(title, {
        x: textX,
        y: textY,
        size: headerFontSize,
        font,
        color: white,
      });
    }

    colX += w;
  });

  // ----- BODY ROWS -----
  currentY -= rowHeight;

  rows.forEach((row, index) => {
    if (currentY < pdfY + footerHeight) return; // avoid overflowing

    colX = blockX + innerMarginX;

    const values = [
      `${index + 1}.`,
      row.item ?? "",
      String(row.quantity ?? ""),
      String(row.rate ?? ""),
      String((row.quantity ?? 0) * (row.rate ?? 0)),
      String(row.tax ?? ""),
      String(row.total ?? ""),
    ];

    values.forEach((value, i) => {
      const w = colWidths[i];

      // cell background + border
      page.drawRectangle({
        x: colX,
        y: currentY,
        width: w,
        height: rowHeight,
        color: rowBg,
        borderColor: rgb(203 / 255, 213 / 255, 225 / 255),
        borderWidth: 1,
      });

      if (font) {
        const fontSize = bodyFontSize;
        const textWidth = font.widthOfTextAtSize(value, fontSize);

        let textX = colX + w / 2 - textWidth / 2;

        // left-align particulars text
        if (i === 1) {
          textX = colX + 4 * scale;
        }

        const textY = currentY + rowHeight / 2 - fontSize / 2 + 2 * scale;

        page.drawText(value, {
          x: textX,
          y: textY,
          size: fontSize,
          font,
          color: textColor,
          maxWidth: w - 8 * scale,
        });
      }

      colX += w;
    });

    currentY -= rowHeight;
  });

  // ----- FOOTER TOTAL -----
  const total = rows.reduce(
    (sum, r) => sum + (typeof r.total === "number" ? r.total : 0),
    0
  );

  const footerY = pdfY + innerMarginY;

  // "Total" cell (spans first 6 columns)
  const spanWidth = colWidths.slice(0, 6).reduce((a, b) => a + b, 0);

  page.drawRectangle({
    x: blockX + innerMarginX,
    y: footerY,
    width: spanWidth,
    height: footerHeight,
    borderColor: footerBorder,
    borderWidth: 2 * scale,
    color: white,
  });

  // numeric total cell
  const lastColWidth = colWidths[6];

  page.drawRectangle({
    x: blockX + innerMarginX + spanWidth,
    y: footerY,
    width: lastColWidth,
    height: footerHeight,
    borderColor: footerBorder,
    borderWidth: 2 * scale,
    color: white,
  });

  if (font) {
    const label = "Total";
    const labelSize = bodyFontSize + 1 * scale;
    const labelWidth = font.widthOfTextAtSize(label, labelSize);
    const labelX = blockX + innerMarginX + spanWidth / 2 - labelWidth / 2;
    const labelY = footerY + footerHeight / 2 - labelSize / 2 + 2 * scale;

    page.drawText(label, {
      x: labelX,
      y: labelY,
      size: labelSize,
      font,
      color: textColor,
    });

    const totalText = String(total);
    const totalSize = bodyFontSize + 1 * scale;
    const totalWidth = font.widthOfTextAtSize(totalText, totalSize);
    const totalX =
      blockX + innerMarginX + spanWidth + lastColWidth / 2 - totalWidth / 2;
    const totalY = footerY + footerHeight / 2 - totalSize / 2 + 2 * scale;

    page.drawText(totalText, {
      x: totalX,
      y: totalY,
      size: totalSize,
      font,
      color: textColor,
    });
  }
}
