/**
 * @maataa/ui/forms/SearchInput
 * Text input specialized for search, with a search icon and clear button
 */

import { useT } from "../i18n/LocaleProvider";
import React from "react";
import { colorTokens, radiusTokens } from "../tokens";
import { CONTROL_ATTRIBUTE, controlCss } from "@maataa/primitives/style-engine";

export interface SearchInputProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "type" | "onChange"
> {
  /**
   * Current search value (controlled)
   */
  value?: string;

  /**
   * Called with the new value on every keystroke
   */
  onChange?: (value: string) => void;

  /**
   * Called when the clear button is pressed. Also clears the input's own value.
   */
  onClear?: () => void;

  /**
   * Placeholder text
   * @default 'Search...'
   */
  placeholder?: string;
}

/**
 * SearchInput
 * A text input pre-configured for search: a search icon on the left
 * and a clear ("×") button that appears once there's a value.
 *
 * @example
 * ```tsx
 * const [query, setQuery] = useState("");
 * <SearchInput value={query} onChange={setQuery} onClear={() => setQuery("")} />
 * ```
 */
export const SearchInput = React.forwardRef<HTMLInputElement, SearchInputProps>(
  (
    { value = "", onChange, onClear, placeholder: placeholderProp, className, style, ...props },
    ref
  ) => {
    const t = useT();
    const placeholder = placeholderProp ?? t("Search...");
    return (
      <div style={{ position: "relative", display: "flex", alignItems: "center", width: "100%" }}>
        <style>{controlCss(colorTokens.interactive.primary)}</style>
        <span
          aria-hidden="true"
          style={{
            position: "absolute",
            left: "10px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            pointerEvents: "none",
            color: colorTokens.text.secondary,
            fontSize: "14px",
          }}
        >
          🔍
        </span>
        <input
          ref={ref}
          type="search"
          role="searchbox"
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange?.(e.target.value)}
          onFocus={(e) => {
            props.onFocus?.(e);
          }}
          onBlur={(e) => {
            props.onBlur?.(e);
          }}
          className={className}
          style={{
            width: "100%",
            padding: value ? "10px 36px 10px 32px" : "10px 10px 10px 32px",
            fontSize: "14px",
            border: `1px solid ${colorTokens.border.control}`,
            borderRadius: radiusTokens.md,
            outline: "none",
            transition: "all 0.2s ease",
            backgroundColor: colorTokens.background.primary,
            color: colorTokens.text.primary,
            boxSizing: "border-box",
            ...style,
          }}
          {...{ [CONTROL_ATTRIBUTE]: "" }}
          {...props}
        />
        {value && (
          <button
            type="button"
            aria-label={t("Clear search")}
            onClick={onClear}
            style={{
              position: "absolute",
              right: "6px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              // 24px target (WCAG 2.5.8)
              width: "24px",
              height: "24px",
              padding: 0,
              border: "none",
              borderRadius: radiusTokens.full,
              background: "none",
              color: colorTokens.text.secondary,
              cursor: "pointer",
              fontSize: "16px",
              lineHeight: 1,
            }}
          >
            ×
          </button>
        )}
      </div>
    );
  }
);

SearchInput.displayName = "SearchInput";
