/**
 * @maataa/ui/forms/PasswordInput
 * Password field with Show/Hide and optional rules checklist
 */

import { useT, msg } from "../i18n/LocaleProvider";
import { CONTROL_ATTRIBUTE, CONTROL_HEIGHTS, controlCss } from "@maataa/primitives/style-engine";
import React, { useId, useState } from "react";
import { colorTokens, spacingTokens, typographyTokens, radiusTokens } from "../tokens";

export interface PasswordRule {
  label: string;
  test: (value: string) => boolean;
}

/** Sensible defaults: length over complexity (NIST 800-63B) */
export const defaultPasswordRules: PasswordRule[] = [
  { label: msg("At least 12 characters"), test: (v) => v.length >= 12 },
  { label: msg("Not only numbers"), test: (v) => v.length > 0 && !/^\d+$/.test(v) },
];

export interface PasswordInputProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "type" | "onChange" | "value"
> {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  /** Show these rules live under the field (new passwords) */
  rules?: PasswordRule[];
  /** "current-password" or "new-password" @default 'current-password' */
  autoComplete?: string;
}

/**
 * PasswordInput
 * The button is named "Show password" / "Hide password" and keeps focus. Rules
 * say "met" / "not met" in words.
 *
 * @example
 * ```tsx
 * <PasswordInput label="New password" value={pw} onChange={setPw} rules={defaultPasswordRules} autoComplete="new-password" />
 * ```
 */
export function PasswordInput({
  label,
  value,
  onChange,
  error,
  rules,
  autoComplete = "current-password",
  id: idProp,
  ...props
}: PasswordInputProps) {
  const t = useT();
  const gen = useId();
  const id = idProp ?? gen;
  const [shown, setShown] = useState(false);
  const describedBy =
    [error ? `${id}-error` : null, rules ? `${id}-rules` : null].filter(Boolean).join(" ") ||
    undefined;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
      <style>{controlCss(colorTokens.interactive.primary)}</style>
      <label
        htmlFor={id}
        style={{
          display: "block",
          fontSize: typographyTokens.fontSize.md,
          fontWeight: 500,
          color: error ? colorTokens.interactive.error : colorTokens.text.primary,
        }}
      >
        {label}
        {props.required && (
          <span
            style={{ color: colorTokens.interactive.error, marginLeft: "2px" }}
            aria-hidden="true"
          >
            *
          </span>
        )}
      </label>
      <div style={{ display: "flex", gap: spacingTokens.xs }}>
        <input
          id={id}
          type={shown ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={autoComplete}
          spellCheck={false}
          autoCapitalize="off"
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          style={{
            flex: 1,
            minWidth: 0,
            height: `${CONTROL_HEIGHTS.md}px`,
            boxSizing: "border-box",
            padding: "0 12px",
            border: `1px solid ${error ? colorTokens.interactive.error : colorTokens.border.control}`,
            borderRadius: radiusTokens.md,
            font: "inherit",
            fontSize: "14px",
            background: colorTokens.background.primary,
            color: colorTokens.text.primary,
          }}
          {...{ [CONTROL_ATTRIBUTE]: "" }}
          {...props}
        />
        <button
          type="button"
          aria-controls={id}
          onClick={() => setShown((s) => !s)}
          {...{ [CONTROL_ATTRIBUTE]: "" }}
          style={{
            minWidth: 64,
            height: `${CONTROL_HEIGHTS.md}px`,
            boxSizing: "border-box",
            padding: "0 12px",
            border: `1px solid ${colorTokens.border.control}`,
            borderRadius: radiusTokens.md,
            background: colorTokens.background.primary,
            color: colorTokens.text.primary,
            cursor: "pointer",
            font: "inherit",
          }}
        >
          {shown ? t("Hide") : t("Show")}{" "}
          <span
            style={{
              position: "absolute",
              width: 1,
              height: 1,
              overflow: "hidden",
              clip: "rect(0 0 0 0)",
            }}
          >
            password
          </span>
        </button>
      </div>
      {error && (
        <span
          id={`${id}-error`}
          style={{ color: colorTokens.interactive.error, fontSize: typographyTokens.fontSize.xs }}
        >
          {error}
        </span>
      )}
      {rules && (
        <ul
          id={`${id}-rules`}
          style={{
            margin: 0,
            paddingLeft: 0,
            listStyle: "none",
            fontSize: typographyTokens.fontSize.xs,
          }}
        >
          {rules.map((r) => {
            const ok = r.test(value);
            return (
              <li
                key={t(r.label)}
                style={{ color: ok ? colorTokens.interactive.success : colorTokens.text.secondary }}
              >
                <span aria-hidden="true">{ok ? "✓ " : "○ "}</span>
                {t(r.label)}
                <span
                  style={{
                    position: "absolute",
                    width: 1,
                    height: 1,
                    overflow: "hidden",
                    clip: "rect(0 0 0 0)",
                  }}
                >
                  {ok ? ", met" : ", not met"}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

PasswordInput.displayName = "PasswordInput";
