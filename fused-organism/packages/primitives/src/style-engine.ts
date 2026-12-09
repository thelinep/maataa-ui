/**
 * @maataa/primitives/style-engine
 *
 * CSP-safe styling for MAATAA components.
 *
 * MAATAA components are written with React `style={{ ... }}` props. A strict
 * Content-Security-Policy (`style-src 'self' 'nonce-…'` without
 * `'unsafe-inline'`) drops `style="…"` attributes and bare `<style>` tags that
 * arrive in server-rendered HTML. MAATAA's JSX runtime (see `jsx-runtime.ts`)
 * therefore turns every host-element `style` object into a deterministic class
 * and every bare `<style>` tag into a registered stylesheet:
 *
 * - In the browser, rules go into a constructable stylesheet through the CSS
 *   Object Model, which CSP does not restrict, so no nonce is needed.
 * - On the server, rules are kept in a registry. A host app flushes them into
 *   one `<style nonce="…">` element (see `createStyleFlusher`).
 *
 * The class for a given style object is the same on server and client, so
 * hydration matches.
 */

import type { CSSProperties } from "react";

/** CSS properties that React leaves unitless when given a number. */
const UNITLESS = new Set([
  "animationIterationCount",
  "aspectRatio",
  "borderImageOutset",
  "borderImageSlice",
  "borderImageWidth",
  "boxFlex",
  "boxFlexGroup",
  "boxOrdinalGroup",
  "columnCount",
  "columns",
  "flex",
  "flexGrow",
  "flexPositive",
  "flexShrink",
  "flexNegative",
  "flexOrder",
  "gridArea",
  "gridRow",
  "gridRowEnd",
  "gridRowSpan",
  "gridRowStart",
  "gridColumn",
  "gridColumnEnd",
  "gridColumnSpan",
  "gridColumnStart",
  "fontWeight",
  "lineClamp",
  "lineHeight",
  "opacity",
  "order",
  "orphans",
  "scale",
  "tabSize",
  "widows",
  "zIndex",
  "zoom",
  "fillOpacity",
  "floodOpacity",
  "stopOpacity",
  "strokeDasharray",
  "strokeDashoffset",
  "strokeMiterlimit",
  "strokeOpacity",
  "strokeWidth",
  "WebkitLineClamp",
]);

/** Prefix of every generated class. */
export const STYLE_CLASS_PREFIX = "m-";

/** Attribute that marks the server-rendered `<style>` element. */
export const STYLE_ELEMENT_ATTRIBUTE = "data-maataa-styles";

/** Past this many cached entries, new entries still work but are not cached. */
const CACHE_LIMIT = 50_000;

