/**
 * @maataa/primitives/jsx-runtime
 *
 * MAATAA's own JSX runtime, used only when MAATAA components are compiled
 * (`"jsxImportSource": "@maataa/primitives"`, or `"@maataa/ui"`, which re-exports this runtime). It wraps React's runtime and makes
 * MAATAA's markup CSP-safe:
 *
 * - `style={{…}}` on a host element (div, span, svg …) becomes a class from
 *   the style engine, merged into `className`.
 * - A bare `<style>{css}</style>` (no `nonce`) is registered with the style
 *   engine and renders nothing.
 *
 * Apps that consume MAATAA keep using React's runtime; this file changes
 * nothing outside MAATAA's compiled output.
 */

import * as ReactJsx from "react/jsx-runtime";
import { registerStylesheet, styleClass } from "./style-engine";

export const Fragment = ReactJsx.Fragment;

type Props = Record<string, unknown> | null | undefined;

function textOf(children: unknown): string | null {
  if (typeof children === "string") return children;
  if (typeof children === "number") return String(children);
  if (Array.isArray(children)) {
    let out = "";
    for (const child of children) {
      const part = textOf(child);
      if (part === null) return null;
      out += part;
    }
    return out;
  }
  if (children === null || children === undefined || children === false) return "";
  return null;
}

/** Returns props with `style` moved into `className`, or `null` when the element should not render. */
export function transformHostProps(type: unknown, props: Props): Props | null {
  if (typeof type !== "string" || !props) return props;

  if (type === "style" && !("nonce" in props)) {
    const inner = props.dangerouslySetInnerHTML as { __html?: unknown } | undefined;
    const css = inner && typeof inner.__html === "string" ? inner.__html : textOf(props.children);
    if (css !== null) {
      registerStylesheet(css);
      return null;
    }
    return props;
  }

  const style = props.style;
  if (!style || typeof style !== "object") return props;
  const className = styleClass(style as Record<string, unknown>);
  const rest = { ...props };
  delete rest.style;
  if (!className) return rest;
  const existing = rest.className;
  rest.className = typeof existing === "string" && existing ? `${existing} ${className}` : className;
  return rest;
}

const empty = (key?: unknown) => ReactJsx.jsx(Fragment, {}, key as string | undefined);

export function jsx(type: unknown, props: Props, key?: unknown) {
  const next = transformHostProps(type, props);
  if (next === null) return empty(key);
  return ReactJsx.jsx(type as never, next as never, key as string | undefined);
}

export function jsxs(type: unknown, props: Props, key?: unknown) {
  const next = transformHostProps(type, props);
  if (next === null) return empty(key);
  return ReactJsx.jsxs(type as never, next as never, key as string | undefined);
}
