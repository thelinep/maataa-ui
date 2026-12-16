import React from "react";
import { Input, type InputProps } from "../primitives/Input";

export interface DateFieldProps extends Omit<InputProps, "type"> {
  type: "date" | "datetime-local";
  /** Locale passed to the native control for browser-specific field ordering. */
  locale?: string;
  /** Optional localized read-back, supplied by the product's locale adapter. */
  displayValue?: string;
  /** ID for the read-back when the caller references it with aria-describedby. */
  displayValueId?: string;
}

/** Native date input with consistent MAATAA field labels, errors and helper text. */
export const DateField = React.forwardRef<HTMLInputElement, DateFieldProps>(
  ({ type, locale, displayValue, displayValueId, ...props }, ref) => (
    <div style={{ display: "grid", gap: "4px", width: "100%" }}>
      <Input
        {...props}
        ref={ref}
        type={type}
        lang={locale}
        aria-describedby={
          [props["aria-describedby"], displayValueId].filter(Boolean).join(" ") || undefined
        }
      />
      {displayValue && (
        <span id={displayValueId} aria-hidden="true">
          {displayValue}
        </span>
      )}
    </div>
  )
);

DateField.displayName = "DateField";
