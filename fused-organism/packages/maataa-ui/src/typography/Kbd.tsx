import React from "react";
import { colorTokens, radiusTokens, spacingTokens, typographyTokens } from "../tokens";

export type KbdPlatform = "mac" | "other";
export interface KbdProps extends React.HTMLAttributes<HTMLElement> {
  keys: string[];
  platform?: KbdPlatform;
}

const macSymbols: Record<string, string> = { Command: "⌘", Cmd: "⌘", Option: "⌥", Control: "⌃", Ctrl: "⌃", Shift: "⇧" };

/** Keyboard shortcut key caps. Platform is explicit so server rendering does not sniff the user agent. */
export function Kbd({ keys, platform = "other", style, ...props }: KbdProps) {
  const label = keys.map((key) => platform === "mac" ? macSymbols[key] ?? key : key).join("+");
  return <kbd {...props} aria-label={label} style={{ display: "inline-block", padding: `2px ${spacingTokens.xs}`, border: `1px solid ${colorTokens.border.primary}`, borderRadius: radiusTokens.sm, background: colorTokens.background.secondary, color: colorTokens.text.secondary, fontFamily: typographyTokens.fontFamily.mono, fontSize: typographyTokens.fontSize.xs, lineHeight: 1.4, whiteSpace: "nowrap", ...style }}>{label}</kbd>;
}
