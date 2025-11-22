import React from "react";
import { TableBlock } from "./usePDFEditor";

type Props = {
  quotation: any;
  tableBlock: TableBlock;
  onDragStart: (ev: React.PointerEvent<HTMLDivElement>) => void;
  onResizeStart: (ev: React.PointerEvent<HTMLDivElement>, handle: string) => void;
};

const FinancialTableOverlay: React.FC<Props> = ({
  quotation,
  tableBlock,
  onDragStart,
  onResizeStart,
}) => {
  if (!tableBlock.visible) return null;

  return (
    <div
      onPointerDown={(e) => {
        const h = (e.target as HTMLElement).dataset?.handle;
        if (!h) onDragStart(e);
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

      {/* RESIZE HANDLES */}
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
            onPointerDown={(e) => onResizeStart(e, h)}
            style={style}
          />
        );
      })}
    </div>
  );
};

export default FinancialTableOverlay;
