/**
 * @maataa/ui/status/StatusBadge
 * Compact readiness indicator built on the Badge primitive
 */

import React from "react";
import { Badge, type BadgeProps } from "../primitives/Badge";

export type Readiness = "ready" | "partial" | "blocked" | "unknown";
export type BadgeTone = "neutral" | "info" | "success" | "warning" | "danger" | "accent" | "progress" | "error" | "alert";

export interface StatusBadgeProps extends Omit<BadgeProps, "variant" | "tone" | "children"> {
  /**
   * The readiness state to display
   */
  state?: Readiness;
  /** Generic status tone for product adapters that own labels and translations. */
  tone?: BadgeTone;
  children?: React.ReactNode;
}

const readinessVariant: Record<Readiness, NonNullable<BadgeProps["variant"]>> = {
  ready: "success",
  partial: "warning",
  blocked: "error",
  unknown: "default",
};
const toneVariant: Record<BadgeTone, NonNullable<BadgeProps["variant"]>> = {
  neutral: "default",
  info: "info",
  success: "success",
  warning: "warning",
  danger: "error",
  accent: "accent",
  progress: "info",
  error: "error",
  alert: "error",
};

/**
 * StatusBadge
 * Maps a `Readiness` state ("ready" | "partial" | "blocked" | "unknown")
 * to a pre-styled `Badge` variant, so callers displaying a readiness
 * indicator don't need to pick colors themselves.
 *
 * @example
 * ```tsx
 * <StatusBadge state="ready" />
 * <StatusBadge state="blocked" />
 * ```
 */
export const StatusBadge = React.forwardRef<HTMLSpanElement, StatusBadgeProps>(
  ({ state, tone, children, ...props }, ref) => (
    <Badge
      ref={ref}
      variant={tone ? toneVariant[tone] : state ? readinessVariant[state] : "default"}
      {...props}
    >
      {children ?? state ?? ""}
    </Badge>
  )
);

StatusBadge.displayName = "StatusBadge";
