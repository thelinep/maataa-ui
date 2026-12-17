/**
 * @maataa/ui/actions/IconButton
 * Icon-only button for compact, high-frequency actions
 */

import React, { useState } from "react";
import { colorTokens, radiusTokens, transitionTokens } from "../tokens";
import type { ButtonVariant } from "../primitives/Button";

export interface IconButtonProps extends Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "children"
> {
  /**
   * The icon to render. Any React node — an emoji, an SVG, or an icon
   * component from your icon set of choice.
   */
  icon: React.ReactNode;

  /**
   * Required accessible label, since there is no visible text content
   */
  "aria-label": string;

  /**
   * Visual style, matching `Button`'s variants
   * @default 'secondary'
   */
  variant?: ButtonVariant;

  /**
   * Button size
   * @default 'md'
   */
  size?: "sm" | "md" | "lg";

  /**
   * Whether the visual surface is fully circular rather than rounded-square
   * @default false
   */
  rounded?: boolean;
}

const sizeStyles = {
  sm: { width: "28px", height: "28px", fontSize: "14px" },
  md: { width: "36px", height: "36px", fontSize: "16px" },
  lg: { width: "36px", height: "36px", fontSize: "20px" },
};

/**
 * IconButton
 * A compact, icon-only button. Always pass `aria-label` since there is
 * no visible text for assistive technology to read.
 *
 * @example
 * ```tsx
 * <IconButton icon="✕" aria-label="Close" variant="secondary" />
 * ```
 */
export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  (
    {
      icon,
      variant = "secondary",
      size = "md",
      rounded = false,
      disabled,
      style,
      onFocus,
      onBlur,
      onMouseEnter,
      onMouseLeave,
      ...props
    },
    ref
  ) => {
    const [active, setActive] = useState(false);
    const visualStyle =
      variant === "primary"
        ? { backgroundColor: colorTokens.interactive.primary, color: colorTokens.text.inverse }
        : {
            backgroundColor: active ? "#EAF0FD" : colorTokens.interactive.secondary,
            color: colorTokens.text.primary,
          };
    return (
      <button
        ref={ref}
        type="button"
        disabled={disabled}
        style={{
          backgroundColor: "transparent",
          color: colorTokens.text.primary,
          border: 0,
          width: "44px",
          minWidth: "44px",
          height: "44px",
          minHeight: "44px",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 0,
          borderRadius: radiusTokens.md,
          cursor: disabled ? "not-allowed" : "pointer",
          opacity: disabled ? 0.6 : 1,
          transition: `background-color ${transitionTokens.base}`,
          flexShrink: 0,
          ...style,
        }}
        onFocus={(event) => {
          setActive(true);
          onFocus?.(event);
        }}
        onBlur={(event) => {
          setActive(false);
          onBlur?.(event);
        }}
        onMouseEnter={(event) => {
          setActive(true);
          onMouseEnter?.(event);
        }}
        onMouseLeave={(event) => {
          setActive(false);
          onMouseLeave?.(event);
        }}
        {...props}
      >
        <span
          aria-hidden="true"
          style={{
            ...sizeStyles[size],
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: rounded ? radiusTokens.full : radiusTokens.md,
            transition: `background-color ${transitionTokens.base}`,
            pointerEvents: "none",
            ...visualStyle,
          }}
        >
          {icon}
        </span>
      </button>
    );
  }
);

IconButton.displayName = "IconButton";
