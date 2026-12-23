import React from "react";
import { useT } from "../i18n/LocaleProvider";
import { colorTokens, radiusTokens, spacingTokens } from "../tokens";

export type AlertTone = "info" | "success" | "warning" | "danger";
export interface AlertProps {
  tone: AlertTone;
  title?: React.ReactNode;
  children: React.ReactNode;
  action?: React.ReactNode;
  onDismiss?: () => void;
  icon?: React.ReactNode;
}

const icons: Record<AlertTone, string> = { info: "ⓘ", success: "✓", warning: "⚠", danger: "!" };
const tokenTone: Record<AlertTone, "info" | "success" | "warning" | "error"> = {
  info: "info", success: "success", warning: "warning", danger: "error",
};

/** A semantic message surface. It has no data or network behavior. */
export function Alert({ tone, title, children, action, onDismiss, icon }: AlertProps) {
  const t = useT();
  const semantic = colorTokens.semantic[tokenTone[tone]];
  return (
    <div
      role={tone === "danger" ? "alert" : "status"}
      data-alert-tone={tone}
      style={{
        display: "flex", alignItems: "flex-start", gap: spacingTokens.md,
        padding: spacingTokens.md, border: `1px solid ${colorTokens.border.primary}`,
        borderInlineStart: `4px solid ${semantic.text}`, borderRadius: radiusTokens.md,
        background: semantic.bg, color: semantic.text,
      }}
    >
      <span aria-hidden="true">{icon ?? icons[tone]}</span>
      <div style={{ flex: "1 1 auto", minWidth: 0 }}>
        {title && <div style={{ fontWeight: 600, marginBottom: spacingTokens.xs }}>{title}</div>}
        <div>{children}</div>
        {action && <div style={{ marginTop: spacingTokens.sm }}>{action}</div>}
      </div>
      {onDismiss && <button type="button" aria-label={t("Dismiss alert")} onClick={onDismiss} style={{ color: "inherit", background: "transparent", border: 0, cursor: "pointer" }}>×</button>}
    </div>
  );
}
