import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const root = path.resolve(new URL("..", import.meta.url).pathname);
const tsc = path.join(root, "node_modules", "typescript", "bin", "tsc");
const packages = [
  "tokens",
  "primitives",
  "maataa-ui",
  "shell",
  "film",
  "events",
  "labs",
  "domain-primitives",
  "workflow-primitives",
  "evidence-primitives",
  "generative-primitives",
  "composites",
  "templates",
];

function makeRelativeImportsNodeCompatible(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const filename = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      makeRelativeImportsNodeCompatible(filename);
      continue;
    }
    if (!entry.name.endsWith(".js")) continue;

    const source = fs.readFileSync(filename, "utf8");
    const output = source.replace(/(["'])(\.\.?\/[^"']+)\1/g, (match, quote, specifier) => {
      if (path.extname(specifier)) return match;
      const target = path.resolve(path.dirname(filename), specifier);
      if (fs.existsSync(`${target}.js`)) return `${quote}${specifier}.js${quote}`;
      if (fs.existsSync(path.join(target, "index.js"))) {
        return `${quote}${specifier}/index.js${quote}`;
      }
      return match;
    });
    if (output !== source) fs.writeFileSync(filename, output);
  }
}

// Preserve Next.js client boundaries in the emitted JavaScript. TypeScript
// currently preserves directives, but this explicit build step keeps the
// package contract intact if the compiler pipeline changes.
function addClientBoundary(filename) {
  const source = fs.readFileSync(filename, "utf8");
  if (!/^\uFEFF?\s*["']use client["'];/.test(source)) {
    fs.writeFileSync(filename, `"use client";\n${source}`);
  }
}

function addLegacyUiCompatibilityExports() {
  const uiRoot = path.join(root, "packages", "maataa-ui");
  const uiDist = path.join(uiRoot, "dist");
  for (const name of ["film", "labs"]) {
    const source = path.join(root, "packages", name, "dist");
    const target = path.join(uiDist, "legacy", name);
    fs.rmSync(target, { recursive: true, force: true });
    fs.cpSync(source, target, { recursive: true });
  }

  const modules = {
    actions: ["film/actions/CallSheetPublishBar"],
    ai: ["film/ai/ChatBlocks", "film/ai/LocalChat"],
    data: [
      ...[
        "CallSheetPrintView",
        "CrewIdCard",
        "CrewProfile",
        "DroneViews",
        "LogisticsComposites",
        "ProductionComposites",
        "ProductionListing",
        "RehearsalViews",
        "SceneProgressTracker",
        "ShotList",
        "TimesheetViews",
        "VfxShotTable",
        "WorkstationOutputs",
        "departments",
        "nova",
        "PitchViews",
        "CrewMemberAvatar",
        "Slate",
        "PitchSlideThumbnail",
      ].map((module) => `film/data/${module}`),
      "labs/data/FinanceComposites",
      "labs/data/CultureComposites",
      "labs/data/Web3",
      "labs/data/BeingAvatar",
    ],
    forms: [
      "film/forms/CallSheetEditor",
      "film/forms/ScriptEditor",
      "film/forms/TimesheetEntryForm",
      "film/forms/productionRoleOptions",
    ],
    maps: ["film/maps/LocationSite"],
    whiteboard: ["film/whiteboard/ShotPickers", "film/whiteboard/storyboardSwatches"],
  };

  for (const [category, entries] of Object.entries(modules)) {
    const js = path.join(uiDist, category, "index.js");
    const dts = path.join(uiDist, category, "index.d.ts");
    if (!fs.existsSync(js) || !fs.existsSync(dts))
      throw new Error(`legacy alias target missing: ${category}`);
    const blockJs = [
      "",
      "// Deprecated domain re-exports; remove in @maataa/ui 1.1.0.",
      ...entries.map((entry) => `export * from "../legacy/${entry}.js";`),
      "",
    ].join("\n");
    const blockDts = [
      "",
      "/** @deprecated Import these exports from @maataa/film or @maataa/labs. Compatibility removal is scheduled for @maataa/ui 1.1.0. */",
      ...entries.map((entry) => `export * from "../legacy/${entry}.js";`),
      "",
    ].join("\n");
    fs.appendFileSync(js, blockJs);
    fs.appendFileSync(dts, blockDts);
  }
}

if (!fs.existsSync(tsc)) {
  console.error("build: TypeScript is unavailable; install the fused workspace dependencies first");
  process.exit(1);
}

for (const packageDirectory of packages) {
  const packageRoot = path.join(root, "packages", packageDirectory);
  const manifestPath = path.join(packageRoot, "package.json");
  const projectPath = path.join(packageRoot, "tsconfig.json");
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  const compile = spawnSync(process.execPath, [tsc, "--project", projectPath], {
    cwd: root,
    stdio: "inherit",
  });

  if (compile.error) throw compile.error;
  if (compile.status !== 0) process.exit(compile.status ?? 1);

  makeRelativeImportsNodeCompatible(path.join(packageRoot, "dist"));
  if (manifest.name === "@maataa/ui") {
    const dist = path.join(packageRoot, "dist");
    const themeSource = path.join(packageRoot, "src", "themes");
    const themeDist = path.join(dist, "themes");
    fs.copyFileSync(path.join(themeSource, "inter.css"), path.join(themeDist, "inter.css"));
    fs.cpSync(path.join(themeSource, "files"), path.join(themeDist, "files"), { recursive: true });
    fs.copyFileSync(
      path.join(packageRoot, "src", "frames", "frames.css"),
      path.join(dist, "frames.css"),
    );
    // These categories contain hooks, browser APIs, or event-driven controls.
    // Keep static categories, registry data, tokens, and ThemeStyle server-safe.
    const clientCategories = new Set([
      "./actions",
      "./ai",
      "./client",
      "./data",
      "./forms",
      "./i18n",
      "./maps",
      "./navigation",
      "./status",
      "./surfaces",
      "./themes",
      "./trust",
      "./whiteboard",
    ]);
    for (const [name, entry] of Object.entries(manifest.exports)) {
      if (!clientCategories.has(name)) continue;
      const target = entry.default && path.resolve(packageRoot, entry.default);
      if (target && fs.existsSync(target)) addClientBoundary(target);
    }
    // The root re-exports the full visual surface, so it is itself a client entry.
    addClientBoundary(path.join(dist, "index.js"));
  }
  if (manifest.name === "@maataa/primitives") {
    // Styled primitives register their CSP-safe rules (see style-engine.ts)
    // while rendering; they must render in the client/SSR module graph that the
    // host app's style registry flushes, so mark them as client entries. The
    // style engine, JSX runtime and registry data stay directive-free.
    const serverSafe = new Set([
      "style-engine.js",
      "jsx-runtime.js",
      "jsx-dev-runtime.js",
      "masterPrimitiveRegistry.js",
    ]);
    const dist = path.join(packageRoot, "dist");
    for (const name of fs.readdirSync(dist)) {
      if (name.endsWith(".js") && !serverSafe.has(name)) addClientBoundary(path.join(dist, name));
    }
  }
  const entry = path.join(packageRoot, "dist", "index.js");
  if (!fs.existsSync(entry) || !fs.existsSync(path.join(packageRoot, "dist", "index.d.ts"))) {
    console.error(`build: ${manifest.name} did not emit its declared entry points`);
    process.exit(1);
  }
}

addLegacyUiCompatibilityExports();
console.log(`build PASS: ${packages.length} canonical UI and TLPS packages`);
