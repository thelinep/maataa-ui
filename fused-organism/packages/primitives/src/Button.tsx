/**
 * @maataa/ui/primitives/Button
 * Core button primitive component
 */

import React from "react";
import { colorTokens, radiusTokens, spacingTokens, transitionTokens } from "@maataa/tokens";
import { CONTROL_ATTRIBUTE, CONTROL_HEIGHTS, controlCss } from "./style-engine";

export type ButtonVariant = "primary" | "secondary" | "tertiary" | "danger";
export type ButtonSize = "sm" | "md" | "lg" | "icon";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  /**
   * Content shown while `isLoading` is true. Pass a translated string in
   * localised apps.
   * @default "Loading..."
   */
  loadingText?: React.ReactNode;
  children: React.ReactNode;
}

const variantStyles: Record<ButtonVariant, React.CSSProperties> = {
  primary: {
    backgroundColor: colorTokens.interactive.primary,
    color: colorTokens.text.inverse,
    border: "none",
  },
  secondary: {
    backgroundColor: colorTokens.interactive.secondary,
    color: colorTokens.text.primary,
    // A visible edge so the shape reads on tinted panels, where the fill alone
    // can be close to the panel colour.
    border: `1px solid ${colorTokens.border.control}`,
  },
  tertiary: {
    backgroundColor: "transparent",
    // Brand-coloured outline; the label uses text.primary because
    // interactive.primary text is under 4.5:1 on background.secondary.
    color: colorTokens.text.primary,
    border: `2px solid ${colorTokens.interactive.primary}`,
  },
  danger: {
    // Solid fill: semantic.error.text on semantic.error.bg is only 4.40:1.
    backgroundColor: colorTokens.interactive.error,
    color: colorTokens.text.inverse,
    border: "none",
  },
};

const sizeStyles: Record<ButtonSize, React.CSSProperties> = {
  sm: {
    minHeight: `${CONTROL_HEIGHTS.sm}px`,
    padding: `0 ${spacingTokens.sm}`,
    fontSize: "13px",
    minWidth: "60px",
  },
  md: {
    minHeight: `${CONTROL_HEIGHTS.md}px`,
    padding: `0 ${spacingTokens.md}`,
    fontSize: "14px",
    minWidth: "80px",
  },
  lg: {
    minHeight: `${CONTROL_HEIGHTS.lg}px`,
    padding: `0 ${spacingTokens.lg}`,
    fontSize: "16px",
    minWidth: "120px",
  },
  icon: {
    inlineSize: "44px",
    minInlineSize: "44px",
    width: "44px",
    height: "44px",
    minWidth: "44px",
    flex: "0 0 44px",
    minHeight: "44px",
    padding: 0,
    fontSize: "20px",
  },
};

/** Disabled looks inactive for every variant: pale fill, muted text, quiet edge. */
const disabledStyle: React.CSSProperties = {
  backgroundColor: colorTokens.background.tertiary,
  color: colorTokens.text.secondary,
  border: `1px solid ${colorTokens.border.primary}`,
  boxShadow: "none",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = "primary",
      size = "md",
      isLoading = false,
      loadingText = "Loading...",
      type = "button",
      children,
      className,
      style,
      disabled,
      "aria-label": ariaLabel,
      ...props
    },
    ref,
  ) => {
    if (process.env.NODE_ENV !== "production" && size === "icon" && !ariaLabel) {
      console.warn('MAATAA Button with size="icon" requires an aria-label.');
    }
    const inactive = Boolean(disabled || isLoading);
    return (
      <>
        <style>{controlCss(colorTokens.interactive.primary)}</style>
        <button
          ref={ref}
          // Default to "button" so a button inside a <form> only submits when
          // it explicitly asks to (type="submit").
          type={type}
          aria-busy={isLoading || undefined}
          className={className}
          aria-label={ariaLabel}
          style={{
            ...variantStyles[variant],
            ...sizeStyles[size],
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            gap: spacingTokens.xs,
            boxSizing: "border-box",
            lineHeight: 1.2,
            fontFamily: "inherit",
            borderRadius: radiusTokens.md,
            cursor: inactive ? "not-allowed" : "pointer",
            transition: `background-color ${transitionTokens.base}, box-shadow ${transitionTokens.base}, transform ${transitionTokens.base}`,
            fontWeight: "500",
            ...(disabled && !isLoading ? disabledStyle : null),
            ...(isLoading ? { opacity: 0.75 } : null),
            ...style,
            ...(disabled && !isLoading
              ? { backgroundColor: disabledStyle.backgroundColor, color: disabledStyle.color }
              : null),
          }}
          onMouseEnter={(e) => {
            if (!inactive) {
              e.currentTarget.style.transform = "translateY(-2px)";
              e.currentTarget.style.boxShadow = colorTokens.shadow.md;
            }
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = "translateY(0)";
            e.currentTarget.style.boxShadow = "none";
          }}
          disabled={inactive}
          {...{ [CONTROL_ATTRIBUTE]: "" }}
          {...props}
        >
          {isLoading ? loadingText : children}
        </button>
      </>
    );
  },
);

Button.displayName = "Button";
