import React from "react";
import { colorTokens, typographyTokens } from "../tokens";

export type TextTone = "primary" | "secondary" | "tertiary" | "danger" | "success" | "warning" | "info";
export interface TextProps extends React.HTMLAttributes<HTMLElement> {
  as?: "p" | "span" | "div" | "label";
  size?: keyof typeof typographyTokens.fontSize;
  tone?: TextTone;
  weight?: keyof typeof typographyTokens.fontWeight;
  truncate?: boolean | { lines?: number };
  children: React.ReactNode;
}

const toneColor: Record<TextTone, string> = {
  primary: colorTokens.text.primary,
  secondary: colorTokens.text.secondary,
  tertiary: colorTokens.text.tertiary,
  danger: colorTokens.semantic.error.text,
  success: colorTokens.semantic.success.text,
  warning: colorTokens.semantic.warning.text,
  info: colorTokens.semantic.info.text,
};

/** Body text with semantic color and responsive line-height for Indic scripts. */
export function Text({ as = "p", size = "md", tone = "primary", weight = "normal", truncate, style, children, ...props }: TextProps) {
  const Tag = as;
  const lines = typeof truncate === "object" ? Math.max(1, truncate.lines ?? 1) : truncate ? 1 : undefined;
  return <Tag {...props} style={{ margin: as === "p" ? 0 : undefined, fontFamily: typographyTokens.fontFamily.base, fontSize: typographyTokens.fontSize[size], fontWeight: typographyTokens.fontWeight[weight], lineHeight: 1.65, color: toneColor[tone], ...(lines ? { display: "-webkit-box", WebkitBoxOrient: "vertical", WebkitLineClamp: lines, overflow: "hidden" } : {}), ...style }}>{children}</Tag>;
}
