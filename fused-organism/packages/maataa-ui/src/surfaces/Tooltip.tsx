/**
 * @maataa/ui/surfaces/Tooltip
 * Floating label for brief contextual information
 */

import React, { useState, useRef, useEffect, useCallback } from "react";
import { Portal } from "../primitives/Portal";
import { VisuallyHidden } from "../primitives/VisuallyHidden";
import { colorTokens, spacingTokens, radiusTokens, zIndexTokens } from "../tokens";
import { useAnchoredFloatingPosition } from "./floatingPosition";

/** Assigns a node to a forwarded ref (callback or object form). */
function assignRef<T>(ref: React.ForwardedRef<T>, node: T | null): void {
  if (typeof ref === "function") ref(node);
  else if (ref) ref.current = node;
}

export interface TooltipProps {
  /**
   * Tooltip content
   */
  content: React.ReactNode;

  /**
   * Element that triggers the tooltip
   */
  children: React.ReactElement;

  /**
   * Tooltip position
   * @default 'top'
   */
  position?: "top" | "right" | "bottom" | "left";

  /**
   * Delay before showing tooltip (ms)
   * @default 200
   */
  delay?: number;

  /**
   * Whether tooltip is disabled
   * @default false
   */
  disabled?: boolean;
}

/**
 * Tooltip
 * Floating label showing brief information on hover
 */
export const Tooltip = React.forwardRef<HTMLDivElement, TooltipProps>(
  ({ content, children, position = "top", delay = 200, disabled = false }, ref) => {
    const [isVisible, setIsVisible] = useState(false);
    const triggerRef = useRef<HTMLDivElement | null>(null);
    const tooltipRef = useRef<HTMLDivElement | null>(null);
    const timeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    const floating = useAnchoredFloatingPosition(
      isVisible && !disabled,
      triggerRef,
      position,
      "center"
    );
    const positionPopup = floating.popupRef;
    const setTooltipRef = useCallback(
      (node: HTMLDivElement | null) => {
        tooltipRef.current = node;
        positionPopup(node);
      },
      [positionPopup]
    );

    // Clear any pending show-timer on unmount.
    useEffect(() => () => clearTimeout(timeoutRef.current), []);

    useEffect(() => {
      if (!isVisible) return;
      const onKeyDown = (event: KeyboardEvent) => {
        if (event.key === "Escape") hideTooltip();
      };
      document.addEventListener("keydown", onKeyDown);
      return () => document.removeEventListener("keydown", onKeyDown);
    }, [isVisible]);

    const showTooltip = () => {
      if (disabled) return;
      timeoutRef.current = setTimeout(() => {
        setIsVisible(true);
      }, delay);
    };

    const hideTooltip = () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      setIsVisible(false);
    };

    return (
      <div
        ref={(node) => {
          triggerRef.current = node;
          assignRef(ref, node);
        }}
        onMouseEnter={showTooltip}
        onMouseLeave={hideTooltip}
        onFocus={showTooltip}
        onBlur={hideTooltip}
        style={{
          display: "inline-block",
        }}
      >
        {children}

        {isVisible && !disabled && (
          <Portal>
            <div
              ref={setTooltipRef}
              role="tooltip"
              style={{
                ...floating.style,
                zIndex: zIndexTokens.tooltip,
                padding: `${spacingTokens.sm} ${spacingTokens.md}`,
                backgroundColor: colorTokens.text.primary,
                color: colorTokens.text.inverse,
                fontSize: "14px",
                borderRadius: radiusTokens.md,
                boxShadow: colorTokens.shadow.lg,
                whiteSpace: "nowrap",
                pointerEvents: "none",
              }}
            >
              {content}
            </div>
          </Portal>
        )}

        <VisuallyHidden>{isVisible ? content : ""}</VisuallyHidden>
      </div>
    );
  }
);

Tooltip.displayName = "Tooltip";