function hyphenate(property: string): string {
  if (property.startsWith("--")) return property;
  return property.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`).replace(/^ms-/, "-ms-");
}

function toValue(property: string, value: unknown): string {
  if (typeof value === "number" && value !== 0 && !UNITLESS.has(property) && !property.startsWith("--")) {
    return `${value}px`;
  }
  return String(value).trim();
}

/** Serialises a React style object to CSS declarations, as React would render it inline. */
export function styleToDeclarations(style: CSSProperties | Record<string, unknown>): string {
  let out = "";
  for (const property of Object.keys(style)) {
    const value = (style as Record<string, unknown>)[property];
    if (value === null || value === undefined || typeof value === "boolean" || value === "") continue;
    out += `${hyphenate(property)}:${toValue(property, value)};`;
  }
  return out;
}

/** 53-bit string hash (cyrb53), rendered in base 36. */
export function hashString(input: string): string {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < input.length; i += 1) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}

interface Entry {
  key: string;
  css: string;
}

/** Ordered registry of every rule and stylesheet seen in this process. */
const entries: Entry[] = [];
const known = new Set<string>();
const declarationsByClass = new Map<string, string>();

const isBrowser = typeof window !== "undefined" && typeof document !== "undefined";

let ruleSheet: CSSStyleSheet | null = null;
const injectedSheets = new Set<string>();

function adopt(sheet: CSSStyleSheet): boolean {
  try {
    const doc = document as Document & { adoptedStyleSheets?: CSSStyleSheet[] };
    if (!Array.isArray(doc.adoptedStyleSheets)) return false;
    doc.adoptedStyleSheets = [...doc.adoptedStyleSheets, sheet];
    return true;
  } catch {
    return false;
  }
}

/**
 * Fallback for browsers without constructable stylesheets: a `<style>` element
 * that reuses the nonce of the server-rendered MAATAA style element (or of a
 * `<meta name="csp-nonce">`). Rules still go in through CSSOM.
 */
function fallbackSheet(): CSSStyleSheet | null {
  try {
    const existing = document.querySelector<HTMLStyleElement>(`style[${STYLE_ELEMENT_ATTRIBUTE}]`);
    const nonce =
      existing?.nonce ||
      document.querySelector<HTMLMetaElement>('meta[name="csp-nonce"]')?.content ||
      undefined;
    const el = document.createElement("style");
    el.setAttribute(`${STYLE_ELEMENT_ATTRIBUTE}-client`, "");
    if (nonce) el.nonce = nonce;
    document.head.appendChild(el);
    return el.sheet;
  } catch {
    return null;
  }
}

function newSheet(): CSSStyleSheet | null {
  try {
    if (typeof CSSStyleSheet === "function") {
      const sheet = new CSSStyleSheet();
      if (adopt(sheet)) return sheet;
    }
  } catch {
    /* fall through */
  }
  return fallbackSheet();
}

function insertRule(rule: string): void {
  if (!isBrowser) return;
  if (!ruleSheet) ruleSheet = newSheet();
  if (!ruleSheet) return;
  try {
    ruleSheet.insertRule(rule, ruleSheet.cssRules.length);
  } catch {
    /* an invalid declaration is dropped, as the browser drops it inline */
  }
}

function insertSheet(key: string, css: string): void {
  if (!isBrowser || injectedSheets.has(key)) return;
  injectedSheets.add(key);
  try {
    if (typeof CSSStyleSheet === "function") {
      const sheet = new CSSStyleSheet();
      sheet.replaceSync(css);
      if (adopt(sheet)) return;
    }
  } catch {
    /* fall through */
  }
  const sheet = fallbackSheet();
  if (!sheet) return;
  for (const rule of splitRules(css)) {
    try {
      sheet.insertRule(rule, sheet.cssRules.length);
    } catch {
      /* skip */
    }
  }
}

/** Splits a stylesheet into top-level rules (handles nested @media / @keyframes blocks). */
export function splitRules(css: string): string[] {
  const rules: string[] = [];
  let depth = 0;
  let start = 0;
  let quote: string | null = null;
  for (let i = 0; i < css.length; i += 1) {
    const ch = css[i];
    if (quote) {
      if (ch === "\\") i += 1;
      else if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") quote = ch;
    else if (ch === "/" && css[i + 1] === "*") {
      const end = css.indexOf("*/", i + 2);
      i = end === -1 ? css.length : end + 1;
    } else if (ch === "{") depth += 1;
    else if (ch === "}") {
      depth -= 1;
      if (depth === 0) {
        const rule = css.slice(start, i + 1).trim();
        if (rule) rules.push(rule);
        start = i + 1;
      }
    }
  }
  return rules;
}

function remember(key: string, css: string): void {
  if (known.has(key)) return;
  if (known.size < CACHE_LIMIT || !isBrowser) {
    known.add(key);
    entries.push({ key, css });
    for (const listener of listeners) listener();
  }
}

const listeners = new Set<() => void>();

/**
 * Returns the class for a React style object, registering its rule.
 * The selector repeats the class three times so the rule outranks ordinary
 * app CSS the way an inline style would, while still yielding to animations.
 */
export function styleClass(
  style: CSSProperties | Record<string, unknown> | null | undefined,
): string | undefined {
  if (!style || typeof style !== "object") return undefined;
  const declarations = styleToDeclarations(style);
  if (!declarations) return undefined;
  const className = `${STYLE_CLASS_PREFIX}${hashString(declarations)}`;
  if (!known.has(className)) {
    declarationsByClass.set(className, declarations);
    const rule = `.${className}.${className}.${className}{${declarations}}`;
    remember(className, rule);
    insertRule(rule);
  }
  return className;
}

/** Registers the text of a component-owned `<style>` tag (keyframes, media queries). */
export function registerStylesheet(css: string): string | undefined {
  const text = css.trim();
  if (!text) return undefined;
  const key = `sheet-${hashString(text)}`;
  remember(key, text);
  insertSheet(key, text);
  return key;
}

/** The declarations behind a generated class (e.g. `m-1abc`), or `undefined`. */
export function declarationsForClass(className: string): string | undefined {
  return declarationsByClass.get(className);
}

/** Every registered rule and stylesheet, in registration order. */
export function getRegisteredCss(): string {
  return entries.map((entry) => entry.css).join("\n");
}

/** Number of registered entries (for tests and diagnostics). */
export function registeredStyleCount(): number {
  return entries.length;
}

/**
 * A per-request flusher for server rendering. Each `flush()` returns the CSS
 * registered since the previous flush (and never repeats an entry for the same
 * flusher). Wire it to the framework's "insert HTML" hook and render the result
 * in `<style data-maataa-styles nonce={nonce}>`.
 *
 * @example Next.js App Router
 * ```tsx
 * "use client";
 * const [flusher] = useState(createStyleFlusher);
 * useServerInsertedHTML(() => {
 *   const css = flusher.flush();
 *   return css ? <style data-maataa-styles="" nonce={nonce} dangerouslySetInnerHTML={{ __html: css }} /> : null;
 * });
 * ```
 */
export function createStyleFlusher(): { flush(): string } {
  let cursor = 0;
  return {
    flush() {
      if (cursor >= entries.length) return "";
      const css = entries
        .slice(cursor)
        .map((entry) => entry.css)
        .join("\n");
      cursor = entries.length;
      return css;
    },
  };
}

/** Subscribes to new registrations. Returns an unsubscribe function. */
export function onStyleRegistered(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Clears the registry. For tests only. */
export function resetStyleRegistryForTests(): void {
  entries.length = 0;
  known.clear();
  declarationsByClass.clear();
  injectedSheets.clear();
  ruleSheet = null;
}

/** Attribute that marks a MAATAA form control or button (see `controlCss`). */
export const CONTROL_ATTRIBUTE = "data-maataa-control";

/** One control height scale for inputs, selects and buttons, in px. */
export const CONTROL_HEIGHTS = { sm: 36, md: 44, lg: 48 } as const;

/**
 * Shared state styles for every MAATAA control: one keyboard focus ring.
 * Pseudo-classes cannot be expressed in style objects, so controls render
 * this text in a bare `<style>`, which MAATAA's runtime registers once.
 * `!important` lets the ring win over the control's own `outline: none`.
 */
export function controlCss(focusColor: string): string {
  return (
    `[${CONTROL_ATTRIBUTE}]:focus{outline:none}` +
    `[${CONTROL_ATTRIBUTE}]:focus-visible{outline:2px solid ${focusColor} !important;outline-offset:2px !important}`
  );
}
