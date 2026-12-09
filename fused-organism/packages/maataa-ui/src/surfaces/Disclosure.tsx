/**
 * @maataa/ui/surfaces/Disclosure
 * A show/hide section built on native <details>/<summary>.
 */

import React from "react";
import { CONTROL_HEIGHTS, controlCss } from "@maataa/primitives/style-engine";
import { colorTokens, radiusTokens, spacingTokens, typographyTokens } from "../tokens";

export interface DisclosureProps extends Omit<
  React.DetailsHTMLAttributes<HTMLDetailsElement>,
  "title"
> {
  /** The always-visible header text or content. */
  summary: React.ReactNode;
  /** Starts expanded. */
  defaultOpen?: boolean;
  /** Visual weight of the header. @default "default" */
  tone?: "default" | "subtle";
  children?: React.ReactNode;
}

const DISCLOSURE_CSS =
  "[data-maataa-disclosure]>summary{list-style:none}" +
  "[data-maataa-disclosure]>summary::-webkit-details-marker{display:none}" +
  "[data-maataa-disclosure]>summary>[data-maataa-disclosure-icon]{transition:transform .15s ease}" +
  "[data-maataa-disclosure][open]>summary>[data-maataa-disclosure-icon]{transform:rotate(90deg)}" +
  "[data-maataa-disclosure]>summary:focus{outline:none}" +
  "@media (prefers-reduced-motion: reduce){[data-maataa-disclosure]>summary>[data-maataa-disclosure-icon]{transition:none}}";

/**
 * Disclosure
 * Native `<details>` with a 44px header row (WCAG 2.5.8 target size), a
 * rotating chevron and the shared MAATAA focus ring. It works before
 * JavaScript loads, keeps the browser's built-in semantics and find-in-page,
 * and accepts `open` / `onToggle` like `<details>`.
 *
 * @example
 * ```tsx
 * <Disclosure summary="Edit location">
 *   <LocationForm />
 * </Disclosure>
 * ```
 */
export const Disclosure = React.forwardRef<HTMLDetailsElement, DisclosureProps>(
  ({ summary, defaultOpen, tone = "default", children, open, style, ...props }, ref) => {
    return (
      <details
        ref={ref}
        open={open ?? defaultOpen}
        data-maataa-disclosure=""
        style={{ borderRadius: radiusTokens.md, ...style }}
        {...props}
      >
        <style>{DISCLOSURE_CSS + controlCss(colorTokens.interactive.primary)}</style>
        <summary
          data-maataa-control=""
          style={{
            display: "flex",
            alignItems: "center",
            gap: spacingTokens.sm,
            minHeight: `${CONTROL_HEIGHTS.md}px`,
            padding: 0,
            cursor: "pointer",
            userSelect: "none",
            borderRadius: radiusTokens.md,
            fontSize:
              tone === "subtle" ? typographyTokens.fontSize.sm : typographyTokens.fontSize.md,
            fontWeight: tone === "subtle" ? 500 : 600,
            color: tone === "subtle" ? colorTokens.text.secondary : colorTokens.text.primary,
          }}
        >
          <svg
            data-maataa-disclosure-icon=""
            aria-hidden="true"
            focusable="false"
            viewBox="0 0 16 16"
            width="16"
            height="16"
            style={{ flex: "none" }}
          >
            <path
              d="M6 4l4 4-4 4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span style={{ minWidth: 0 }}>{summary}</span>
        </summary>
        <div style={{ paddingTop: spacingTokens.sm }}>{children}</div>
      </details>
    );
  }
);

Disclosure.displayName = "Disclosure";
