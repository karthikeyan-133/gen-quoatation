// src/components/EditorToolbar.tsx
import React from "react";
import type { PlacedItem } from "../hooks/usePlacedFields";

interface Props {
  item: PlacedItem | null;
  update: (patch: Partial<PlacedItem>) => void;
  deleteItem: () => void;
}

const EditorToolbar: React.FC<Props> = ({ item, update, deleteItem }) => {
  if (!item) return null;

  return (
    <div className="bg-white border rounded-2xl shadow-sm px-4 py-2 flex flex-wrap items-center gap-3 text-sm">
      {/* Label */}
      <div className="font-semibold text-slate-700">
        Editing: <span className="text-emerald-600">{item.label}</span>
      </div>

      {/* Font family */}
      <select
        value={item.fontFamily}
        onChange={(e) => update({ fontFamily: e.target.value as any })}
        className="border rounded px-2 py-1 text-xs"
      >
        <option value="Helvetica">Helvetica</option>
        <option value="TimesRoman">Times</option>
        <option value="Courier">Courier</option>
      </select>

      {/* Font size */}
      <div className="flex items-center gap-1">
        <button
          onClick={() =>
            update({ fontSize: Math.max(6, (item.fontSize || 12) - 1) })
          }
          className="px-2 py-1 border rounded text-xs"
        >
          -
        </button>
        <input
          type="number"
          value={item.fontSize}
          min={6}
          max={72}
          onChange={(e) => update({ fontSize: Number(e.target.value) })}
          className="w-14 border rounded px-1 py-1 text-xs text-center"
        />
        <button
          onClick={() => update({ fontSize: (item.fontSize || 12) + 1 })}
          className="px-2 py-1 border rounded text-xs"
        >
          +
        </button>
      </div>

      {/* Bold */}
      <button
        onClick={() => update({ bold: !item.bold })}
        className={`px-2 py-1 rounded border text-xs font-bold ${
          item.bold ? "bg-emerald-500 text-white" : "bg-slate-50"
        }`}
      >
        B
      </button>

      {/* Italic */}
      <button
        onClick={() => update({ italic: !item.italic })}
        className={`px-2 py-1 rounded border text-xs italic ${
          item.italic ? "bg-emerald-500 text-white" : "bg-slate-50"
        }`}
      >
        I
      </button>

      {/* Underline */}
      <button
        onClick={() => update({ underline: !item.underline })}
        className={`px-2 py-1 rounded border text-xs underline ${
          item.underline ? "bg-emerald-500 text-white" : "bg-slate-50"
        }`}
      >
        U
      </button>

      {/* Text Color */}
      <div className="flex items-center gap-1">
        <span className="text-[11px] text-slate-500">Text</span>
        <input
          type="color"
          value={item.color}
          onChange={(e) => update({ color: e.target.value })}
          className="w-6 h-6 border rounded"
        />
      </div>

      {/* Background */}
      <div className="flex items-center gap-1">
        <span className="text-[11px] text-slate-500">BG</span>
        <input
          type="color"
          value={
            item.background === "transparent" ? "#ffffff" : item.background
          }
          onChange={(e) => update({ background: e.target.value })}
          className="w-6 h-6 border rounded"
        />
        <button
          onClick={() => update({ background: "transparent" })}
          className="px-2 py-1 border rounded text-[11px]"
        >
          None
        </button>
      </div>

      {/* Delete */}
      <button
        onClick={deleteItem}
        className="ml-auto px-3 py-1 bg-red-500 text-white rounded-full text-xs"
      >
        Delete
      </button>
    </div>
  );
};

export default EditorToolbar;
