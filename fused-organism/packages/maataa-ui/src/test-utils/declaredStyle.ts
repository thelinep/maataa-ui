/**
 * Test helpers for MAATAA's CSP-safe styling.
 *
 * MAATAA's JSX runtime moves `style={{…}}` into generated classes, so
 * `element.style` is empty in tests. `declaredStyle(el)` rebuilds what the
 * element used to carry inline: the declarations behind its `m-…` classes,
 * plus any real inline style. Assert on it exactly as on `el.style`.
 */

import { declarationsForClass } from "../style-engine";

export function declaredStyle(el: Element | null | undefined): CSSStyleDeclaration {
  let css = "";
  if (el) {
    for (const className of Array.from(el.classList)) {
      css += declarationsForClass(className) ?? "";
    }
    css += el.getAttribute("style") ?? "";
  }
  const probe = document.createElement("div");
  // One declaration at a time: jsdom's cssText setter drops every declaration
  // when any one of them fails to parse.
  for (const declaration of splitDeclarations(css)) {
    const colon = declaration.indexOf(":");
    if (colon <= 0) continue;
    const property = declaration.slice(0, colon).trim();
    const value = declaration.slice(colon + 1).trim();
    try {
      probe.style.setProperty(property, value);
    } catch {
      /* unparsable in jsdom; skip */
    }
  }
  return probe.style;
}

function splitDeclarations(css: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < css.length; i += 1) {
    const ch = css[i];
    if (ch === "(") depth += 1;
    else if (ch === ")") depth -= 1;
    else if (ch === ";" && depth === 0) {
      out.push(css.slice(start, i));
      start = i + 1;
    }
  }
  out.push(css.slice(start));
  return out.filter((part) => part.trim());
}

/** `declaredStyle(el).cssText`, lower-cased — the old `getAttribute("style")`. */
export function declaredStyleText(el: Element | null | undefined): string {
  return declaredStyle(el).cssText.toLowerCase();
}
