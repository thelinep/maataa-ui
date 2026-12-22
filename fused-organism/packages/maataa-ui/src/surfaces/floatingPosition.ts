import { useCallback, useLayoutEffect, useState, type CSSProperties, type RefObject } from "react";

export type FloatingPlacement = "top" | "bottom" | "left" | "right";
export type FloatingAlignment = "start" | "center";

export function calculateFloatingPosition(
  anchor: Pick<DOMRect, "top" | "right" | "bottom" | "left" | "width" | "height">,
  floating: Pick<DOMRect, "width" | "height">,
  placement: FloatingPlacement,
  alignment: FloatingAlignment = "start",
  viewport = { width: window.innerWidth, height: window.innerHeight },
  gap = 8,
  margin = 16
) {
  const room = {
    top: anchor.top - margin,
    bottom: viewport.height - anchor.bottom - margin,
    left: anchor.left - margin,
    right: viewport.width - anchor.right - margin,
  };
  let side = placement;
  const required =
    side === "top" || side === "bottom" ? floating.height + gap : floating.width + gap;
  const opposite = ({ top: "bottom", bottom: "top", left: "right", right: "left" } as const)[side];
  if (room[side] < required && room[opposite] > room[side]) side = opposite;

  let left = anchor.left;
  let top = anchor.bottom + gap;
  if (side === "top") top = anchor.top - floating.height - gap;
  if (side === "left") left = anchor.left - floating.width - gap;
  if (side === "right") left = anchor.right + gap;
  if (side === "top" || side === "bottom") {
    left =
      alignment === "center" ? anchor.left + anchor.width / 2 - floating.width / 2 : anchor.left;
  } else {
    top = anchor.top + (alignment === "center" ? anchor.height / 2 - floating.height / 2 : 0);
  }

  return {
    x: Math.max(margin, Math.min(left, viewport.width - floating.width - margin)),
    y: Math.max(margin, Math.min(top, viewport.height - floating.height - margin)),
  };
}

/** Positions a portaled popup after its DOM node exists and keeps it in view while the page moves. */
export function useAnchoredFloatingPosition(
  open: boolean,
  anchorRef: RefObject<HTMLElement | null>,
  placement: FloatingPlacement = "bottom",
  alignment: FloatingAlignment = "start"
) {
  const [node, setNode] = useState<HTMLElement | null>(null);
  const [position, setPosition] = useState<{ x: number; y: number } | null>(null);
  const popupRef = useCallback((element: HTMLElement | null) => {
    setNode(element);
    if (!element) setPosition(null);
  }, []);

  const measure = useCallback(() => {
    const anchor = anchorRef.current;
    if (!open || !node || !anchor) return;
    const next = calculateFloatingPosition(
      anchor.getBoundingClientRect(),
      node.getBoundingClientRect(),
      placement,
      alignment
    );
    // The package style compiler extracts static style props into classes and
    // cannot emit runtime coordinates. Set measured coordinates on the node.
    node.style.position = "fixed";
    node.style.left = `${next.x}px`;
    node.style.top = `${next.y}px`;
    node.style.visibility = "visible";
    setPosition(next);
  }, [alignment, anchorRef, node, open, placement]);

  useLayoutEffect(() => {
    if (!open || !node) return;
    measure();
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, true);
    return () => {
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure, true);
    };
  }, [measure, node, open]);

  const style: CSSProperties = {
    position: "fixed",
    left: position ? `${position.x}px` : "16px",
    top: position ? `${position.y}px` : "16px",
    visibility: position ? "visible" : "hidden",
  };
  return { popupRef, style };
}
