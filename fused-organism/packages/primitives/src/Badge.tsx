/**
 * @maataa/ui/primitives/Badge
 * Status badge primitive component
 */

import React from "react";
import { colorTokens, radiusTokens, spacingTokens, transitionTokens } from "@maataa/tokens";

export type SemanticTone = "neutral" | "info" | "success" | "warning" | "danger" | "accent";
/** @deprecated Prefer the semantic `tone` prop. */
export type BadgeVariant = "default" | "success" | "warning" | "error" | "alert" | "info" | "neutral" | "danger" | "accent";
export type BadgeSize = "sm" | "md" | "lg";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: SemanticTone;
  /** @deprecated Prefer `tone`; `error` and `alert` map to `danger`. */
  variant?: BadgeVariant;
  size?: BadgeSize;
  children: React.ReactNode;
  onDismiss?: () => void;
}

const variantStyles: Record<SemanticTone, { bg: string; color: string; border: string }> = {
  neutral: {
    bg: colorTokens.interactive.secondary,
    color: colorTokens.text.primary,
    border: `1px solid ${colorTokens.border.primary}`,
  },
  success: {
    bg: colorTokens.semantic.success.bg,
    color: colorTokens.semantic.success.text,
    border: `1px solid ${colorTokens.semantic.success.bg}`,
  },
  warning: {
    bg: colorTokens.semantic.warning.bg,
    color: colorTokens.semantic.warning.text,
    border: `1px solid ${colorTokens.semantic.warning.bg}`,
  },
  danger: {
    bg: colorTokens.semantic.error.bg,
    color: colorTokens.semantic.error.text,
    border: `1px solid ${colorTokens.semantic.error.bg}`,
  },
  info: {
    bg: colorTokens.semantic.info.bg,
    color: colorTokens.semantic.info.text,
    border: `1px solid ${colorTokens.semantic.info.bg}`,
  },
  accent: {
    bg: colorTokens.interactive.secondary,
    color: colorTokens.interactive.primary,
    border: `1px solid ${colorTokens.border.primary}`,
  },
};

const sizeStyles: Record<BadgeSize, React.CSSProperties> = {
  sm: {
    padding: `2px ${spacingTokens.sm}`,
    fontSize: "11px",
    minHeight: "18px",
  },
  md: {
    padding: `${spacingTokens.xs} ${spacingTokens.md}`,
    fontSize: "12px",
    minHeight: "22px",
  },
  lg: {
    padding: `6px ${spacingTokens.lg}`,
    fontSize: "13px",
    minHeight: "28px",
  },
};

/**
 * Badge Component
 * A compact status indicator component with multiple variants
 *
 * @example
 * ```tsx
 * <Badge variant="success">Active</Badge>
 * <Badge variant="error" size="lg">Failed</Badge>
 * <Badge variant="warning" onDismiss={() => {}}>Warning</Badge>
 * ```
 */
export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ tone, variant, size = "md", onDismiss, children, style, ...props }, ref) => {
    const legacyTone = variant === "default" || variant === undefined ? "neutral" : variant;
    const resolvedTone: SemanticTone = tone ?? (legacyTone === "error" || legacyTone === "alert" ? "danger" : legacyTone);
    const styles = variantStyles[resolvedTone];
    const sizeStyle = sizeStyles[size];

    return (
      <span
        ref={ref}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "4px",
          backgroundColor: styles.bg,
          color: styles.color,
          border: styles.border,
          borderRadius: "6px",
          fontWeight: "500",
          whiteSpace: "nowrap",
          ...sizeStyle,
          ...style,
        }}
        {...props}
      >
        {children}
        {onDismiss && (
          <button
            onClick={onDismiss}
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              width: "16px",
              height: "16px",
              backgroundColor: "transparent",
              border: "none",
              cursor: "pointer",
              padding: "0",
              color: "inherit",
              fontSize: "14px",
              lineHeight: "1",
              borderRadius: radiusTokens.full,
              transition: `all ${transitionTokens.base}`,
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = "rgba(0, 0, 0, 0.1)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "transparent";
            }}
            aria-label="Dismiss"
          >
            ×
          </button>
        )}
      </span>
    );
  },
);

Badge.displayName = "Badge";
