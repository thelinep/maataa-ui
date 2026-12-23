/**
 * @maataa/ui/surfaces/OnboardingTour
 * Step-by-step tour that points at parts of the page
 */

import { useT } from "../i18n/LocaleProvider";
import React, { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { colorTokens, spacingTokens, typographyTokens, zIndexTokens } from "../tokens";
import { Portal } from "../primitives/Portal";
import { calculateFloatingPosition } from "./floatingPosition";

export interface TourStep {
  /** CSS selector of the element to point at (optional: centred if missing) */
  target?: string;
  title: string;
  body: React.ReactNode;
}

export interface OnboardingTourProps {
  steps: TourStep[];
  open: boolean;
  onClose: (completed: boolean) => void;
}

/**
 * OnboardingTour
 * A non-modal dialog per step ("Step 2 of 5"), focus moves into it; Back,
 * Next/Finish and Skip tour; Escape skips. The target is outlined and
 * scrolled into view, but nothing on the page is blocked.
 */
export function OnboardingTour({ steps, open, onClose }: OnboardingTourProps) {
  const t = useT();
  const id = useId();
  const [i, setI] = useState(0);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const [tourPosition, setTourPosition] = useState<{ x: number; y: number } | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const step = steps[i];
  const target = step?.target ? (document.querySelector(step.target) as HTMLElement | null) : null;

  useLayoutEffect(() => {
    if (!open || !target) {
      setRect(null);
      return;
    }
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView?.({ block: "center", behavior: reduce ? "auto" : "smooth" });
    setRect(target.getBoundingClientRect());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, i]);

  useLayoutEffect(() => {
    if (!open) {
      setTourPosition(null);
      return;
    }
    const measure = () => {
      const panel = box.current;
      if (!panel) return;
      const panelRect = panel.getBoundingClientRect();
      const liveTarget = step?.target
        ? (document.querySelector(step.target) as HTMLElement | null)?.getBoundingClientRect()
        : undefined;
      const targetRect = liveTarget ?? rect;
      let next: { x: number; y: number };
      if (targetRect) {
        next = calculateFloatingPosition(
          targetRect,
          panelRect,
          "bottom",
          "start",
          undefined,
          12,
          12
        );
      } else {
        next = {
          x: Math.max(12, (window.innerWidth - panelRect.width) / 2),
          y: Math.max(12, (window.innerHeight - panelRect.height) / 2),
        };
      }
      panel.style.position = "fixed";
      panel.style.left = `${next.x}px`;
      panel.style.top = `${next.y}px`;
      panel.style.visibility = "visible";
      setTourPosition(next);
    };
    measure();
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, true);
    return () => {
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure, true);
    };
  }, [open, rect, step?.target]);

  useEffect(() => {
    if (open) box.current?.focus();
  }, [open, i]);

  useEffect(() => {
    if (open) setI(0);
  }, [open]);

  if (!open || !step) return null;
  const last = i === steps.length - 1;
  const pos: React.CSSProperties = {
    position: "fixed",
    top: tourPosition ? `${tourPosition.y}px` : "12px",
    left: tourPosition ? `${tourPosition.x}px` : "12px",
    visibility: tourPosition ? "visible" : "hidden",
  };
  const b = (primary?: boolean): React.CSSProperties => ({
    minHeight: 40,
    padding: "0 14px",
    borderRadius: 8,
    border: primary ? 0 : `1px solid ${colorTokens.border.control}`,
    background: primary ? colorTokens.interactive.primary : colorTokens.background.primary,
    color: primary ? colorTokens.text.inverse : colorTokens.text.primary,
    font: "inherit",
    fontWeight: primary ? 700 : 500,
    cursor: "pointer",
  });
  return (
    <Portal>
    <>
      {rect && (
        <span
          aria-hidden="true"
          style={{
            position: "fixed",
            top: rect.top - 6,
            left: rect.left - 6,
            width: rect.width + 12,
            height: rect.height + 12,
            borderRadius: 10,
            outline: `4px solid #F5D547`,
            boxShadow: "0 0 0 4px rgba(20,14,8,0.6)",
            pointerEvents: "none",
            zIndex: zIndexTokens.overlay,
          }}
        />
      )}
      <div
        ref={box}
        role="dialog"
        aria-labelledby={`${id}-t`}
        aria-describedby={`${id}-b`}
        tabIndex={-1}
        onKeyDown={(e) => e.key === "Escape" && onClose(false)}
        style={{
          ...pos,
          zIndex: zIndexTokens.modal,
          width: 340,
          maxWidth: "calc(100vw - 24px)",
          padding: spacingTokens.md,
          borderRadius: 14,
          background: colorTokens.background.primary,
          boxShadow: colorTokens.shadow.xl,
          border: `1px solid ${colorTokens.border.primary}`,
          outline: "none",
          display: "flex",
          flexDirection: "column",
          gap: spacingTokens.sm,
        }}
      >
        <span style={{ fontSize: 12, color: colorTokens.text.secondary }}>
          {t("Step {value} of {count}", { value: i + 1, count: steps.length })}
        </span>
        <h2 id={`${id}-t`} style={{ margin: 0, fontSize: typographyTokens.fontSize.lg }}>
          {step.title}
        </h2>
        <div id={`${id}-b`} style={{ color: colorTokens.text.secondary }}>
          {step.body}
        </div>
        <div
          style={{
            display: "flex",
            gap: 6,
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
          }}
        >
          <button
            type="button"
            onClick={() => onClose(false)}
            style={{ ...b(), border: 0, textDecoration: "underline", background: "transparent" }}
          >
            {t("Skip tour")}
          </button>
          <span style={{ display: "flex", gap: 6 }}>
            {i > 0 && (
              <button type="button" style={b()} onClick={() => setI(i - 1)}>
                {t("Back")}
              </button>
            )}
            <button
              type="button"
              style={b(true)}
              onClick={() => (last ? onClose(true) : setI(i + 1))}
            >
              {last ? t("Finish") : t("Next")}
            </button>
          </span>
        </div>
      </div>
    </>
    </Portal>
  );
}
