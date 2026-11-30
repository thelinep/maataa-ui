import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

const src = (file: string) => fileURLToPath(new URL(`./src/${file}`, import.meta.url));

const inlineStyles = process.env.MAATAA_INLINE_STYLES === "1";

export default defineConfig({
  // MAATAA_INLINE_STYLES=1 compiles with React's own runtime (inline styles), for comparison runs.
  plugins: [react({ jsxImportSource: inlineStyles ? "react" : "@maataa/ui" })],
  resolve: {
    alias: [
      { find: /^@maataa\/ui\/jsx-runtime$/, replacement: src("jsx-runtime.ts") },
      { find: /^@maataa\/ui\/jsx-dev-runtime$/, replacement: src("jsx-dev-runtime.ts") },
    ],
  },
  test: {
    // Vitest's on-disk module cache is keyed by file content, not by the JSX runtime,
    // so each runtime gets its own cache folder.
    experimental: {
      fsModuleCachePath: `node_modules/.vitest-cache/${inlineStyles ? "react-jsx" : "maataa-jsx-v1"}`,
    },
    globals: true,
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
    coverage: {
      provider: "v8",
      reporter: ["text", "json", "html", "lcov"],
      exclude: [
        "node_modules/",
        "dist/",
        ".storybook/",
        "**/*.stories.tsx",
        "**/*.test.tsx",
      ],
    },
  },
});
