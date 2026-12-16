import React, { useEffect, useRef, useState } from "react";
import { Select, type SelectOption } from "./Select";

type SharedProps = {
  label: string;
  name: string;
  options: SelectOption[];
  placeholder?: string;
  disabled?: boolean;
  error?: string;
  noOptionsText?: string;
  className?: string;
};

export type SearchableSelectFieldProps = SharedProps &
  ({ multiple?: false; defaultValue?: string } | { multiple: true; defaultValue?: string[] });

/** Searchable native-form field with reset support and an accessible MAATAA combobox. */
export function SearchableSelectField(props: SearchableSelectFieldProps) {
  const { label, name, options, placeholder, disabled, error, noOptionsText, className } = props;
  const initial: string | string[] = props.multiple
    ? (props.defaultValue ?? [])
    : (props.defaultValue ?? "");
  const [value, setValue] = useState<string | string[]>(initial);
  const initialKey = JSON.stringify(initial);
  const anchor = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const form = anchor.current?.closest("form");
    if (!form) return;
    const onReset = () => setValue(JSON.parse(initialKey) as string | string[]);
    form.addEventListener("reset", onReset);
    return () => form.removeEventListener("reset", onReset);
  }, [initialKey]);

  return (
    <div className={className}>
      <span ref={anchor} hidden />
      <Select
        label={label}
        name={name}
        searchable
        multiSelect={props.multiple}
        selectedDisplay={props.multiple ? "chips" : "text"}
        options={options}
        value={value}
        placeholder={placeholder}
        disabled={disabled}
        error={error}
        noOptionsText={noOptionsText}
        onChange={(next) =>
          setValue(
            props.multiple
              ? Array.isArray(next)
                ? next
                : [next]
              : Array.isArray(next)
                ? (next[0] ?? "")
                : next
          )
        }
      />
    </div>
  );
}
