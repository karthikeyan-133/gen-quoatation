// src/hooks/usePlacedFields.ts
import { useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";

export type FontFamily = "Helvetica" | "TimesRoman" | "Courier";

export interface PlacedItem {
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
}

export interface FieldDefinition {
  key: string;
  label: string;
  text: any;
}

export function usePlacedFields(
  pageContainersRef: React.MutableRefObject<
    Record<number, HTMLDivElement | null>
  >,
  getScale: () => number = () => 1
) {
  const [placed, setPlaced] = useState<PlacedItem[]>([]);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const draggingRef = useRef<{
    idx: number;
    page: number;
    offsetX: number;
    offsetY: number;
  } | null>(null);

  const resizeRef = useRef<{
    idx: number;
    handle: string;
    startW: number;
    startH: number;
    startLeft: number;
    startTop: number;
    startPointerX: number;
    startPointerY: number;
  } | null>(null);

  const pickupRef = useRef<{
    field: FieldDefinition | null;
    clientX: number;
    clientY: number;
  } | null>(null);
  const [, setPickupTick] = useState(0);

  const setPickup = (field: FieldDefinition | null, cx = 0, cy = 0) => {
    pickupRef.current = field ? { field, clientX: cx, clientY: cy } : null;
    setPickupTick((t) => t + 1);
  };

  const getPickup = () => pickupRef.current;

  const getPageCanvasRect = (pageNum: number): DOMRect | null => {
    const container = pageContainersRef.current[pageNum];
    if (!container) return null;

    try {
      const canvas = container.querySelector(
        "canvas.react-pdf__Page__canvas"
      ) as HTMLCanvasElement | null;
      if (canvas) return canvas.getBoundingClientRect();

      const fallback = container.querySelector(
        ".react-pdf__Page"
      ) as HTMLElement | null;
      if (fallback) return fallback.getBoundingClientRect();
    } catch {}

    return container.getBoundingClientRect();
  };

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      // DRAGGING
      if (draggingRef.current) {
        const ref = draggingRef.current;
        const rect = getPageCanvasRect(ref.page);
        if (!rect) return;

        const scale = getScale();
        const px = (e.clientX - rect.left) / scale;
        const py = (e.clientY - rect.top) / scale;

        const newX = px - ref.offsetX;
        const newY = py - ref.offsetY;

        setPlaced((prev) =>
          prev.map((p, i) =>
            i === ref.idx
              ? {
                  ...p,
                  x: Math.max(2, newX),
                  y: Math.max(2, newY),
                }
              : p
          )
        );
        return;
      }

      // RESIZING
      if (resizeRef.current) {
        const r = resizeRef.current;
        const item = placed[r.idx];
        const rect = getPageCanvasRect(item.page);
        if (!rect) return;

        const scale = getScale();
        const px = (e.clientX - rect.left) / scale;
        const py = (e.clientY - rect.top) / scale;

        const dx = px - r.startPointerX;
        const dy = py - r.startPointerY;

        setPlaced((prev) =>
          prev.map((p, i) => {
            if (i !== r.idx) return p;

            let width = r.startW;
            let height = r.startH;
            let x = r.startLeft;
            let y = r.startTop;

            if (r.handle.includes("right")) width = r.startW + dx;
            if (r.handle.includes("left")) {
              width = r.startW - dx;
              x = r.startLeft + dx;
            }
            if (r.handle.includes("bottom")) height = r.startH + dy;
            if (r.handle.includes("top")) {
              height = r.startH - dy;
              y = r.startTop + dy;
            }

            width = Math.max(40, width);
            height = Math.max(20, height);

            return { ...p, width, height, x, y };
          })
        );

        return;
      }

      // floating pickup preview
      if (pickupRef.current) {
        pickupRef.current.clientX = e.clientX;
        pickupRef.current.clientY = e.clientY;
        setPickupTick((t) => t + 1);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      draggingRef.current = null;
      resizeRef.current = null;

      const pickup = pickupRef.current;
      if (!pickup || !pickup.field) return;

      // financialTable is handled separately via HTML5 drag
      if (pickup.field.key === "financialTable") {
        pickupRef.current = null;
        return;
      }

      let foundPage: number | null = null;
      let rect: DOMRect | null = null;

      for (const key of Object.keys(pageContainersRef.current)) {
        const pn = Number(key);
        const r = getPageCanvasRect(pn);
        if (!r) continue;

        if (
          e.clientX >= r.left &&
          e.clientX <= r.right &&
          e.clientY >= r.top &&
          e.clientY <= r.bottom
        ) {
          foundPage = pn;
          rect = r;
          break;
        }
      }

      if (rect && foundPage) {
        const scale = getScale();
        const px = (e.clientX - rect.left) / scale;
        const py = (e.clientY - rect.top) / scale;

        const newItem: PlacedItem = {
          key: pickup.field.key,
          label: pickup.field.label,
          text: String(pickup.field.text ?? ""),
          display: `${pickup.field.label}: ${pickup.field.text ?? ""}`,
          x: px,
          y: py,
          page: foundPage,
          fontFamily: "Helvetica",
          fontSize: 14,
          color: "#000000",
          background: "transparent",
          bold: false,
          italic: false,
          underline: false,
          width: 260,
          height: 32,
        };

        setPlaced((prev) => {
          const next = [...prev, newItem];
          const newIndex = next.length - 1;

          setSelectedIndex(newIndex);

          return next;
        });
      }

      pickupRef.current = null;
    };

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
    };
  }, [placed, pageContainersRef, getScale]);

  const startPlacedDrag = (
    ev: ReactPointerEvent<HTMLDivElement>,
    index: number
  ) => {
    if (resizeRef.current) return;

    const item = placed[index];
    const rect = getPageCanvasRect(item.page);
    if (!rect) return;

    const scale = getScale();
    const px = (ev.clientX - rect.left) / scale;
    const py = (ev.clientY - rect.top) / scale;

    draggingRef.current = {
      idx: index,
      page: item.page,
      offsetX: px - item.x,
      offsetY: py - item.y,
    };

    setSelectedIndex(index);
  };

  const startResize = (
    ev: ReactPointerEvent<HTMLDivElement>,
    index: number,
    handle: string
  ) => {
    ev.preventDefault();
    ev.stopPropagation();

    const item = placed[index];
    const rect = getPageCanvasRect(item.page);
    if (!rect) return;

    const scale = getScale();
    const px = (ev.clientX - rect.left) / scale;
    const py = (ev.clientY - rect.top) / scale;

    resizeRef.current = {
      idx: index,
      handle,
      startW: item.width,
      startH: item.height,
      startLeft: item.x,
      startTop: item.y,
      startPointerX: px,
      startPointerY: py,
    };

    setSelectedIndex(index);
  };

  const startFieldPickup = (field: FieldDefinition, x: number, y: number) =>
    setPickup(field, x, y);

  const cancelFieldPickup = () => setPickup(null);

  const handleDropFieldLegacy = (
    e: DragEvent,
    pageNumber: number,
    fields: FieldDefinition[],
    onFinancialTableDrop?: (page: number, x: number, y: number) => void
  ) => {
    e.preventDefault();

    const key = (e as any).dataTransfer?.getData("fieldKey");
    if (!key) return;

    const field = fields.find((f) => f.key === key);
    if (!field) return;

    const rect = getPageCanvasRect(pageNumber);
    if (!rect) return;

    const scale = getScale();
    const x = (e.clientX - rect.left) / scale;
    const y = (e.clientY - rect.top) / scale;

    if (key === "financialTable" && onFinancialTableDrop) {
      onFinancialTableDrop(pageNumber, x, y);
      return;
    }

    const newItem: PlacedItem = {
      key: field.key,
      label: field.label,
      text: String(field.text ?? ""),
      display: `${field.label}: ${field.text ?? ""}`,
      x,
      y,
      page: pageNumber,
      fontFamily: "Helvetica",
      fontSize: 14,
      color: "#000",
      background: "transparent",
      bold: false,
      italic: false,
      underline: false,
      width: 260,
      height: 32,
    };

    setPlaced((prev) => [...prev, newItem]);
  };

  const updatePlacedItem = (index: number, patch: Partial<PlacedItem>) => {
    setPlaced((prev) =>
      prev.map((it, i) => (i === index ? { ...it, ...patch } : it))
    );
  };

  const removePlacedItem = (index: number) => {
    setPlaced((prev) => prev.filter((_, i) => i !== index));
  };

  return {
    placed,
    setPlaced,
    selectedIndex,
    setSelectedIndex,
    startPlacedDrag,
    startResize,
    startFieldPickup,
    cancelFieldPickup,
    getPickup,
    handleDropFieldLegacy,
    updatePlacedItem,
    removePlacedItem,
  };
}
