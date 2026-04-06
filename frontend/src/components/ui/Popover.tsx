import { createPortal } from "react-dom";
import { useAnchoredPopover } from "@/hooks/useAnchoredPopover";
import { UI_LAYERS } from "@/utils/ui-layers";
import type { RefObject, ReactNode, CSSProperties } from "react";

// ---------------------------------------------------------------------------
// Popover — thành phần popover dùng chung
// ---------------------------------------------------------------------------
// Mọi popover phải dùng component này, không tự ghép createPortal + useAnchoredPopover.
// Dùng portal để tách khỏi stacking context (ví dụ backdrop-blur ở header),
// đảm bảo nền không trong và thống nhất z-index.

/** Màu nền mặc định (gray-900 = rgb(17 24 39)) */
export const POPOVER_BG = "rgb(17 24 39)";

type PopoverAlign = "start" | "center" | "end";
type PopoverLayer = keyof typeof UI_LAYERS;

interface PopoverProps {
  open: boolean;
  onClose?: () => void;
  anchorRef: RefObject<HTMLElement | null>;
  children: ReactNode;
  /** Tailwind width class, e.g. "w-72", "w-96" */
  width?: string;
  /** className bổ sung (gắn vào root) */
  className?: string;
  /** style inline bổ sung */
  style?: CSSProperties;
  /** Offset neo (px), mặc định 8 */
  sideOffset?: number;
  /** Canh lề, mặc định "end" */
  align?: PopoverAlign;
  /** z-index, mặc định "workspacePopover" */
  layer?: PopoverLayer;
  /** Màu nền tuỳ chỉnh, mặc định POPOVER_BG */
  backgroundColor?: string;
}

export function Popover({
  open,
  onClose,
  anchorRef,
  children,
  width = "w-72",
  className = "",
  style,
  sideOffset = 8,
  align,
  layer = "workspacePopover",
  backgroundColor = POPOVER_BG,
}: PopoverProps) {
  const { panelRef, positionStyle } = useAnchoredPopover({
    open,
    anchorRef,
    onClose,
    sideOffset,
    align,
  });

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      ref={panelRef}
      className={`fixed isolate ${width} ${UI_LAYERS[layer]} ${className}`}
      style={{
        ...positionStyle,
        backgroundColor,
        ...style,
      }}
    >
      {children}
    </div>,
    document.body,
  );
}
