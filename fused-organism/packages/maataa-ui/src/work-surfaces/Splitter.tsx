import React, { useEffect, useRef, useState } from "react";
import { colorTokens } from "../tokens";

export type SplitterOrientation = "horizontal" | "vertical";
export interface SplitterPanelProps extends React.HTMLAttributes<HTMLDivElement> {
  defaultSize?: number | `${number}%` | `${number}px`;
  minSize?: number;
  maxSize?: number;
}
export interface SplitterProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onResize"> {
  orientation?: SplitterOrientation;
  defaultSize?: number | `${number}%` | `${number}px`;
  minSize?: number;
  maxSize?: number;
  onResize?: (sizes: number[]) => void;
  persistId?: string;
  children: React.ReactElement<SplitterPanelProps>[];
}

function percentSize(value: SplitterPanelProps["defaultSize"], width: number) {
  if (typeof value === "number") return value;
  if (typeof value === "string" && value.endsWith("%")) return Number.parseFloat(value);
  if (typeof value === "string" && value.endsWith("px")) return width ? (Number.parseFloat(value) / width) * 100 : 50;
  return 50;
}

/**
 * Resizable two-panel work surface. Panel default sizes accept percentages or pixels;
 * pixel sizes are converted against the actual split-axis size after mount. Keyboard
 * resizing uses 5% increments (10% with Shift), and `persistId` stores the first
 * panel's percentage in localStorage when browser storage is available.
 */
export function Splitter({ orientation = "horizontal", defaultSize = "50%", minSize = 15, maxSize = 85, onResize, persistId, children, style, ...props }: SplitterProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const restored = useRef(false);
  const initialized = useRef(false);
  const [narrow, setNarrow] = useState(false);
  const [size, setSize] = useState(() => {
    if (persistId && typeof window !== "undefined") {
      try {
        const stored = window.localStorage.getItem(`maataa-splitter:${persistId}`);
        const parsed = stored === null ? Number.NaN : Number(stored);
        if (Number.isFinite(parsed)) { restored.current = true; return parsed; }
      } catch { /* storage may be unavailable */ }
    }
    const first = children[0]?.props.defaultSize;
    const second = children[1]?.props.defaultSize;
    if (typeof first === "number" || (typeof first === "string" && first.endsWith("%"))) return percentSize(first, 0);
    if ((typeof second === "number" || (typeof second === "string" && second.endsWith("%")))) return 100 - percentSize(second, 0);
    return percentSize(defaultSize, 0);
  });
  const firstPanel = children[0]?.props;
  const secondPanel = children[1]?.props;
  const limits = {
    min: Math.max(firstPanel?.minSize ?? minSize, 100 - (secondPanel?.maxSize ?? maxSize)),
    max: Math.min(firstPanel?.maxSize ?? maxSize, 100 - (secondPanel?.minSize ?? minSize)),
  };

  useEffect(() => {
    if (restored.current || initialized.current) return;
    const axisSize = orientation === "horizontal" ? rootRef.current?.getBoundingClientRect().width : rootRef.current?.getBoundingClientRect().height;
    if (!axisSize) return;
    initialized.current = true;
    const first = firstPanel?.defaultSize;
    const second = secondPanel?.defaultSize;
    const initial = first !== undefined ? percentSize(first, axisSize) : second !== undefined ? 100 - percentSize(second, axisSize) : percentSize(defaultSize, axisSize);
    setSize(Math.max(limits.min, Math.min(limits.max, initial)));
  }, [defaultSize, firstPanel?.defaultSize, secondPanel?.defaultSize, limits.max, limits.min, orientation]);

  useEffect(() => {
    const query = typeof window.matchMedia === "function" ? window.matchMedia("(max-width: 639px)") : undefined;
    const update = () => setNarrow(query?.matches ?? window.innerWidth < 640);
    update();
    query?.addEventListener("change", update);
    window.addEventListener("resize", update);
    return () => { query?.removeEventListener("change", update); window.removeEventListener("resize", update); };
  }, []);

  const resizeTo = (value: number) => {
    const next = Math.max(limits.min, Math.min(limits.max, value));
    setSize(next);
    onResize?.([next, 100 - next]);
    if (persistId) { try { window.localStorage.setItem(`maataa-splitter:${persistId}`, String(next)); } catch { /* storage may be unavailable */ } }
  };
  const keyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 10 : 5;
    if (["ArrowLeft", "ArrowUp"].includes(event.key)) { event.preventDefault(); resizeTo(size - step); }
    else if (["ArrowRight", "ArrowDown"].includes(event.key)) { event.preventDefault(); resizeTo(size + step); }
    else if (event.key === "Home") { event.preventDefault(); resizeTo(limits.min); }
    else if (event.key === "End") { event.preventDefault(); resizeTo(limits.max); }
  };
  const startDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    if (narrow) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const update = (client: number) => {
      const rect = rootRef.current?.getBoundingClientRect();
      if (!rect) return;
      const basis = orientation === "horizontal" ? rect.width : rect.height;
      const offset = orientation === "horizontal" ? client - rect.left : client - rect.top;
      if (basis > 0) resizeTo((offset / basis) * 100);
    };
    const move = (moveEvent: PointerEvent) => update(orientation === "horizontal" ? moveEvent.clientX : moveEvent.clientY);
    const stop = () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", stop); };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", stop, { once: true });
  };
  const panels = React.Children.toArray(children).filter(React.isValidElement) as React.ReactElement<SplitterPanelProps>[];
  return <div ref={rootRef} {...props} style={{ display: "flex", flexDirection: narrow ? "column" : orientation === "horizontal" ? "row" : "column", minWidth: 0, minHeight: 0, width: "100%", height: "100%", ...style }}>
    {panels.slice(0, 2).map((panel, index) => <React.Fragment key={panel.key ?? index}>
      {React.cloneElement(panel, { style: { minWidth: 0, minHeight: 0, overflow: "auto", flex: narrow ? "1 1 auto" : `0 0 ${index === 0 ? size : 100 - size}%`, ...panel.props.style } })}
      {index === 0 && <div role="separator" aria-label="Resize panels" aria-orientation={orientation} aria-valuemin={limits.min} aria-valuemax={limits.max} aria-valuenow={Math.round(size)} tabIndex={0} onKeyDown={keyDown} onPointerDown={startDrag} style={{ flex: "0 0 8px", cursor: narrow ? "default" : orientation === "horizontal" ? "col-resize" : "row-resize", touchAction: "none", background: colorTokens.border.primary, opacity: 0.65, ...(narrow ? { display: "none" } : {}) }} />}
    </React.Fragment>)}
  </div>;
}

/** A panel slot. Size constraints are consumed by the parent Splitter. */
export function SplitterPanel({ children, defaultSize: _defaultSize, minSize: _minSize, maxSize: _maxSize, ...props }: SplitterPanelProps) {
  return <div {...props}>{children}</div>;
}
export namespace Splitter {
  export const Panel = SplitterPanel;
}
