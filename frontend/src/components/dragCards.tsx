// src/components/DragCards.tsx
import React from "react";
import type { FieldDefinition } from "../hooks/usePlacedFields";

interface DragCardsProps {
  fields: FieldDefinition[];
  startFieldPickup: (
    field: FieldDefinition,
    clientX: number,
    clientY: number
  ) => void;
}

const MAX_CHARS = 55; // Perfect for 120px card height

// Trim based on character limit
const trimText = (text: any) => {
  if (!text) return "—";

  const str = String(text);
  return str.length > MAX_CHARS ? str.substring(0, MAX_CHARS) + "..." : str;
};

const DragCards: React.FC<DragCardsProps> = ({ fields, startFieldPickup }) => {
  return (
    <aside className="w-full lg:flex-1 lg:max-w-[50%] bg-white border rounded-2xl shadow-sm p-6 overflow-auto">
      <h3 className="font-semibold mb-4 text-xl">Available Fields</h3>

      {/* GRID */}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3">
        {fields.map((f) => {
          const trimmed = trimText(f.text);

          return (
            <div
              key={f.key}
              draggable={f.key === "financialTable"}
              onDragStart={(e) => {
                if (f.key === "financialTable") {
                  e.dataTransfer?.setData("fieldKey", f.key);
                  e.dataTransfer.effectAllowed = "move";
                }
              }}
              onPointerDown={(e) => {
                if (f.key === "financialTable") return;

                e.preventDefault();
                startFieldPickup(f, (e as any).clientX, (e as any).clientY);
              }}
              className={`p-4 border rounded-xl shadow-sm cursor-pointer transition-all duration-200 hover:shadow-md hover:-translate-y-1 ${
                f.key === "financialTable"
                  ? "bg-amber-50 border-amber-300 hover:bg-amber-100"
                  : "bg-white border-slate-300 hover:bg-emerald-50"
              }`}
              style={{
                height: "120px", // FIXED SMALL HEIGHT
                overflow: "hidden", // No expansion
                display: "flex",
                flexDirection: "column",
                justifyContent: "flex-start",
              }}
            >
              {/* Title */}
              <div className="font-semibold text-[16px] mb-1 text-center truncate">
                {f.label}
              </div>

              {/* Trimmed content */}
              <div
                className="text-[14px] text-slate-700"
                style={{
                  whiteSpace: "pre-wrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {trimmed}
              </div>
            </div>
          );
        })}
      </div>
    </aside>
  );
};

export default DragCards;
