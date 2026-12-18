/**
 * @maataa/ui/forms/OtpInput
 * One-time code entry with a single accessible input under a six-cell visual
 * presentation, so paste, SMS autofill and screen readers all work.
 */

import { useT } from "../i18n/LocaleProvider";
import React, { useEffect, useState } from "react";
import { colorTokens, spacingTokens, typographyTokens } from "../tokens";
import { FieldFrame, smallButtonStyle } from "./fieldKit";

export interface OtpInputProps {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  /** Called once all digits are in */
  onComplete?: (value: string) => void;
  /** Number of characters @default 6 */
  length?: number;
  /** Allow letters as well as digits @default false */
  alphanumeric?: boolean;
  hint?: React.ReactNode | false;
  error?: string;
  /** Show a "Send a new code" button with this cooldown in seconds */
  onResend?: () => void;
  resendAfterSeconds?: number;
  autoFocus?: boolean;
}

/**
 * OtpInput
 * Uses autocomplete="one-time-code". Spaces and dashes in a pasted code are
 * ignored. Progress is given in words ("4 of 6 characters").
 */
export function OtpInput({
  label: labelProp,
  value,
  onChange,
  onComplete,
  length = 6,
  alphanumeric = false,
  hint,
  error,
  onResend,
  resendAfterSeconds = 30,
  autoFocus,
}: OtpInputProps) {
  const t = useT();
  const label = labelProp ?? t("Verification code");
  const [wait, setWait] = useState(onResend ? resendAfterSeconds : 0);
  const [focused, setFocused] = useState(false);
  useEffect(() => {
    if (wait <= 0) return undefined;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  const clean = (s: string) =>
    (alphanumeric ? s.replace(/[^0-9a-z]/gi, "").toUpperCase() : s.replace(/\D/g, "")).slice(
      0,
      length
    );

  const resolvedHint = (() => {
    if (hint === false) return undefined;
    return (
      hint ??
      (alphanumeric
        ? t("Enter the {length}-character authenticator recovery code.", { length })
        : t("Enter the {length}-digit authenticator code.", { length }))
    );
  })();

  return (
    <FieldFrame label={label} hint={resolvedHint} error={error}>
      {(ids) => (
        <div style={{ display: "flex", flexDirection: "column", gap: spacingTokens.xs }}>
          <div
            className="maataa-otp-cells"
            data-invalid={error ? "true" : undefined}
            style={{
              position: "relative",
              display: "grid",
              gridTemplateColumns: `repeat(${length}, minmax(0, 1fr))`,
              gap: spacingTokens.sm,
              maxWidth: `${length * 3.25 + (length - 1) * 0.5}rem`,
              borderRadius: 8,
              outline: focused ? `2px solid ${colorTokens.interactive.primary}` : undefined,
              outlineOffset: focused ? 2 : undefined,
            }}
          >
            {Array.from({ length }, (_, index) => (
              <span
                className="maataa-otp-cell"
                aria-hidden="true"
                key={index}
                style={{
                  display: "grid",
                  placeItems: "center",
                  minWidth: 0,
                  height: 52,
                  border: `1px solid ${error ? colorTokens.interactive.error : colorTokens.border.control}`,
                  borderRadius: 8,
                  background: colorTokens.background.primary,
                  color: colorTokens.text.primary,
                  fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
                  fontSize: typographyTokens.fontSize.xl,
                  lineHeight: 1,
                }}
              >
                {value[index] ?? ""}
              </span>
            ))}
            <input
              id={ids.id}
              value={value}
              onChange={(e) => {
                const v = clean(e.target.value);
                onChange(v);
                if (v.length === length) onComplete?.(v);
              }}
              inputMode={alphanumeric ? "text" : "numeric"}
              autoComplete="one-time-code"
              autoCapitalize="characters"
              spellCheck={false}
              maxLength={length + 8}
              autoFocus={autoFocus}
              aria-invalid={error ? true : undefined}
              aria-describedby={[ids.describedBy, `${ids.id}-count`].filter(Boolean).join(" ")}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              style={{
                position: "absolute",
                inset: 0,
                zIndex: 1,
                width: "100%",
                height: "100%",
                padding: 0,
                border: 0,
                opacity: 0.01,
                cursor: "text",
                background: "transparent",
                color: "transparent",
                caretColor: "transparent",
                boxSizing: "border-box",
              }}
            />
          </div>
          <span
            id={`${ids.id}-count`}
            style={{ fontSize: typographyTokens.fontSize.xs, color: colorTokens.text.secondary }}
          >
            {value.length} of {length} {alphanumeric ? "characters" : "digits"}
          </span>
          {onResend && (
            <div>
              <button
                type="button"
                disabled={wait > 0}
                onClick={() => {
                  onResend();
                  setWait(resendAfterSeconds);
                }}
                style={smallButtonStyle}
              >
                {wait > 0 ? t("Send a new code in {wait} s", { wait }) : t("Send a new code")}
              </button>
            </div>
          )}
        </div>
      )}
    </FieldFrame>
  );
}
