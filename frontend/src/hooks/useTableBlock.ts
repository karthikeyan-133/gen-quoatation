// src/hooks/useTableBlock.ts
import { useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";

export interface TableBlockState {
  page: number;
  x: number;
  y: number;
  width: number;
  height: number;
  visible: boolean;
}

interface TableDragState {
  offsetX: number;
  offsetY: number;
}

interface TableResizeState {
  handle: string;
  startX: number;
  startY: number;
  startW: number;
  startH: number;
  startXpos: number;
  startYpos: number;
}

export function useTableBlock(
  pageContainersRef: React.MutableRefObject<
    Record<number, HTMLDivElement | null>
  >,
  defaultWidth: number,
  defaultHeight: number
) {
  const [tableBlock, setTableBlock] = useState<TableBlockState>({
    page: 1,
    x: 40,
    y: 120,
    width: defaultWidth,
    height: defaultHeight,
    visible: false,
  });

  const dragRef = useRef<TableDragState | null>(null);
  const resizeRef = useRef<TableResizeState | null>(null);

  useEffect(() => {
    const move = (e: PointerEvent) => {
      // dragging
      if (dragRef.current) {
        const { offsetX, offsetY } = dragRef.current;

        setTableBlock((tb) => {
          const container = pageContainersRef.current[tb.page];
          if (!container) return tb;

          const rect = container.getBoundingClientRect();
          let newX = e.clientX - rect.left - offsetX;
          let newY = e.clientY - rect.top - offsetY;

          // basic clamp inside page
          newX = Math.max(0, newX);
          newY = Math.max(0, newY);

          return { ...tb, x: newX, y: newY };
        });

        return;
      }

      // resizing
      if (resizeRef.current) {
        const r = resizeRef.current;
        const dx = e.clientX - r.startX;
        const dy = e.clientY - r.startY;

        setTableBlock((tb) => {
          let width = r.startW;
          let height = r.startH;
          let x = r.startXpos;
          let y = r.startYpos;

          const minW = 150;
          const minH = 80;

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

          if (width < minW) width = minW;
          if (height < minH) height = minH;

          return { ...tb, width, height, x, y };
        });

        return;
      }
    };

    const stop = () => {
      dragRef.current = null;
      resizeRef.current = null;
    };

    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", stop);

    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", stop);
    };
  }, [pageContainersRef]);

  const startTableDrag = (ev: ReactPointerEvent<HTMLDivElement>) => {
    const rect = ev.currentTarget.getBoundingClientRect();
    dragRef.current = {
      offsetX: ev.clientX - rect.left,
      offsetY: ev.clientY - rect.top,
    };
  };

  const startTableResize = (
    ev: ReactPointerEvent<HTMLDivElement>,
    handle: string
  ) => {
    ev.stopPropagation();
    resizeRef.current = {
      handle,
      startX: ev.clientX,
      startY: ev.clientY,
      startW: tableBlock.width,
      startH: tableBlock.height,
      startXpos: tableBlock.x,
      startYpos: tableBlock.y,
    };
  };

  const onFinancialTableDrop = (page: number, x: number, y: number) => {
    setTableBlock((prev) => ({ ...prev, page, x, y, visible: true }));
  };

  return {
    tableBlock,
    setTableBlock,
    startTableDrag,
    startTableResize,
    onFinancialTableDrop,
  };
}
