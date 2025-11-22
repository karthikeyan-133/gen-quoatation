import {
  useEffect,
  useRef,
  useState,
  createRef,
  DragEvent,
  PointerEvent as ReactPointerEvent,
} from "react";
import { PDFDocument, StandardFonts, rgb, PDFFont } from "pdf-lib";
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf";
import "pdfjs-dist/legacy/build/pdf.worker";

export type FontFamily = "Helvetica" | "TimesRoman" | "Courier";

export type PlacedItem = {
  key: string;
  label: string;
  text: string;
  display: string;
  x: number;
  y: number;
  page: number;
  fontFamily: FontFamily;
  fontSize: number;
  color: string;
  background: string;
  bold: boolean;
  italic: boolean;
  underline: boolean;
  width: number;
  height: number;
};

export type PageCanvas = {
  pageNumber: number;
  width: number;
  height: number;
  scale: number;
  canvasRef: React.RefObject<HTMLCanvasElement>;
};

export type TableBlock = {
  page: number;
  x: number;
  y: number;
  width: number;
  height: number;
  visible: boolean;
};

export const usePDFEditor = (fileUrl: string, quotation: any) => {
  const [pageCanvases, setPageCanvases] = useState<PageCanvas[]>([]);
  const [placed, setPlaced] = useState<PlacedItem[]>([]);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const [tableBlock, setTableBlock] = useState<TableBlock>({
    page: 1,
    x: 40,
    y: 140,
    width: 760,
    height: 280,
    visible: false,
  });

  const draggingRef = useRef<any>(null);
  const tableDragRef = useRef<any>(null);
  const tableResizeRef = useRef<any>(null);

  // ---------------- LOAD PDF ----------------
  useEffect(() => {
    const loadPDF = async () => {
      try {
        const loadingTask = pdfjsLib.getDocument(fileUrl);
        const pdf = await loadingTask.promise;

        const refs: PageCanvas[] = [];
        const scale = 1.25;

        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const viewport = page.getViewport({ scale });
          const ref = createRef<HTMLCanvasElement>();

          refs.push({
            pageNumber: i,
            width: viewport.width,
            height: viewport.height,
            scale,
            canvasRef: ref,
          });

          setTimeout(async () => {
            const canvas = ref.current;
            if (!canvas) return;
            canvas.width = viewport.width;
            canvas.height = viewport.height;
            const ctx = canvas.getContext("2d")!;
            await page.render({ canvasContext: ctx, viewport }).promise;
          }, 20);
        }

        setPageCanvases(refs);
      } catch (err) {
        console.error("PDF load failed", err);
      }
    };

    loadPDF();
  }, [fileUrl]);

  // ---------------- DROP FIELD ON CANVAS ----------------
  const onDropField = (
    e: DragEvent,
    page: number,
    canvas: HTMLCanvasElement,
    fields: { key: string; label: string; text: string }[]
  ) => {
    const key = e.dataTransfer.getData("fieldKey");
    const field = fields.find((f) => f.key === key);
    if (!field) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (key === "financialTable") {
      setTableBlock((tb) => ({
        ...tb,
        page,
        x,
        y,
        visible: true,
      }));
      return;
    }

    const newItem: PlacedItem = {
      key: field.key,
      label: field.label,
      text: field.text,
      display: `${field.label}: ${field.text}`,
      x,
      y,
      page,
      fontFamily: "Helvetica",
      fontSize: 14,
      color: "#000000",
      background: "#ffffff",
      bold: false,
      italic: false,
      underline: false,
      width: 240,
      height: 32,
    };

    setPlaced((prev) => [...prev, newItem]);
    setSelectedIndex(placed.length);
  };

  // ---------------- DRAG FIELDS ----------------
  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (!draggingRef.current) return;

      const { idx, offsetX, offsetY } = draggingRef.current;
      const item = placed[idx];
      const pageObj = pageCanvases.find((p) => p.pageNumber === item.page);
      const rect = pageObj?.canvasRef.current?.getBoundingClientRect();
      if (!rect) return;

      const x = e.clientX - rect.left - offsetX;
      const y = e.clientY - rect.top - offsetY;

      setPlaced((prev) =>
        prev.map((it, i) => (i === idx ? { ...it, x, y } : it))
      );
    };

    const up = () => {
      draggingRef.current = null;
    };

    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);

    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
  }, [placed, pageCanvases]);

  const startPlacedDrag = (ev: ReactPointerEvent, idx: number) => {
    const rect = (ev.currentTarget as HTMLDivElement).getBoundingClientRect();
    draggingRef.current = {
      idx,
      offsetX: ev.clientX - rect.left,
      offsetY: ev.clientY - rect.top,
    };
    setSelectedIndex(idx);
  };

  // ---------------- TABLE DRAG / RESIZE ----------------
  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (tableDragRef.current) {
        const { offsetX, offsetY } = tableDragRef.current;

        setTableBlock((tb) => {
          const canvasObj = pageCanvases.find((p) => p.pageNumber === tb.page);
          const rect = canvasObj?.canvasRef.current?.getBoundingClientRect();
          if (!rect) return tb;

          const x = e.clientX - rect.left - offsetX;
          const y = e.clientY - rect.top - offsetY;

          return { ...tb, x, y };
        });
      }

      if (tableResizeRef.current) {
        const r = tableResizeRef.current;
        const dx = e.clientX - r.startX;
        const dy = e.clientY - r.startY;

        setTableBlock((tb) => {
          let w = r.startW;
          let h = r.startH;
          let x = r.startXpos;
          let y = r.startYpos;

          if (r.handle.includes("right")) w = r.startW + dx;
          if (r.handle.includes("left")) {
            w = r.startW - dx;
            x = r.startXpos + dx;
          }
          if (r.handle.includes("bottom")) h = r.startH + dy;
          if (r.handle.includes("top")) {
            h = r.startH - dy;
            y = r.startYpos + dy;
          }

          return { ...tb, x, y, width: w, height: h };
        });
      }
    };

    const up = () => {
      tableDragRef.current = null;
      tableResizeRef.current = null;
    };

    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);

    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
  }, [pageCanvases]);

  const startTableDrag = (ev: ReactPointerEvent<HTMLDivElement>) => {
    const rect = (ev.currentTarget as HTMLDivElement).getBoundingClientRect();
    tableDragRef.current = {
      offsetX: ev.clientX - rect.left,
      offsetY: ev.clientY - rect.top,
    };
  };

  const startTableResize = (
    ev: ReactPointerEvent<HTMLDivElement>,
    handle: string
  ) => {
    ev.stopPropagation();
    tableResizeRef.current = {
      handle,
      startX: ev.clientX,
      startY: ev.clientY,
      startW: tableBlock.width,
      startH: tableBlock.height,
      startXpos: tableBlock.x,
      startYpos: tableBlock.y,
    };
  };

  // ---------------- PDF HELPERS ----------------
  const hexToRgb = (hex: string) => {
    const h = hex.replace("#", "");
    const bigint = parseInt(h, 16);
    return {
      r: ((bigint >> 16) & 255) / 255,
      g: ((bigint >> 8) & 255) / 255,
      b: (bigint & 255) / 255,
    };
  };

  const pickFont = (
    family: FontFamily,
    bold: boolean,
    italic: boolean,
    fonts: Record<string, PDFFont>
  ) => {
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
    if (bold && italic) return fonts.courierBoldItalic;
    if (bold) return fonts.courierBold;
    if (italic) return fonts.courierItalic;
    return fonts.courier;
  };

  // ---------------- EXPORT PDF ----------------
  const downloadPDF = async () => {
    const res = await fetch(fileUrl);
    const bytes = await res.arrayBuffer();
    const pdfDoc = await PDFDocument.load(bytes);

    // fonts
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

    const fonts = {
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

    // draw fields
    placed.forEach((item) => {
      const page = pdfDoc.getPage(item.page - 1);
      const meta = pageCanvases.find((p) => p.pageNumber === item.page);
      const scale = meta?.scale || 1;

      const color = hexToRgb(item.color);
      const font = pickFont(item.fontFamily, item.bold, item.italic, fonts);

      const x = item.x / scale;
      const y = page.getHeight() - item.y / scale;

      page.drawText(item.display, {
        x,
        y,
        size: item.fontSize,
        font,
        color: rgb(color.r, color.g, color.b),
      });

      if (item.underline) {
        const width = font.widthOfTextAtSize(item.display, item.fontSize);
        page.drawLine({
          start: { x, y: y - 2 },
          end: { x: x + width, y: y - 2 },
          thickness: 0.5,
          color: rgb(color.r, color.g, color.b),
        });
      }
    });

    // draw table
    if (tableBlock.visible) {
      const page = pdfDoc.getPage(tableBlock.page - 1);
      const meta = pageCanvases.find((p) => p.pageNumber === tableBlock.page);
      const scale = meta?.scale || 1;

      const items = quotation.financialInvestment || [];

      let startX = tableBlock.x / scale;
      let startY = page.getHeight() - tableBlock.y / scale;

      const pageWidth = page.getWidth();
      const marginRight = 20;

      if (startX < 10) startX = 10;
      if (startX > pageWidth - 60) startX = pageWidth - 60;

      const maxTableWidth = pageWidth - startX - marginRight;
      const tableWidth =
        tableBlock.width / scale > maxTableWidth
          ? maxTableWidth
          : tableBlock.width / scale;

      const padding = 8;
      const headerH = 32;

      // header bar
      page.drawRectangle({
        x: startX,
        y: startY - headerH,
        width: tableWidth,
        height: headerH,
        color: rgb(0.1, 0.6, 0.8),
      });

      page.drawText("Financial Investment", {
        x: startX + 8,
        y: startY - 22,
        size: 14,
        font: helvetica,
        color: rgb(1, 1, 1),
      });

      let rowY = startY - headerH - padding;
      const rowH = 22;
      const headers = ["Sl.No", "Particulars", "Qty", "Rate", "Tax", "Total"];
      const colW = tableWidth / headers.length;

      // header row
      headers.forEach((h, i) => {
        page.drawRectangle({
          x: startX + colW * i,
          y: rowY - rowH,
          width: colW,
          height: rowH,
          color: rgb(0.2, 0.7, 0.9),
        });

        page.drawText(h, {
          x: startX + colW * i + 6,
          y: rowY - rowH + 7,
          size: 9,
          font: helvetica,
          color: rgb(1, 1, 1),
        });
      });

      rowY -= rowH;

      // data rows
      let grandTotal = 0;
      items.forEach((it: any, idx: number) => {
        const totalValue = Number(it.total) || 0;
        grandTotal += totalValue;

        const row = [
          idx + 1,
          it.item || it.description,
          it.quantity,
          it.rate,
          it.tax,
          it.total,
        ];

        row.forEach((v: any, i: number) => {
          page.drawText(String(v ?? ""), {
            x: startX + colW * i + 6,
            y: rowY - rowH + 8,
            size: 9,
            font: helvetica,
            color: rgb(0, 0, 0),
          });
        });

        rowY -= rowH;
      });

      // total row
      page.drawRectangle({
        x: startX,
        y: rowY - rowH,
        width: tableWidth,
        height: rowH,
        color: rgb(0.9, 0.98, 1),
      });

      const labelColIndex = headers.length - 2;
      const totalColIndex = headers.length - 1;

      page.drawText("Total", {
        x: startX + colW * labelColIndex + 6,
        y: rowY - rowH + 8,
        size: 9,
        font: helveticaBold,
        color: rgb(0, 0, 0),
      });

      page.drawText(grandTotal.toFixed(2), {
        x: startX + colW * totalColIndex + 6,
        y: rowY - rowH + 8,
        size: 9,
        font: helveticaBold,
        color: rgb(0, 0, 0),
      });
    }

    const finalBytes = await pdfDoc.save();
    const blob = new Blob([finalBytes], { type: "application/pdf" });

    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "Quotation.pdf";
    link.click();
  };

  return {
    pageCanvases,
    placed,
    setPlaced,
    selectedIndex,
    setSelectedIndex,
    tableBlock,
    setTableBlock,
    onDropField,
    startPlacedDrag,
    startTableDrag,
    startTableResize,
    downloadPDF,
  };
};
