// src/components/pdfEditor.tsx
import type {
  FC,
  DragEvent as ReactDragEvent,
  PointerEvent as ReactPointerEvent,
} from "react";
import React, { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { PDFDocument, StandardFonts, rgb, PDFFont } from "pdf-lib";
import { Document, Page, pdfjs } from "react-pdf";
import { uploadGeneratedPdf } from "../api/quotationApi";

pdfjs.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;

const FALLBACK_FILE =
  "http://localhost:5000/uploads/templates/Techzon_Quotation_1763720884394.pdf";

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

type PageMeta = {
  pageNumber: number;
  width: number;
  height: number;
  originalWidth: number;
  originalHeight: number;
  scale: number;
};

const PDFEditor: FC = () => {
  const { state } = useLocation();
  const rawFileUrl: string = (state as any)?.fileUrl || FALLBACK_FILE;

  const fileUrl =
    rawFileUrl.startsWith("http://") || rawFileUrl.startsWith("https://")
      ? rawFileUrl
      : `http://localhost:5000${rawFileUrl}`;

  const quotation: any = (state as any)?.quotation || {};

  const [numPages, setNumPages] = useState<number>(0);
  const [pageMetas, setPageMetas] = useState<PageMeta[]>([]);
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

  const draggingRef = useRef<{
    idx: number;
    page: number;
    offsetX: number;
    offsetY: number;
  } | null>(null);

  const tableDragRef = useRef<{ offsetX: number; offsetY: number } | null>(
    null
  );
  const tableResizeRef = useRef<{
    handle: string;
    startX: number;
    startY: number;
    startW: number;
    startH: number;
    startXpos: number;
    startYpos: number;
  } | null>(null);

  const pageContainersRef = useRef<Record<number, HTMLDivElement | null>>({});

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
    {
      key: "validUntil",
      label: "Valid Until",
      text: quotation.validUntil?.slice(0, 10),
    },
    {
      key: "status",
      label: "Status",
      text: quotation.status,
    },

    // ---- CUSTOMER ----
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
    { key: "customerPhone", label: "Phone", text: quotation.customer?.phone },
    { key: "customerEmail", label: "Email", text: quotation.customer?.email },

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

    // ---- PRODUCT / SERVICE ----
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

    // ---- FINANCIAL ----
    {
      key: "financialTable",
      label: "Financial Investment Table",
      text: "[Drag Table]",
    },

    // ---- EXECUTIVE ----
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

    // ---- TERMS ----
    {
      key: "specialTerms",
      label: "Special Terms",
      text: quotation.terms?.notes,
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

    // ---- BANK DETAILS ----
    {
      key: "bankName",
      label: "Bank Name",
      text: quotation.bankDetails?.bankName,
    },
    {
      key: "accountNumber",
      label: "Account Number",
      text: quotation.bankDetails?.accountNumber,
    },
    {
      key: "ibanNumber",
      label: "IBAN Number",
      text: quotation.bankDetails?.ibanNumber,
    },
  ];

  // ---------------- DRAG START ----------------
  const onFieldDragStart = (e: ReactDragEvent<HTMLDivElement>, f: any) => {
    e.dataTransfer.setData("fieldKey", f.key);
  };

  // ---------------- DROP TO PAGE WRAPPER ----------------
  const onDropToPage = (
    e: ReactDragEvent<HTMLDivElement>,
    pageNumber: number
  ) => {
    e.preventDefault();
    const key = e.dataTransfer.getData("fieldKey");
    const field = fields.find((f) => f.key === key);
    if (!field) return;

    const container = pageContainersRef.current[pageNumber];
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (key === "financialTable") {
      setTableBlock((prev) => ({
        ...prev,
        page: pageNumber,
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
      page: pageNumber,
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

    setPlaced((prev) => {
      const next = [...prev, newItem];
      setSelectedIndex(next.length - 1);
      return next;
    });
  };

  // ---------------- DRAG PLACED ITEM ----------------
  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (!draggingRef.current) return;

      const { idx, offsetX, offsetY, page } = draggingRef.current;
      const container = pageContainersRef.current[page];
      if (!container) return;

      const rect = container.getBoundingClientRect();
      const x = e.clientX - rect.left - offsetX;
      const y = e.clientY - rect.top - offsetY;

      setPlaced((prev) => prev.map((p, i) => (i === idx ? { ...p, x, y } : p)));
    };

    const stop = () => {
      draggingRef.current = null;
    };

    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", stop);

    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", stop);
    };
  }, []);

  const startPlacedDrag = (
    ev: ReactPointerEvent<HTMLDivElement>,
    index: number
  ) => {
    const rect = ev.currentTarget.getBoundingClientRect();
    const item = placed[index];

    draggingRef.current = {
      idx: index,
      page: item.page,
      offsetX: ev.clientX - rect.left,
      offsetY: ev.clientY - rect.top,
    };

    setSelectedIndex(index);
  };

  // ---------------- TABLE MOVE + RESIZE ----------------
  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (tableDragRef.current) {
        const { offsetX, offsetY } = tableDragRef.current;

        setTableBlock((tb) => {
          const container = pageContainersRef.current[tb.page];
          if (!container) return tb;

          const rect = container.getBoundingClientRect();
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
          let { width, height, x, y } = tb;

          if (r.handle.includes("right")) width = r.startW + dx;
          if (r.handle.includes("left")) {
            width = r.startW - dx;
            x = r.startXpos + dx;
          }
          if (r.handle.includes("bottom")) height = r.startH + dy;
          if (r.handle.includes("top")) {
            height = r.startH - dy;
            y = r.startYpos + dy;
          }

          return { ...tb, width, height, x, y };
        });
      }
    };

    const stop = (e: PointerEvent) => {
      if (tableDragRef.current) {
        const { offsetX, offsetY } = tableDragRef.current;

        for (const pageKey of Object.keys(pageContainersRef.current)) {
          const pageNum = Number(pageKey);
          const container = pageContainersRef.current[pageNum];
          if (!container) continue;

          const rect = container.getBoundingClientRect();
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
              page: pageNum,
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
    window.addEventListener("pointerup", stop);

    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", stop);
    };
  }, []);

  const startTableDrag = (ev: ReactPointerEvent<HTMLDivElement>) => {
    const rect = ev.currentTarget.getBoundingClientRect();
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

  // ---------------- PAGE META (from react-pdf Page) ----------------
  const handlePageRenderSuccess = (pageNumber: number) => (page: any) => {
    const { width, height, originalWidth, originalHeight } = page;
    const scale = width / originalWidth;

    setPageMetas((prev) => {
      const filtered = prev.filter((p) => p.pageNumber !== pageNumber);
      return [
        ...filtered,
        { pageNumber, width, height, originalWidth, originalHeight, scale },
      ].sort((a, b) => a.pageNumber - b.pageNumber);
    });
  };

  // ---------------- HELPERS FOR EXPORT & SAVE ----------------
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

  // 🔹 Upload generated PDF bytes to backend
  const uploadAndSave = async (bytes: Uint8Array) => {
    if (!quotation?._id) {
      console.error("Missing quotation _id, cannot save PDF");
      return;
    }

    const fileName = quotation.quotationNumber?.trim() || "Quotation";

    const blob = new Blob([new Uint8Array(bytes)], {
      type: "application/pdf",
    });
    const file = new File([blob], `${fileName}.pdf`, {
      type: "application/pdf",
    });

    try {
      const res = await uploadGeneratedPdf(quotation._id, file);
      console.log("Saved generated PDF:", res);
      // Optional: you can show toast/snackbar here instead of alert
      alert("PDF exported and saved successfully.");
    } catch (err) {
      console.error("Failed to upload generated PDF:", err);
      alert("PDF downloaded but failed to save to server.");
    }
  };

  // ---------------- EXPORT + SAVE PDF ----------------
  const handleExportAndSave = async () => {
    try {
      const res = await fetch(fileUrl);
      const bytes = await res.arrayBuffer();
      const pdfDoc = await PDFDocument.load(bytes);

      // embed fonts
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
      const timesItalic = await pdfDoc.embedFont(
        StandardFonts.TimesRomanItalic
      );
      const timesBoldItalic = await pdfDoc.embedFont(
        StandardFonts.TimesRomanBoldItalic
      );

      const courier = await pdfDoc.embedFont(StandardFonts.Courier);
      const courierBold = await pdfDoc.embedFont(StandardFonts.CourierBold);
      const courierItalic = await pdfDoc.embedFont(
        StandardFonts.CourierOblique
      );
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

      // draw all fields
      placed.forEach((item) => {
        const page = pdfDoc.getPage(item.page - 1);
        const meta = pageMetas.find((p) => p.pageNumber === item.page);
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
          const w = font.widthOfTextAtSize(item.display, item.fontSize);
          page.drawLine({
            start: { x, y: y - 2 },
            end: { x: x + w, y: y - 2 },
            thickness: 0.5,
            color: rgb(color.r, color.g, color.b),
          });
        }
      });

      // TODO: draw table using tableBlock if needed

      const finalBytes = await pdfDoc.save();
      const uint8 = new Uint8Array(finalBytes);

      // 1) Trigger download
      const blob = new Blob([uint8], { type: "application/pdf" });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      const downloadName = quotation.quotationNumber?.trim() || "Quotation";
      link.download = `${downloadName}.pdf`;
      link.click();

      // 2) Upload & save to backend
      await uploadAndSave(uint8);
    } catch (err) {
      console.error("Export error:", err);
      alert("Failed to export PDF.");
    }
  };

  const selectedItem =
    selectedIndex !== null ? placed[selectedIndex] : undefined;

  // ---------------- UI ----------------
  return (
    <div className="h-screen w-full bg-slate-100 flex flex-col">
      {/* Header */}
      <div className="px-8 pt-6 pb-3">
        <div className="bg-white px-6 py-3 rounded-2xl border shadow-sm flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 bg-emerald-200 rounded-full flex items-center justify-center text-emerald-700 font-bold">
              Q
            </div>
            <div>
              <div className="text-sm font-semibold">Quotation PDF Editor</div>
              <div className="text-xs text-slate-500">
                Drag fields onto the PDF
              </div>
            </div>
          </div>

          <button
            onClick={handleExportAndSave}
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-full text-sm"
          >
            Export & Save PDF
          </button>
        </div>
      </div>

      {/* Toolbar */}
      {selectedItem && (
        <div className="sticky top-0 bg-white z-40 border-b shadow-sm px-8 py-2 flex gap-4 text-sm">
          <select
            value={selectedItem.fontFamily}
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
            className="bg-slate-200 px-2 py-1 rounded"
          >
            -
          </button>

          <span>{selectedItem.fontSize}px</span>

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
            className="bg-slate-200 px-2 py-1 rounded"
          >
            +
          </button>

          {/* Bold */}
          <button
            onClick={() =>
              setPlaced((prev) =>
                prev.map((it, i) =>
                  i === selectedIndex ? { ...it, bold: !it.bold } : it
                )
              )
            }
            className={`border px-2 py-1 rounded font-bold ${
              selectedItem.bold ? "bg-emerald-200" : "bg-slate-100"
            }`}
          >
            B
          </button>

          {/* Italic */}
          <button
            onClick={() =>
              setPlaced((prev) =>
                prev.map((it, i) =>
                  i === selectedIndex ? { ...it, italic: !it.italic } : it
                )
              )
            }
            className={`border px-2 py-1 rounded italic ${
              selectedItem.italic ? "bg-emerald-200" : "bg-slate-100"
            }`}
          >
            I
          </button>

          {/* Underline */}
          <button
            onClick={() =>
              setPlaced((prev) =>
                prev.map((it, i) =>
                  i === selectedIndex ? { ...it, underline: !it.underline } : it
                )
              )
            }
            className={`border px-2 py-1 rounded underline ${
              selectedItem.underline ? "bg-emerald-200" : "bg-slate-100"
            }`}
          >
            U
          </button>

          {/* Font Color */}
          <input
            type="color"
            value={selectedItem.color}
            onChange={(e) =>
              setPlaced((prev) =>
                prev.map((it, i) =>
                  i === selectedIndex ? { ...it, color: e.target.value } : it
                )
              )
            }
            className="w-7 h-7 border rounded"
          />

          {/* Background */}
          <input
            type="color"
            value={
              selectedItem.background === "transparent"
                ? "#ffffff"
                : selectedItem.background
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

          {/* Remove BG */}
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
            className="px-3 py-1 border rounded text-xs bg-slate-100 hover:bg-slate-200"
          >
            Remove BG
          </button>

          {/* Delete */}
          <button
            onClick={() => {
              setPlaced((prev) => prev.filter((_, i) => i !== selectedIndex));
              setSelectedIndex(null);
            }}
            className="bg-red-500 text-white px-3 py-1 rounded text-xs"
          >
            Delete
          </button>
        </div>
      )}

      <div className="border-b mx-8 mb-3" />

      {/* MAIN LAYOUT */}
      <div className="flex-1 flex gap-5 px-8 pb-8 overflow-hidden">
        {/* LEFT PANEL */}
        <aside className="w-[320px] bg-white border rounded-2xl shadow-sm p-5 overflow-auto">
          <h3 className="font-semibold mb-3">Available Fields</h3>

          <div className="grid grid-cols-3 gap-3">
            {fields.map((f) => (
              <div
                key={f.key}
                draggable
                onDragStart={(e) => onFieldDragStart(e, f)}
                className={`p-3 border rounded-xl shadow-sm text-center cursor-move text-[11px]
                  ${
                    f.key === "financialTable"
                      ? "bg-amber-50 border-amber-300"
                      : "bg-white border-slate-200 hover:bg-emerald-50"
                  }
                `}
              >
                <div className="font-semibold">{f.label}</div>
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
        <main className="flex-1 flex justify-center overflow-y-auto">
          <div className="flex flex-col items-center gap-10 w-full">
            <Document
              file={fileUrl}
              loading={<div className="text-slate-600">Loading PDF…</div>}
              error={
                <div className="text-red-500 text-sm mt-4">
                  Failed to load PDF
                </div>
              }
              onLoadSuccess={({ numPages }) => setNumPages(numPages)}
            >
              {Array.from({ length: numPages }, (_, index) => {
                const pageNumber = index + 1;

                return (
                  <div
                    key={pageNumber}
                    ref={(el) => {
                      pageContainersRef.current[pageNumber] = el;
                    }}
                    className="relative bg-white border shadow-xl rounded-xl p-3 mx-auto"
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => onDropToPage(e, pageNumber)}
                  >
                    {/* Page Badge */}
                    <div className="absolute -top-4 left-4 bg-slate-900 text-white text-[11px] px-2 py-1 rounded-full shadow">
                      Page {pageNumber}
                    </div>

                    <Page
                      pageNumber={pageNumber}
                      renderAnnotationLayer={false}
                      renderTextLayer={false}
                      onRenderSuccess={handlePageRenderSuccess(pageNumber)}
                    />

                    {/* Placed Fields */}
                    {placed
                      .map((it, i) => ({ it, i }))
                      .filter(({ it }) => it.page === pageNumber)
                      .map(({ it, i }) => (
                        <div
                          key={i}
                          onPointerDown={(e) => startPlacedDrag(e, i)}
                          onClick={() => setSelectedIndex(i)}
                          style={{
                            position: "absolute",
                            top: it.y,
                            left: it.x,
                            maxWidth: it.width,
                            minHeight: it.height,
                            padding: "6px 10px",
                            cursor: "move",
                            border:
                              selectedIndex === i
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
                          const target = e.target as HTMLElement;
                          const handle = (target as any).dataset?.handle;
                          if (!handle) startTableDrag(e);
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
                        {/* Table header */}
                        <div className="px-3 py-1 bg-teal-100 text-teal-800 text-[11px] font-semibold border-b">
                          Financial Table — drag & resize
                        </div>

                        {/* Table Preview */}
                        <div
                          className="overflow-auto p-2 bg-white"
                          style={{ height: tableBlock.height - 32 }}
                        >
                          {/* Table preview could be placed here */}
                        </div>

                        {/* Resize Handles */}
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
                          const style: React.CSSProperties = {
                            position: "absolute",
                            width: 12,
                            height: 12,
                            background: "#fff",
                            border: "1px solid #0d9488",
                            borderRadius: 6,
                          };

                          if (h === "top-left") {
                            Object.assign(style, {
                              top: -6,
                              left: -6,
                              cursor: "nwse-resize",
                            });
                          }
                          if (h === "top") {
                            Object.assign(style, {
                              top: -6,
                              left: "50%",
                              transform: "translateX(-50%)",
                              cursor: "ns-resize",
                            });
                          }
                          if (h === "top-right") {
                            Object.assign(style, {
                              top: -6,
                              right: -6,
                              cursor: "nesw-resize",
                            });
                          }
                          if (h === "right") {
                            Object.assign(style, {
                              top: "50%",
                              right: -6,
                              transform: "translateY(-50%)",
                              cursor: "ew-resize",
                            });
                          }
                          if (h === "bottom-right") {
                            Object.assign(style, {
                              bottom: -6,
                              right: -6,
                              cursor: "nwse-resize",
                            });
                          }
                          if (h === "bottom") {
                            Object.assign(style, {
                              bottom: -6,
                              left: "50%",
                              transform: "translateX(-50%)",
                              cursor: "ns-resize",
                            });
                          }
                          if (h === "bottom-left") {
                            Object.assign(style, {
                              bottom: -6,
                              left: -6,
                              cursor: "nesw-resize",
                            });
                          }
                          if (h === "left") {
                            Object.assign(style, {
                              top: "50%",
                              left: -6,
                              transform: "translateY(-50%)",
                              cursor: "ew-resize",
                            });
                          }

                          return (
                            <div
                              key={h}
                              style={style}
                              data-handle={h}
                              onPointerDown={(e) => startTableResize(e, h)}
                            />
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </Document>

            {numPages === 0 && (
              <div className="text-slate-600">Loading PDF…</div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default PDFEditor;
