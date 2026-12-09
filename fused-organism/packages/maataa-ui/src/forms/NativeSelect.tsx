/**
 * @maataa/ui/forms/NativeSelect
 * A styled native `<select>` that matches `Input`.
 */

import React, { useId, useState } from "react";
import { useField } from "../primitives/Input";
import { colorTokens, radiusTokens, typographyTokens } from "../tokens";
import { CONTROL_ATTRIBUTE, CONTROL_HEIGHTS, controlCss } from "@maataa/primitives/style-engine";

export interface NativeSelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface NativeSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  /** Visible label, linked to the select with `for`/`id`. */
  label?: string;
  /** Error message; marks the select invalid and is announced as an alert. */
  error?: string;
  /** Help text under the select, linked with `aria-describedby`. */
  helperText?: string;
  /**
   * Options to render. Alternatively pass `<option>` / `<optgroup>` children,
   * which makes NativeSelect a drop-in replacement for `<select>`.
   */
  options?: NativeSelectOption[];
  /** Renders a first, empty-valued option with this text. */
  placeholder?: string;
}

const joinIds = (...ids: Array<string | undefined | false>) =>
  ids.filter(Boolean).join(" ") || undefined;

/**
 * NativeSelect
 * The browser's own `<select>`, styled like `Input`. Use it for plain form
 * fields: it submits with the form, supports `defaultValue`, works before
 * JavaScript loads and keeps the platform picker on phones. Use `Select` when
 * the list needs search, multi-select chips or rich option rendering.
 *
 * @example
 * ```tsx
 * <NativeSelect label="Status" name="state" defaultValue="planned">
 *   <option value="planned">Planned</option>
 *   <option value="done">Done</option>
 * </NativeSelect>
 * ```
 */
export const NativeSelect = React.forwardRef<HTMLSelectElement, NativeSelectProps>(
  (
    {
      label,
      error,
      helperText,
      options,
      placeholder,
      children,
      className,
      style,
      id,
      required,
      disabled,
      onFocus,
      onBlur,
      multiple,
      "aria-describedby": ariaDescribedBy,
      "aria-invalid": ariaInvalid,
      ...props
    },
    ref
  ) => {
    const [focused, setFocused] = useState(false);
    const field = useField();
    const generatedId = useId();
    const selectId = id ?? field?.id ?? generatedId;
    const messageId = error ? `${selectId}-error` : helperText ? `${selectId}-help` : undefined;
    const invalid =
      Boolean(error) || Boolean(field?.invalid) || ariaInvalid === true || ariaInvalid === "true";
    const ariaRequired = !required && field?.required ? true : undefined;

    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "6px", width: "100%" }}>
        <style>{controlCss(colorTokens.interactive.primary)}</style>
        {label && (
          <label
            htmlFor={selectId}
            style={{
              display: "block",
              fontSize: typographyTokens.fontSize.md,
              fontWeight: 500,
              color: error ? colorTokens.interactive.error : colorTokens.text.primary,
            }}
          >
            {label}
            {required && (
              <span
                style={{ color: colorTokens.interactive.error, marginLeft: "2px" }}
                aria-hidden="true"
              >
                *
              </span>
            )}
          </label>
        )}
        <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
          <select
            ref={ref}
            className={className}
            style={{
              width: "100%",
              // A list box (multiple) sizes to its rows and keeps the platform look;
              // a single select is one control-height row with a chevron.
              ...(multiple
                ? { padding: "6px 8px", minHeight: "88px" }
                : { height: `${CONTROL_HEIGHTS.md}px`, padding: "0 36px 0 12px" }),
              fontSize: "14px",
              fontFamily: "inherit",
              lineHeight: 1.4,
              border: `2px solid ${
                invalid
                  ? colorTokens.interactive.error
                  : focused
                    ? colorTokens.interactive.primary
                    : colorTokens.border.control
              }`,
              borderRadius: radiusTokens.md,
              outline: "none",
              transition: "all 0.2s ease",
              backgroundColor: colorTokens.background.primary,
              color: colorTokens.text.primary,
              boxSizing: "border-box",
              ...(multiple
                ? null
                : { appearance: "none", WebkitAppearance: "none", MozAppearance: "none" }),
              cursor: disabled ? "not-allowed" : "pointer",
              opacity: disabled ? 0.6 : 1,
              ...style,
            }}
            {...{ [CONTROL_ATTRIBUTE]: "" }}
            {...props}
            multiple={multiple}
            id={selectId}
            required={required}
            disabled={disabled}
            aria-required={ariaRequired}
            aria-invalid={invalid || undefined}
            aria-describedby={joinIds(messageId, field?.describedBy, ariaDescribedBy)}
            onFocus={(event) => {
              setFocused(true);
              onFocus?.(event);
            }}
            onBlur={(event) => {
              setFocused(false);
              onBlur?.(event);
            }}
          >
            {placeholder !== undefined && <option value="">{placeholder}</option>}
            {options?.map((option) => (
              <option key={option.value} value={option.value} disabled={option.disabled}>
                {option.label}
              </option>
            ))}
            {children}
          </select>
          {!multiple && (
            <svg
              aria-hidden="true"
              focusable="false"
              viewBox="0 0 16 16"
              width="16"
              height="16"
              style={{
                position: "absolute",
                right: "12px",
                pointerEvents: "none",
                color: disabled ? colorTokens.text.secondary : colorTokens.text.primary,
              }}
            >
              <path
                d="M4 6l4 4 4-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </div>
        {error && (
          <span
            id={`${selectId}-error`}
            role="alert"
            style={{ fontSize: "12px", color: colorTokens.interactive.error }}
          >
            {error}
          </span>
        )}
        {helperText && !error && (
          <span
            id={`${selectId}-help`}
            style={{ fontSize: "12px", color: colorTokens.text.secondary }}
          >
            {helperText}
          </span>
        )}
      </div>
    );
  }
);

NativeSelect.displayName = "NativeSelect";
