/**
 * @maataa/ui/data/ChartTooltip
 * Internal fixed-position hover tooltip shared by the chart components.
 * Not part of the public API.
 */

import React, { useCallback, useLayoutEffect, useState } from "react";
import { Portal } from "../primitives/Portal";
import { colorTokens, radiusTokens, spacingTokens, typographyTokens, zIndexTokens } from "../tokens";
import { calculateFloatingPosition } from "../surfaces/floatingPosition";

export interface ChartTooltipState {
  x: number;
  y: number;
  title: string;
  rows: { label: string; value: string; color?: string }[];
}

export const ChartTooltip: React.FC<{ state: ChartTooltipState | null }> = ({ state }) => {
  const [node, setNode] = useState<HTMLDivElement | null>(null);
  const [position, setPosition] = useState<{ x: number; y: number } | null>(null);
  const popupRef = useCallback((element: HTMLDivElement | null) => {
    setNode(element);
    if (!element) setPosition(null);
  }, []);

  useLayoutEffect(() => {
    if (!state || !node) return;
    const anchor = {
      left: state.x,
      right: state.x,
      top: state.y,
      bottom: state.y,
      width: 0,
      height: 0,
    };
    const measure = () => {
      const next = calculateFloatingPosition(anchor, node.getBoundingClientRect(), "top", "center");
      node.style.position = "fixed";
      node.style.left = `${next.x}px`;
      node.style.top = `${next.y}px`;
      node.style.visibility = "visible";
      setPosition(next);
    };
    measure();
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, true);
    return () => {
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure, true);
    };
  }, [node, state]);

  if (!state) return null;
  return (
    <Portal>
      <div
        ref={popupRef}
        role="tooltip"
        style={{
          position: "fixed",
          left: position ? `${position.x}px` : "16px",
          top: position ? `${position.y}px` : "16px",
          visibility: position ? "visible" : "hidden",
          zIndex: zIndexTokens.tooltip,
          pointerEvents: "none",
          padding: spacingTokens.sm,
          backgroundColor: colorTokens.background.inverse,
          color: colorTokens.text.inverse,
          borderRadius: radiusTokens.md,
          boxShadow: colorTokens.shadow.md,
          fontSize: typographyTokens.fontSize.xs,
          whiteSpace: "nowrap",
        }}
      >
        <div style={{ fontWeight: typographyTokens.fontWeight.semibold, marginBottom: "2px" }}>
          {state.title}
        </div>
        {state.rows.map((row) => (
          <div
            key={row.label}
            style={{ display: "flex", alignItems: "center", gap: spacingTokens.xs }}
          >
            {row.color && (
              <span
                aria-hidden="true"
                style={{
                  display: "inline-block",
                  width: "8px",
                  height: "8px",
                  borderRadius: radiusTokens.full,
                  backgroundColor: row.color,
                }}
              />
            )}
            <span>
              {row.label}: {row.value}
            </span>
          </div>
        ))}
      </div>
    </Portal>
  );
};

ChartTooltip.displayName = "ChartTooltip";
