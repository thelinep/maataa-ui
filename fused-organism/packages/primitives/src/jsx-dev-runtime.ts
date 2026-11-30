/**
 * @maataa/primitives/jsx-dev-runtime
 * Development twin of `jsx-runtime.ts` (used by Vite / Vitest in dev mode).
 */

import * as ReactJsxDev from "react/jsx-dev-runtime";
import { transformHostProps } from "./jsx-runtime";

export const Fragment = ReactJsxDev.Fragment;

export function jsxDEV(
  type: unknown,
  props: Record<string, unknown> | null | undefined,
  key: unknown,
  isStaticChildren: boolean,
  source?: unknown,
  self?: unknown,
) {
  const next = transformHostProps(type, props);
  if (next === null) {
    return ReactJsxDev.jsxDEV(Fragment, {}, key as string | undefined, false, source as never, self);
  }
  return ReactJsxDev.jsxDEV(
    type as never,
    next as never,
    key as string | undefined,
    isStaticChildren,
    source as never,
    self,
  );
}
