/**
 * @maataa/ui/jsx-runtime
 *
 * MAATAA's own JSX runtime, used only when MAATAA components are compiled
 * (`"jsxImportSource": "@maataa/ui"`). Re-exports @maataa/primitives/jsx-runtime,
 * which moves host-element `style={{…}}` into CSP-safe classes and registers
 * bare `<style>` tags. Apps that consume MAATAA keep React's own runtime.
 */
export { Fragment, jsx, jsxs, transformHostProps } from "@maataa/primitives/jsx-runtime";
