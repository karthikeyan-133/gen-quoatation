// src/components/PDFEditor.tsx
import type {
  FC,
  PointerEvent as ReactPointerEvent,
} from "react";
import { useEffect, useRef, useState } from "react";

import { useLocation } from "react-router-dom";
import { PDFDocument } from "pdf-lib";
import { Document, Page, pdfjs } from "react-pdf";

import {
  usePlacedFields,
  type FieldDefinition,
} from "../hooks/usePlacedFields";

import { useTableBlock } from "../hooks/useTableBlock";
import { embedAllFonts } from "../utils/pdfFonts";
import { drawPlacedItems, type PageMeta } from "../utils/drawFields.ts";
import { uploadGeneratedPdfToServer } from "../utils/pdfUploader.ts";
import { drawFinancialTableBlock } from "../utils/drawFinancialTable.ts";

import DragCards from "./dragCards";
import EditorToolbar from "./editorToolbar";
import "../index.css";

pdfjs.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;

const FALLBACK_FILE = "/mnt/data/QT-00003 (1).pdf"; // or your default
const DEFAULT_TABLE_W = 760;
const DEFAULT_TABLE_H = 280;
const BASE_PAGE_WIDTH = 794;

const PDFEditor: FC = () => {
  const { state } = useLocation();
  const rawFileUrl: string = (state as any)?.fileUrl || FALLBACK_FILE;
  const fileUrl = rawFileUrl.startsWith("http") ? rawFileUrl : rawFileUrl;
  const quotation: any = (state as any)?.quotation || {};

  const [numPages, setNumPages] = useState(0);
  const [pageMetas, setPageMetas] = useState<PageMeta[]>([]);

  const [scale, setScale] = useState(1.0);
  const [isMobile, setIsMobile] = useState(
    typeof window !== "undefined" ? window.innerWidth < 640 : false
  );

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 640);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const [isDraggingMobile, setIsDraggingMobile] = useState(false);
  const pageContainersRef = useRef<Record<number, HTMLDivElement | null>>({});

  const getScale = () => (isMobile ? scale : 1);

  const {
    placed,
    selectedIndex,
    setSelectedIndex,
    startPlacedDrag,
    startResize,
    startFieldPickup,
    getPickup,
    handleDropFieldLegacy,
    updatePlacedItem,
    removePlacedItem,
  } = usePlacedFields(pageContainersRef, getScale);

  const { tableBlock, startTableDrag, startTableResize, onFinancialTableDrop } =
    useTableBlock(pageContainersRef, DEFAULT_TABLE_W, DEFAULT_TABLE_H);

  const selectedItem = selectedIndex !== null ? placed[selectedIndex] : null;

  // ---------- draggable fields ----------
  const fields: FieldDefinition[] = [
    {
      key: "quotationDate",
      label: "Quotation Date",
      text: quotation.createdAt?.slice(0, 10) ?? "—",
    },
    {
      key: "validUntil",
      label: "Valid Until",
      text: quotation.validUntil?.slice(0, 10) ?? "—",
    },
    {
      key: "validUntil",
      label: "Valid Until",
      text: quotation.validUntil?.slice(0, 10) ?? "—",
    },
    {
      key: "status",
      label: "Status",
      text: quotation.status ?? "—",
    },
    // ⭐ NEW: PROPOSAL FOR
    {
      key: "proposalFor",
      label: "Proposal For",
      text: quotation.proposalFor ?? "—",
    },

    // ----- CUSTOMER -----
    {
      key: "customerName",
      label: "Customer Name",
      text: quotation.customer?.name ?? "—",
    },
    {
      key: "billingAddress",
      label: "Billing Address",
      text: quotation.customer?.address ?? "—",
    },
    {
      key: "customerPhone",
      label: "Phone",
      text: quotation.customer?.phone ?? "—",
    },
    {
      key: "customerEmail",
      label: "Email",
      text: quotation.customer?.email ?? "—",
    },
    {
      key: "contactPerson",
      label: "Contact Person",
      text: quotation.customer?.contactPerson?.name ?? "—",
    },
    {
      key: "contactDesignation",
      label: "Designation",
      text: quotation.customer?.contactPerson?.designation ?? "—",
    },

    // ----- PRODUCT / SERVICES -----
    {
      key: "productCategory",
      label: "Product Category",
      text: quotation.productServices?.[0]?.category ?? "—",
    },
    {
      key: "productDescription",
      label: "Description",
      text: quotation.productServices?.[0]?.description ?? "—",
    },
    {
      key: "projectTimeline",
      label: "Timeline",
      text: quotation.productServices?.[0]?.timeline ?? "—",
    },
    {
      key: "deliveryTerms",
      label: "Delivery Terms",
      text: quotation.productServices?.[0]?.delivery ?? "—",
    },

    // ----- FINANCIAL TABLE (special block) -----
    {
      key: "financialTable",
      label: "Financial Investments Table",
      text: "Drag to place the table on the PDF",
    },

    {
      key: "executive",
      label: "Executive",
      text: (() => {
        const exec = quotation.executives?.[0];
        if (!exec) return "Executive details not provided";

        const lines = [
          exec.name && `Name: ${exec.name}`,
          exec.designation && `Designation: ${exec.designation}`,
          exec.department && `Department: ${exec.department}`,
          exec.email && `Email: ${exec.email}`,
          exec.phone && `Phone: ${exec.phone}`,
        ].filter(Boolean);

        return lines.length > 0
          ? lines.join("\n")
          : "Executive details not provided";
      })(),
    },

    // ----- TERMS -----
    {
      key: "specialTerms",
      label: "Special Terms",
      text: quotation.terms?.notes ?? "—",
    },
    {
      key: "paymentTerms",
      label: "Payment Terms",
      text: quotation.terms?.payment ?? "—",
    },
    {
      key: "warrantyPeriod",
      label: "Warranty Period",
      text: quotation.terms?.warranty ?? "—",
    },

    // ----- BANK DETAILS -----
    {
      key: "bankDetails",
      label: "Bank Details",
      text: `Bank: ${quotation.bankDetails?.bankName ?? "—"}
Account: ${quotation.bankDetails?.accountNumber ?? "—"}
IBAN: ${quotation.bankDetails?.ibanNumber ?? "—"}`,
    },
  ];

  const handlePageRenderSuccess =
    (pageNumber: number) =>
    (page: any): void => {
      const { width, height, originalWidth, originalHeight } = page;
      const s = width / originalWidth;

      setPageMetas((prev) =>
        [
          ...prev.filter((p) => p.pageNumber !== pageNumber),
          {
            pageNumber,
            width,
            height,
            originalWidth,
            originalHeight,
            scale: s,
          },
        ].sort((a, b) => a.pageNumber - b.pageNumber)
      );
    };

  const handleExportAndSave = async () => {
    try {
      const res = await fetch(fileUrl);
      const bytes = await res.arrayBuffer();

      const pdfDoc = await PDFDocument.load(bytes);
      const fonts = await embedAllFonts(pdfDoc);

      // 1) draw normal text fields
      drawPlacedItems(pdfDoc, placed, pageMetas, fonts);

      // 2) draw financial investments table (our HTML-like block)
      if (
        tableBlock.visible &&
        Array.isArray(quotation.financialInvestment) &&
        quotation.financialInvestment.length > 0
      ) {
        drawFinancialTableBlock(
          pdfDoc,
          tableBlock,
          quotation.financialInvestment,
          pageMetas,
          fonts
        );
      }

      const savedBytes = await pdfDoc.save();
      const uint8 = new Uint8Array(savedBytes);

      const name = quotation.quotationNumber || "Quotation";
      const blob = new Blob([uint8], { type: "application/pdf" });

      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `${name}.pdf`;
      link.click();

      if (quotation?._id) {
        await uploadGeneratedPdfToServer(quotation._id, uint8, name);
        alert("PDF saved to server.");
      } else {
        alert("PDF downloaded.");
      }
    } catch (err) {
      console.error(err);
      alert("Failed to export PDF");
    }
  };

  const pickup = getPickup?.();

  useEffect(() => {
    const up = () => {
      if (isDraggingMobile) setIsDraggingMobile(false);
    };
    window.addEventListener("pointerup", up);
    return () => window.removeEventListener("pointerup", up);
  }, [isDraggingMobile]);

  return (
    <div className="h-screen w-full bg-slate-100 flex flex-col">
      {/* ===== HEADER ===== */}
      <div className="px-4 sm:px-6 lg:px-8 pt-14 pb-3">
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
            Export &amp; Save PDF
          </button>
        </div>
      </div>

      {/* ===== TOOLBAR BELOW HEADER ===== */}
      <div className="px-4 sm:px-6 lg:px-8 mb-4">
        <EditorToolbar
          item={selectedItem}
          update={(patch) => {
            if (selectedIndex !== null) updatePlacedItem(selectedIndex, patch);
          }}
          deleteItem={() => {
            if (selectedIndex !== null) {
              removePlacedItem(selectedIndex);
              setSelectedIndex(null);
            }
          }}
        />
      </div>

      <div className="border-b mx-4 sm:mx-6 lg:mx-8 mb-3" />

      {/* ===== MAIN AREA ===== */}
      <div
        className={`flex-1 flex flex-col lg:flex-row gap-5 px-4 sm:px-6 lg:px-8 pb-8 overflow-hidden ${
          isDraggingMobile ? "touch-none" : ""
        }`}
      >
        {/* LEFT: draggable fields */}
        <DragCards
          fields={fields}
          startFieldPickup={(f, x, y) => {
            startFieldPickup(f, x, y);
            if (isMobile) setIsDraggingMobile(true);
          }}
        />

        {/* RIGHT: PDF viewer */}
        <main className="w-full lg:flex-1 lg:max-w-[50%] flex flex-col items-center overflow-auto">
          {/* Mobile zoom controls */}
          <div className="flex items-center gap-3 mb-4 mt-2 sm:hidden">
            <button
              onClick={() =>
                setScale((p) => Math.max(Number((p - 0.1).toFixed(2)), 0.2))
              }
              className="px-3 py-1 bg-slate-200 rounded"
            >
              -
            </button>
            <span className="text-sm font-semibold">
              {Math.round(scale * 100)}%
            </span>
            <button
              onClick={() =>
                setScale((p) => Math.min(Number((p + 0.1).toFixed(2)), 3))
              }
              className="px-3 py-1 bg-slate-200 rounded"
            >
              +
            </button>
            <button
              onClick={() => setScale(1)}
              className="px-3 py-1 bg-slate-200 rounded text-xs"
            >
              Reset
            </button>
          </div>

          {/* PDF container */}
          <div className="flex flex-col items-center w-full">
            <div
              className="relative w-full flex justify-center overflow-auto"
              style={{ touchAction: isDraggingMobile ? "none" : undefined }}
            >
              <div
                style={{
                  transform: `scale(${getScale()})`,
                  transformOrigin: "top center",
                  transition: "transform 0.12s ease",
                  width: `${BASE_PAGE_WIDTH}px`,
                }}
              >
                <Document
                  file={fileUrl}
                  onLoadSuccess={({ numPages }) => setNumPages(numPages)}
                  loading={
                    <div className="text-slate-600 p-6 text-sm">
                      Loading PDF…
                    </div>
                  }
                  error={
                    <div className="text-red-600 p-6 text-sm">
                      Failed to load PDF
                    </div>
                  }
                >
                  {Array.from({ length: numPages }, (_, i) => {
                    const page = i + 1;

                    return (
                      <div
                        key={page}
                        ref={(el) => {
                          pageContainersRef.current[page] = el;
                        }}
                        className="relative mx-auto bg-white shadow-xl rounded-xl p-3"
                        style={{ width: BASE_PAGE_WIDTH, marginBottom: 24 }}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) =>
                          handleDropFieldLegacy(
                            e as any,
                            page,
                            fields,
                            onFinancialTableDrop
                          )
                        }
                      >
                        <Page
                          pageNumber={page}
                          width={BASE_PAGE_WIDTH}
                          renderTextLayer={false}
                          renderAnnotationLayer={false}
                          onRenderSuccess={handlePageRenderSuccess(page)}
                        />

                        {/* ===== overlay for table + fields ===== */}
                        <div className="absolute inset-0">
                          {/* FINANCIAL TABLE BLOCK */}
                          {tableBlock.visible && tableBlock.page === page && (
                            <div
                              className="table-block"
                              style={{
                                position: "absolute",
                                top: tableBlock.y,
                                left: tableBlock.x,
                                width: tableBlock.width,
                                height: tableBlock.height,
                                zIndex: 300,
                                background: "rgba(240,253,250,0.7)",
                                borderRadius: 12,
                                border: "2px dashed #14b8a6",
                                overflow: "hidden",
                              }}
                              onPointerDown={(e) => {
                                e.stopPropagation();
                                startTableDrag(e);
                              }}
                            >
                              {/* block header */}
                              <div className="px-3 py-1 bg-teal-100 text-teal-800 text-xs font-semibold border-b border-teal-200">
                                Financial Investments — drag &amp; resize
                              </div>

                              {/* TABLE PREVIEW (same as exported styling) */}
                              <div
                                className="bg-white"
                                style={{
                                  width: "100%",
                                  height: tableBlock.height - 28,
                                  padding: "10px",
                                  overflow: "auto",
                                }}
                              >
                                <table
                                  style={{
                                    width: "100%",
                                    borderCollapse: "collapse",
                                    fontSize: "12px",
                                    textAlign: "center",
                                  }}
                                >
                                  <thead>
                                    <tr>
                                      <th
                                        style={{
                                          width: 60,
                                          background: "#0398D4",
                                          color: "white",
                                          padding: 8,
                                          border: "1px solid #cbd5e1",
                                          fontWeight: 700,
                                        }}
                                      >
                                        SL.NO
                                      </th>
                                      <th
                                        style={{
                                          width: 330,
                                          background: "#0398D4",
                                          color: "white",
                                          padding: 8,
                                          border: "1px solid #cbd5e1",
                                          fontWeight: 700,
                                          textAlign: "left",
                                        }}
                                      >
                                        Particulars
                                      </th>
                                      <th
                                        style={{
                                          width: 70,
                                          background: "#0398D4",
                                          color: "white",
                                          padding: 8,
                                          border: "1px solid #cbd5e1",
                                          fontWeight: 700,
                                        }}
                                      >
                                        QTN
                                      </th>
                                      <th
                                        style={{
                                          width: 100,
                                          background: "#0398D4",
                                          color: "white",
                                          padding: 8,
                                          border: "1px solid #cbd5e1",
                                          fontWeight: 700,
                                        }}
                                      >
                                        Rate
                                      </th>
                                      <th
                                        style={{
                                          width: 120,
                                          background: "#0398D4",
                                          color: "white",
                                          padding: 8,
                                          border: "1px solid #cbd5e1",
                                          fontWeight: 700,
                                        }}
                                      >
                                        Amount
                                      </th>
                                      <th
                                        style={{
                                          width: 110,
                                          background: "#0398D4",
                                          color: "white",
                                          padding: 8,
                                          border: "1px solid #cbd5e1",
                                          fontWeight: 700,
                                        }}
                                      >
                                        Tax @ 5%
                                      </th>
                                      <th
                                        style={{
                                          width: 120,
                                          background: "#0398D4",
                                          color: "white",
                                          padding: 8,
                                          border: "1px solid #cbd5e1",
                                          fontWeight: 700,
                                        }}
                                      >
                                        Total
                                      </th>
                                    </tr>
                                  </thead>

                                  <tbody>
                                    {quotation.financialInvestment?.map(
                                      (row: any, index: number) => (
                                        <tr key={index}>
                                          <td
                                            style={{
                                              background: "#E8D9FB",
                                              padding: "8px",
                                              border: "1px solid #cbd5e1",
                                            }}
                                          >
                                            {index + 1}.
                                          </td>

                                          <td
                                            style={{
                                              background: "#E8D9FB",
                                              padding: "8px",
                                              border: "1px solid #cbd5e1",
                                              textAlign: "left",
                                              whiteSpace: "pre-wrap",
                                            }}
                                          >
                                            {row.item}
                                          </td>

                                          <td
                                            style={{
                                              background: "#E8D9FB",
                                              padding: "8px",
                                              border: "1px solid #cbd5e1",
                                            }}
                                          >
                                            {row.quantity}
                                          </td>

                                          <td
                                            style={{
                                              background: "#E8D9FB",
                                              padding: "8px",
                                              border: "1px solid #cbd5e1",
                                            }}
                                          >
                                            {row.rate}
                                          </td>

                                          <td
                                            style={{
                                              background: "#E8D9FB",
                                              padding: "8px",
                                              border: "1px solid #cbd5e1",
                                            }}
                                          >
                                            {row.quantity * row.rate}
                                          </td>

                                          <td
                                            style={{
                                              background: "#E8D9FB",
                                              padding: "8px",
                                              border: "1px solid #cbd5e1",
                                            }}
                                          >
                                            {row.tax}
                                          </td>

                                          <td
                                            style={{
                                              background: "#E8D9FB",
                                              padding: "8px",
                                              border: "1px solid #cbd5e1",
                                              fontWeight: 600,
                                            }}
                                          >
                                            {row.total}
                                          </td>
                                        </tr>
                                      )
                                    )}
                                  </tbody>

                                  <tfoot>
                                    <tr>
                                      <td
                                        colSpan={6}
                                        style={{
                                          background: "#FFFFFF",
                                          padding: "8px",
                                          border: "2px solid #7EA6FF",
                                          fontWeight: 700,
                                          textAlign: "center",
                                        }}
                                      >
                                        Total
                                      </td>
                                      <td
                                        style={{
                                          background: "#FFFFFF",
                                          padding: "8px",
                                          border: "2px solid #7EA6FF",
                                          fontWeight: 700,
                                        }}
                                      >
                                        {quotation.financialInvestment?.reduce(
                                          (sum: number, r: any) =>
                                            sum + (r.total || 0),
                                          0
                                        )}
                                      </td>
                                    </tr>
                                  </tfoot>
                                </table>
                              </div>

                              {/* resize handles */}
                              {[
                                "top-left",
                                "top",
                                "top-right",
                                "right",
                                "bottom-right",
                                "bottom",
                                "bottom-left",
                                "left",
                              ].map((handle) => (
                                <div
                                  key={handle}
                                  className={`resize-handle ${handle}`}
                                  onPointerDown={(e) =>
                                    startTableResize(e, handle)
                                  }
                                />
                              ))}
                            </div>
                          )}

                          {/* TEXT FIELDS */}
                          {placed
                            .filter((x) => x.page === page)
                            .map((it, idx) => {
                              const isSelected = selectedIndex === idx;

                              return (
                                <div
                                  key={idx}
                                  onPointerDown={(e) => {
                                    e.stopPropagation();
                                    if (isMobile) setIsDraggingMobile(true);
                                    startPlacedDrag(
                                      e as ReactPointerEvent<HTMLDivElement>,
                                      idx
                                    );
                                  }}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedIndex(idx);
                                  }}
                                  className="absolute placed-field"
                                  style={{
                                    top: it.y,
                                    left: it.x,
                                    width: it.width,
                                    height: it.height,
                                    padding: "6px 8px",
                                    background:
                                      it.background === "transparent"
                                        ? "transparent"
                                        : it.background,
                                    color: it.color,
                                    fontFamily: it.fontFamily,
                                    fontSize: it.fontSize,
                                    fontWeight: it.bold ? "700" : "400",
                                    fontStyle: it.italic ? "italic" : "normal",
                                    textDecoration: it.underline
                                      ? "underline"
                                      : "none",
                                    border: isSelected
                                      ? "2px solid #14b8a6"
                                      : "1px solid rgba(148,163,184,0.5)",
                                    borderRadius: 8,
                                    cursor: "move",
                                    whiteSpace: "pre-wrap",
                                    zIndex: isSelected ? 500 : 200,
                                  }}
                                >
                                  {/* inner text wrapper so pointer events go to the box, not the text */}
                                  <div className="content">{it.display}</div>

                                  {isSelected &&
                                    [
                                      "top-left",
                                      "top",
                                      "top-right",
                                      "right",
                                      "bottom-right",
                                      "bottom",
                                      "bottom-left",
                                      "left",
                                    ].map((h) => (
                                      <div
                                        key={h}
                                        className={`resize-handle ${h}`}
                                        onPointerDown={(e) =>
                                          startResize(e as any, idx, h)
                                        }
                                      />
                                    ))}
                                </div>
                              );
                            })}
                        </div>
                      </div>
                    );
                  })}
                </Document>
              </div>
            </div>
          </div>

          {/* floating pickup preview */}
          {pickup && pickup.field && (
            <div
              style={{
                position: "fixed",
                left: pickup.clientX + 12,
                top: pickup.clientY + 12,
                pointerEvents: "none",
                zIndex: 9999,
              }}
            >
              <div className="p-2 bg-white border rounded shadow text-sm">
                <div className="font-semibold text-xs">
                  {pickup.field.label}
                </div>
                <div className="text-xs text-slate-600 truncate">
                  {String(pickup.field.text ?? "")}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default PDFEditor;
