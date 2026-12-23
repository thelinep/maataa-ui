import React from "react";
import { colorTokens, spacingTokens, typographyTokens } from "../tokens";

export type PillTone = "neutral" | "info" | "success" | "warning" | "danger" | "accent" | "error" | "alert";

export interface PillProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: PillTone;
  dot?: boolean;
  children: React.ReactNode;
}

/** Small semantic label. Color and borders are supplied by the active MAATAA theme. */
export function Pill({ tone = "neutral", dot = false, children, className, ...props }: PillProps) {
  const resolvedTone = tone === "error" || tone === "alert" ? "danger" : tone;
  return (
    <span
      className={["frame-pill", `frame-pill-${resolvedTone}`, className].filter(Boolean).join(" ")}
      data-maataa-pill={resolvedTone}
      data-dot={dot || undefined}
      {...props}
    >
      {dot && <span aria-hidden="true">●</span>}
      {children}
    </span>
  );
}

export interface FactItem {
  id?: string;
  label: React.ReactNode;
  value: React.ReactNode;
  description?: React.ReactNode;
}

export interface FactListProps extends React.HTMLAttributes<HTMLDListElement> {
  items: Array<FactItem | null | false>;
  columns?: 1 | 2;
}

/** Label/value facts rendered as a semantic definition list. */
export function FactList({ items, columns = 1, style, ...props }: FactListProps) {
  return (
    <dl
      style={{
        display: "grid",
        gridTemplateColumns: columns === 2 ? "repeat(2, minmax(0, 1fr))" : "minmax(0, 1fr)",
        gap: spacingTokens.md,
        margin: 0,
        ...style,
      }}
      {...props}
    >
      {items.filter(Boolean).map((item, index) => {
        const fact = item as FactItem;
        return (
          <div key={fact.id ?? index} style={{ minWidth: 0 }}>
            <dt
              style={{ color: colorTokens.text.secondary, fontSize: typographyTokens.fontSize.sm }}
            >
              {fact.label}
            </dt>
            <dd
              style={{
                margin: 0,
                fontWeight: typographyTokens.fontWeight.medium,
                overflowWrap: "anywhere",
              }}
            >
              {fact.value}
            </dd>
            {fact.description && (
              <div
                style={{
                  color: colorTokens.text.secondary,
                  fontSize: typographyTokens.fontSize.sm,
                }}
              >
                {fact.description}
              </div>
            )}
          </div>
        );
      })}
    </dl>
  );
}
