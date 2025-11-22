// src/components/PDFEditor.tsx
import React, { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { PDFDocument, StandardFonts, rgb, PDFFont } from "pdf-lib";
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf";
import "pdfjs-dist/legacy/build/pdf.worker";

const FALLBACK_FILE = "/mnt/data/e55b476c-9ff5-4f16-9618-124804840023.png";

const DEFAULT_TABLE_W = 760;
const DEFAULT_TABLE_H = 280;

type FontFamily = "Helvetica" | "TimesRoman" | "Courier";

type PlacedItem = {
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

type PageCanvas = {
  pageNumber: number;
  width: number;
  height: number;
  scale: number;
  canvasRef: React.RefObject<HTMLCanvasElement>;
};

const PDFEditor: React.FC = () => {
  const { state } = useLocation();
  const fileUrl: string = (state as any)?.fileUrl || FALLBACK_FILE;
  const quotation: any = (state as any)?.quotation || {};

  const [pageCanvases, setPageCanvases] = useState<PageCanvas[]>([]);
  const [placed, setPlaced] = useState<PlacedItem[]>([]);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const [tableBlock, setTableBlock] = useState({
    page: 1,
    x: 40,
    y: 140,
    width: DEFAULT_TABLE_W,
    height: DEFAULT_TABLE_H,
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
        const scale = 1.25; // Keep a nice preview scale, but remember it

        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const viewport = page.getViewport({ scale });
          const ref = React.createRef<HTMLCanvasElement>();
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

  // ---------------- FIELDS ----------------
  const fields = [
    {
      key: "quotationNumber",
      label: "Quotation Number",
      text: quotation.quotationNumber,
    },
    {
      key: "quotationDate",
      label: "Quotation Date",
      text: quotation.quotationDate?.slice(0, 10),
    },
    { key: "status", label: "Status", text: quotation.status },
    {
      key: "validUntil",
      label: "Valid Until",
      text: quotation.validUntil?.slice(0, 10),
    },

    {
      key: "customerName",
      label: "Customer Name",
      text: quotation.customer?.name,
    },
    {
      key: "billingAddress",
      label: "Billing Address",
      text: quotation.customer?.address,
    },
    {
      key: "customerPhone",
      label: "Phone Number",
      text: quotation.customer?.phone,
    },
    {
      key: "customerEmail",
      label: "Email Address",
      text: quotation.customer?.email,
    },

    {
      key: "contactPerson",
      label: "Contact Person",
      text: quotation.customer?.contactPerson?.name,
    },
    {
      key: "contactDesignation",
      label: "Designation",
      text: quotation.customer?.contactPerson?.designation,
    },

    {
      key: "productCategory",
      label: "Product Category",
      text: quotation.productServices?.[0]?.category,
    },
    {
      key: "productDescription",
      label: "Description",
      text: quotation.productServices?.[0]?.description,
    },
    {
      key: "projectTimeline",
      label: "Timeline",
      text: quotation.productServices?.[0]?.timeline,
    },
    {
      key: "deliveryTerms",
      label: "Delivery Terms",
      text: quotation.productServices?.[0]?.delivery,
    },

    {
      key: "financialTable",
      label: "Financial Investment Table",
      text: "[Drag Table]",
    },

    {
      key: "executive",
      label: "Executive",
      text: quotation.executives?.[0]
        ? `Name: ${quotation.executives[0].name}
Designation: ${quotation.executives[0].designation}
Department: ${quotation.executives[0].department}
Email: ${quotation.executives[0].email}
Phone: ${quotation.executives[0].phone}`
        : "—",
    },

    {
      key: "specialTerms",
      label: "Special Terms",
      text: quotation.terms?.special,
    },
    {
      key: "paymentTerms",
      label: "Payment Terms",
      text: quotation.terms?.payment,
    },
    {
      key: "warrantyPeriod",
      label: "Warranty Period",
      text: quotation.terms?.warranty,
    },
  ];

  // ---------------- DRAG START ----------------
  const onFieldDragStart = (e: React.DragEvent, f: any) => {
    e.dataTransfer.setData("fieldKey", f.key);
  };

  // ---------------- DROP TO PDF ----------------
  const onDropToCanvas = (
    e: React.DragEvent,
    page: number,
    canvas: HTMLCanvasElement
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

  // ---------------- DRAG SELECTED FIELD ----------------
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

  const startPlacedDrag = (ev: React.PointerEvent, idx: number) => {
    const rect = (ev.currentTarget as HTMLDivElement).getBoundingClientRect();
    draggingRef.current = {
      idx,
      offsetX: ev.clientX - rect.left,
      offsetY: ev.clientY - rect.top,
    };
    setSelectedIndex(idx);
  };

  // ---------------- RESIZE / DRAG TABLE (WITH CROSS-PAGE SUPPORT) ----------------
  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (tableDragRef.current) {
        const { offsetX, offsetY } = tableDragRef.current;

        // While dragging, keep using current page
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

    const up = (e: PointerEvent) => {
      // When drag ends, detect if we moved to another page
      if (tableDragRef.current) {
        const { offsetX, offsetY } = tableDragRef.current;

        for (const p of pageCanvases) {
          const rect = p.canvasRef.current?.getBoundingClientRect();
          if (!rect) continue;

          const inside =
            e.clientX >= rect.left &&
            e.clientX <= rect.right &&
            e.clientY >= rect.top &&
            e.clientY <= rect.bottom;

          if (inside) {
            const x = e.clientX - rect.left - offsetX;
            const y = e.clientY - rect.top - offsetY;

            setTableBlock((tb) => ({
              ...tb,
              page: p.pageNumber,
              x,
              y,
            }));
            break;
          }
        }
      }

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

  const startTableDrag = (ev: React.PointerEvent) => {
    const rect = (ev.currentTarget as HTMLDivElement).getBoundingClientRect();
    tableDragRef.current = {
      offsetX: ev.clientX - rect.left,
      offsetY: ev.clientY - rect.top,
    };
  };

  const startTableResize = (ev: React.PointerEvent, handle: string) => {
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

  // ---------------- FONT PICKER ----------------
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

    // draw fields with PAGE SCALE CORRECTION
    placed.forEach((item) => {
      const page = pdfDoc.getPage(item.page - 1);
      const pageMeta = pageCanvases.find((p) => p.pageNumber === item.page);
      const scale = pageMeta?.scale || 1;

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
      const pageMeta = pageCanvases.find(
        (p) => p.pageNumber === tableBlock.page
      );
      const scale = pageMeta?.scale || 1;

      const items = quotation.financialInvestment || [];

      let startX = tableBlock.x / scale;
      let startY = page.getHeight() - tableBlock.y / scale;

      const pageWidth = page.getWidth();
      const marginRight = 20;

      // clamp X inside page
      if (startX < 10) startX = 10;
      if (startX > pageWidth - 60) startX = pageWidth - 60;

      // clamp width so it doesn't go outside page
      const maxTableWidth = pageWidth - startX - marginRight;
      const tableWidth =
        tableBlock.width / scale > maxTableWidth
          ? maxTableWidth
          : tableBlock.width / scale;

      const padding = 8;
      const headerH = 32;

      // Header bar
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

      // TOTAL ROW
      page.drawRectangle({
        x: startX,
        y: rowY - rowH,
        width: tableWidth,
        height: rowH,
        color: rgb(0.9, 0.98, 1),
      });

      const labelColIndex = headers.length - 2; // second last column
      const totalColIndex = headers.length - 1; // last column

      page.drawText("Total", {
        x: startX + colW * labelColIndex + 6,
        y: rowY - rowH + 8,
        size: 9,
        font: helveticaBold,
        color: rgb(0, 0, 0),
      });

      page.drawText(String(grandTotal.toFixed(2)), {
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

  const selected = selectedIndex !== null ? placed[selectedIndex] : null;

  // ---------------- UI ----------------
  return (
    <div className="h-screen w-full bg-slate-100 flex flex-col">
      {/* MAIN HEADER */}
      <div className="px-8 pt-6 pb-3">
        <div className="bg-white px-6 py-3 rounded-2xl border shadow-sm flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 flex items-center justify-center rounded-full bg-emerald-200 text-emerald-700 font-bold text-sm">
              Q
            </div>
            <div>
              <div className="text-sm font-semibold">Quotation PDF Editor</div>
              <div className="text-[11px] text-slate-500">
                Drag fields onto the PDF and customize your layout
              </div>
            </div>
          </div>

          <button
            onClick={downloadPDF}
            className="bg-emerald-600 text-white px-4 py-2 rounded-full text-sm hover:bg-emerald-700"
          >
            Export PDF
          </button>
        </div>
      </div>

      {/* TOP TOOLBAR (CANVA STYLE, STICKY) */}
      {selected && (
        <div
          className="
            w-full
            sticky top-0 z-40
            bg-white
            border-b
            shadow-sm
            px-8 py-2
            flex items-center gap-4 text-sm
          "
        >
          <select
            value={selected.fontFamily}
            onChange={(e) =>
              setPlaced((prev) =>
                prev.map((it, i) =>
                  i === selectedIndex
                    ? { ...it, fontFamily: e.target.value as FontFamily }
                    : it
                )
              )
            }
            className="border rounded px-2 py-1 text-sm"
          >
            <option value="Helvetica">Helvetica</option>
            <option value="TimesRoman">Times New Roman</option>
            <option value="Courier">Courier</option>
          </select>

          <button
            onClick={() =>
              setPlaced((prev) =>
                prev.map((it, i) =>
                  i === selectedIndex
                    ? { ...it, fontSize: Math.max(6, it.fontSize - 1) }
                    : it
                )
              )
            }
            className="px-2 py-1 bg-slate-200 rounded"
          >
            -
          </button>

          <span className="text-xs">{selected.fontSize}px</span>

          <button
            onClick={() =>
              setPlaced((prev) =>
                prev.map((it, i) =>
                  i === selectedIndex
                    ? { ...it, fontSize: it.fontSize + 1 }
                    : it
                )
              )
            }
            className="px-2 py-1 bg-slate-200 rounded"
          >
            +
          </button>

          <button
            onClick={() =>
              setPlaced((prev) =>
                prev.map((it, i) =>
                  i === selectedIndex ? { ...it, bold: !it.bold } : it
                )
              )
            }
            className={`px-2 py-1 border rounded font-bold ${
              selected.bold ? "bg-emerald-200" : "bg-slate-100"
            }`}
          >
            B
          </button>

          <button
            onClick={() =>
              setPlaced((prev) =>
                prev.map((it, i) =>
                  i === selectedIndex ? { ...it, italic: !it.italic } : it
                )
              )
            }
            className={`px-2 py-1 border rounded italic ${
              selected.italic ? "bg-emerald-200" : "bg-slate-100"
            }`}
          >
            I
          </button>

          <button
            onClick={() =>
              setPlaced((prev) =>
                prev.map((it, i) =>
                  i === selectedIndex ? { ...it, underline: !it.underline } : it
                )
              )
            }
            className={`px-2 py-1 border rounded underline ${
              selected.underline ? "bg-emerald-200" : "bg-slate-100"
            }`}
          >
            U
          </button>

          <input
            type="color"
            value={selected.color}
            onChange={(e) =>
              setPlaced((prev) =>
                prev.map((it, i) =>
                  i === selectedIndex ? { ...it, color: e.target.value } : it
                )
              )
            }
            className="w-7 h-7 border rounded"
          />

          <input
            type="color"
            value={
              selected.background === "transparent"
                ? "#ffffff"
                : selected.background
            }
            onChange={(e) =>
              setPlaced((prev) =>
                prev.map((it, i) =>
                  i === selectedIndex
                    ? { ...it, background: e.target.value }
                    : it
                )
              )
            }
            className="w-7 h-7 border rounded"
          />

          {/* REMOVE BG BUTTON */}
          <button
            onClick={() =>
              setPlaced((prev) =>
                prev.map((it, i) =>
                  i === selectedIndex
                    ? { ...it, background: "transparent" }
                    : it
                )
              )
            }
            className="px-3 py-1 text-xs border rounded bg-slate-100 hover:bg-slate-200"
          >
            Remove BG
          </button>

          <button
            onClick={() =>
              setPlaced((prev) => prev.filter((_, i) => i !== selectedIndex))
            }
            className="px-3 py-1 bg-red-500 text-white rounded text-xs"
          >
            Delete
          </button>
        </div>
      )}

      <div className="border-b border-slate-300 mx-8 mb-3" />

      {/* MAIN LAYOUT */}
      <div className="flex-1 min-h-0 flex gap-5 px-8 pb-8 overflow-hidden">
        {/* LEFT PANEL */}
        <aside className="w-[320px] bg-white border rounded-2xl shadow-sm p-5 overflow-auto">
          <h3 className="font-semibold mb-3 text-slate-700">
            Available Fields
          </h3>

          <div className="grid grid-cols-3 gap-3">
            {fields.map((f) => (
              <div
                key={f.key}
                draggable
                onDragStart={(e) => onFieldDragStart(e, f)}
                className={`p-3 border rounded-xl text-center cursor-move shadow-sm hover:shadow-md transition text-[11px] ${
                  f.key === "financialTable"
                    ? "bg-amber-50 border-amber-300"
                    : "bg-white border-slate-200 hover:bg-emerald-50"
                }`}
              >
                <div className="text-[11px] font-semibold">{f.label}</div>
                <div
                  className={`text-[10px] text-slate-500 mt-1 ${
                    f.key === "executive" ? "" : "truncate"
                  }`}
                  style={
                    f.key === "executive"
                      ? { whiteSpace: "pre-wrap" }
                      : undefined
                  }
                >
                  {f.text || "—"}
                </div>
              </div>
            ))}
          </div>
        </aside>

        {/* CENTER PDF AREA */}
        <main className="flex-1 min-h-0 flex justify-center overflow-y-auto">
          <div className="flex flex-col items-center gap-10 w-full">
            {pageCanvases.map(({ pageNumber, width, height, canvasRef }) => (
              <div
                key={pageNumber}
                className="relative bg-white border shadow-xl rounded-xl p-3 mx-auto"
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) =>
                  canvasRef.current &&
                  onDropToCanvas(e, pageNumber, canvasRef.current)
                }
              >
                <div className="absolute -top-4 left-4 bg-slate-900 text-white text-[11px] px-2 py-1 rounded-full shadow">
                  Page {pageNumber}
                </div>

                <canvas
                  ref={canvasRef}
                  width={width}
                  height={height}
                  className="rounded-lg block"
                />

                {/* PLACED FIELDS */}
                {placed
                  .map((it, idx) => ({ it, idx }))
                  .filter(({ it }) => it.page === pageNumber)
                  .map(({ it, idx }) => (
                    <div
                      key={idx}
                      onPointerDown={(e) => startPlacedDrag(e, idx)}
                      onClick={() => setSelectedIndex(idx)}
                      style={{
                        position: "absolute",
                        top: it.y,
                        left: it.x,
                        maxWidth: it.width,
                        minHeight: it.height,
                        padding: "6px 10px",
                        cursor: "move",
                        border:
                          selectedIndex === idx
                            ? "2px solid #14b8a6"
                            : "1px solid rgba(148,163,184,0.8)",
                        borderRadius: 8,
                        background:
                          it.background === "transparent"
                            ? "transparent"
                            : it.background,
                        fontFamily: it.fontFamily,
                        fontSize: it.fontSize,
                        fontWeight: it.bold ? "700" : "400",
                        fontStyle: it.italic ? "italic" : "normal",
                        textDecoration: it.underline ? "underline" : "none",
                        boxShadow:
                          selectedIndex === idx
                            ? "0 0 0 2px rgba(20,184,166,0.35)"
                            : "0 2px 8px rgba(0,0,0,0.1)",
                        overflow: "hidden",
                        whiteSpace: "pre-wrap",
                        wordBreak: "break-word",
                        zIndex: 15,
                        lineHeight: 1.3,
                      }}
                    >
                      {it.display}
                    </div>
                  ))}

                {/* TABLE BLOCK */}
                {tableBlock.visible && tableBlock.page === pageNumber && (
                  <div
                    onPointerDown={(e) => {
                      const h = (e.target as HTMLElement).dataset?.handle;
                      if (!h) startTableDrag(e);
                    }}
                    style={{
                      position: "absolute",
                      left: tableBlock.x,
                      top: tableBlock.y,
                      width: tableBlock.width,
                      height: tableBlock.height,
                      background: "rgba(240,253,250,0.65)",
                      border: "2px dashed #14b8a6",
                      borderRadius: 12,
                      zIndex: 20,
                    }}
                  >
                    {/* HEADER */}
                    <div className="px-3 py-1 bg-teal-100 text-teal-800 text-[11px] font-semibold border-b">
                      Financial Table — drag to move, resize from edges
                    </div>

                    {/* TABLE PREVIEW */}
                    <div
                      className="overflow-auto p-2 bg-white"
                      style={{
                        height: tableBlock.height - 32,
                      }}
                    >
                      <table
                        style={{
                          width: "100%",
                          borderCollapse: "collapse",
                          fontSize: 11,
                        }}
                      >
                        <thead>
                          <tr style={{ background: "#0ea5e9", color: "white" }}>
                            <th
                              style={{
                                border: "1px solid #ccc",
                                padding: "4px",
                              }}
                            >
                              Sl.No
                            </th>
                            <th
                              style={{
                                border: "1px solid #ccc",
                                padding: "4px",
                              }}
                            >
                              Particulars
                            </th>
                            <th
                              style={{
                                border: "1px solid #ccc",
                                padding: "4px",
                              }}
                            >
                              Qty
                            </th>
                            <th
                              style={{
                                border: "1px solid #ccc",
                                padding: "4px",
                              }}
                            >
                              Rate
                            </th>
                            <th
                              style={{
                                border: "1px solid #ccc",
                                padding: "4px",
                              }}
                            >
                              Tax
                            </th>
                            <th
                              style={{
                                border: "1px solid #ccc",
                                padding: "4px",
                              }}
                            >
                              Total
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {(quotation.financialInvestment || []).map(
                            (item: any, index: number) => (
                              <tr key={index}>
                                <td
                                  style={{
                                    border: "1px solid #ddd",
                                    padding: "4px",
                                  }}
                                >
                                  {index + 1}
                                </td>
                                <td
                                  style={{
                                    border: "1px solid #ddd",
                                    padding: "4px",
                                  }}
                                >
                                  {item.item || item.description}
                                </td>
                                <td
                                  style={{
                                    border: "1px solid #ddd",
                                    padding: "4px",
                                  }}
                                >
                                  {item.quantity}
                                </td>
                                <td
                                  style={{
                                    border: "1px solid #ddd",
                                    padding: "4px",
                                  }}
                                >
                                  {item.rate}
                                </td>
                                <td
                                  style={{
                                    border: "1px solid #ddd",
                                    padding: "4px",
                                  }}
                                >
                                  {item.tax}
                                </td>
                                <td
                                  style={{
                                    border: "1px solid #ddd",
                                    padding: "4px",
                                  }}
                                >
                                  {item.total}
                                </td>
                              </tr>
                            )
                          )}

                          {/* TOTAL ROW IN PREVIEW */}
                          {Array.isArray(quotation.financialInvestment) &&
                            quotation.financialInvestment.length > 0 && (
                              <tr>
                                <td
                                  colSpan={5}
                                  style={{
                                    border: "1px solid #ddd",
                                    padding: "4px",
                                    textAlign: "right",
                                    fontWeight: 600,
                                  }}
                                >
                                  Total
                                </td>
                                <td
                                  style={{
                                    border: "1px solid #ddd",
                                    padding: "4px",
                                    fontWeight: 600,
                                  }}
                                >
                                  {quotation.financialInvestment
                                    .reduce(
                                      (sum: number, it: any) =>
                                        sum + (Number(it.total) || 0),
                                      0
                                    )
                                    .toFixed(2)}
                                </td>
                              </tr>
                            )}
                        </tbody>
                      </table>
                    </div>

                    {/* HANDLES */}
                    {[
                      "top-left",
                      "top",
                      "top-right",
                      "right",
                      "bottom-right",
                      "bottom",
                      "bottom-left",
                      "left",
                    ].map((h) => {
                      const style: any = {
                        position: "absolute",
                        width: 12,
                        height: 12,
                        background: "#fff",
                        border: "1px solid #0d9488",
                        borderRadius: 6,
                      };

                      if (h === "top-left")
                        Object.assign(style, {
                          left: -6,
                          top: -6,
                          cursor: "nwse-resize",
                        });
                      if (h === "top")
                        Object.assign(style, {
                          top: -6,
                          left: "50%",
                          transform: "translateX(-50%)",
                          cursor: "ns-resize",
                        });
                      if (h === "top-right")
                        Object.assign(style, {
                          right: -6,
                          top: -6,
                          cursor: "nesw-resize",
                        });
                      if (h === "right")
                        Object.assign(style, {
                          right: -6,
                          top: "50%",
                          transform: "translateY(-50%)",
                          cursor: "ew-resize",
                        });
                      if (h === "bottom-right")
                        Object.assign(style, {
                          right: -6,
                          bottom: -6,
                          cursor: "nwse-resize",
                        });
                      if (h === "bottom")
                        Object.assign(style, {
                          bottom: -6,
                          left: "50%",
                          transform: "translateX(-50%)",
                          cursor: "ns-resize",
                        });
                      if (h === "bottom-left")
                        Object.assign(style, {
                          left: -6,
                          bottom: -6,
                          cursor: "nesw-resize",
                        });
                      if (h === "left")
                        Object.assign(style, {
                          left: -6,
                          top: "50%",
                          transform: "translateY(-50%)",
                          cursor: "ew-resize",
                        });

                      return (
                        <div
                          key={h}
                          data-handle={h}
                          onPointerDown={(e) => startTableResize(e, h)}
                          style={style}
                        ></div>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}

            {pageCanvases.length === 0 && (
              <div className="text-slate-600">Loading PDF…</div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default PDFEditor;
