import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import ts from "typescript";

const root = path.resolve(new URL("../..", import.meta.url).pathname);
const csvPath = path.resolve(root, "../docs/product/EXPORT_CLASSIFICATION.csv");

function parseCsv(text) {
  const records = [];
  let row = [];
  let cell = "";
  let quoted = false;
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (quoted && char === '"' && text[index + 1] === '"') {
      cell += '"';
      index += 1;
    } else if (char === '"') quoted = !quoted;
    else if (!quoted && char === ",") {
      row.push(cell);
      cell = "";
    } else if (!quoted && char === "\n") {
      row.push(cell);
      if (row.some(Boolean)) records.push(row);
      row = [];
      cell = "";
    } else cell += char;
  }
  if (cell || row.length) {
    row.push(cell);
    records.push(row);
  }
  const [headers, ...data] = records;
  return data.map((values) =>
    Object.fromEntries(headers.map((header, index) => [header, values[index] ?? ""])),
  );
}

function importViolations(source, domainNames) {
  const violations = [];
  function visit(node) {
    if (ts.isImportDeclaration(node)) {
      const specifier = node.moduleSpecifier.text;
      if (/^@maataa\/(?:film|events|labs)(?:\/|$)/.test(specifier)) {
        violations.push(`imports domain package ${specifier}`);
      }
      const bindings = node.importClause?.namedBindings;
      if (bindings && ts.isNamedImports(bindings)) {
        for (const item of bindings.elements) {
          const importedName = item.propertyName?.text ?? item.name.text;
          if (domainNames.has(importedName))
            violations.push(`imports domain export ${importedName} from ${specifier}`);
        }
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
  return violations;
}

test("every export classification has an evidence reason and source", () => {
  const rows = parseCsv(fs.readFileSync(csvPath, "utf8"));
  assert.ok(rows.length >= 1400, "the complete public API export inventory is present");
  const categoriesByName = new Map();
  for (const row of rows) {
    assert.ok(row.reason.trim(), `${row.entry}:${row.name} has a classification reason`);
    assert.ok(row.source.trim(), `${row.entry}:${row.name} resolves to a source implementation`);
    const previous = categoriesByName.get(row.name);
    assert.ok(!previous || previous === row.category, `${row.name} has one category across public entries`);
    categoriesByName.set(row.name, row.category);
  }
});

test("core component implementations do not import domain packages or domain exports", () => {
  const rows = parseCsv(fs.readFileSync(csvPath, "utf8"));
  const domainNames = new Set(rows.filter((row) => row.category !== "core").map((row) => row.name));
  const coreSources = new Set(
    rows
      .filter((row) => row.category === "core")
      .flatMap((row) => row.source.split(" | "))
      .filter(
        (file) =>
          file &&
          file.startsWith("packages/") &&
          !file.endsWith("/index.ts") &&
          !/\.(?:stories|test)\.tsx?$/.test(file),
      ),
  );
  const errors = [];
  for (const file of coreSources) {
    if (!fs.existsSync(path.join(root, file))) continue;
    const source = ts.createSourceFile(
      file,
      fs.readFileSync(path.join(root, file), "utf8"),
      ts.ScriptTarget.Latest,
      true,
    );
    for (const violation of importViolations(source, domainNames)) errors.push(`${file}: ${violation}`);
  }
  assert.deepEqual(errors, [], errors.join("\n"));
});

test("Film and Labs depend on UI one-way and legacy TLPS packages alias Film", () => {
  const packageDirs = ["film", "labs"];
  const errors = [];
  for (const dir of packageDirs) {
    const manifest = JSON.parse(fs.readFileSync(path.join(root, "packages", dir, "package.json"), "utf8"));
    const domainDependencies = Object.keys(manifest.dependencies ?? {}).filter((name) =>
      name.startsWith("@maataa/"),
    );
    if (domainDependencies.join(",") !== "@maataa/ui")
      errors.push(`${manifest.name} dependencies must point only to @maataa/ui`);
    const sourceRoot = path.join(root, "packages", dir, "src");
    for (const file of fs.readdirSync(sourceRoot, { recursive: true, withFileTypes: true })) {
      if (!file.isFile() || !/\.(?:ts|tsx)$/.test(file.name) || /\.(?:stories|test)\.tsx?$/.test(file.name))
        continue;
      const fullPath = path.join(file.parentPath, file.name);
      const source = ts.createSourceFile(
        fullPath,
        fs.readFileSync(fullPath, "utf8"),
        ts.ScriptTarget.Latest,
        true,
      );
      function visit(node) {
        if (
          ts.isImportDeclaration(node) &&
          /^@maataa\/(?:film|labs|events)(?:\/|$)/.test(node.moduleSpecifier.text)
        ) {
          errors.push(`${manifest.name} imports a sibling domain package: ${node.moduleSpecifier.text}`);
        }
        ts.forEachChild(node, visit);
      }
      visit(source);
    }
  }
  const aliases = [
    "domain-primitives",
    "workflow-primitives",
    "evidence-primitives",
    "generative-primitives",
    "composites",
    "templates",
  ];
  const filmVersion = JSON.parse(fs.readFileSync(path.join(root, "packages/film/package.json"), "utf8")).version;
  for (const dir of aliases) {
    const manifest = JSON.parse(fs.readFileSync(path.join(root, "packages", dir, "package.json"), "utf8"));
    if (manifest.dependencies?.["@maataa/film"] !== filmVersion)
      errors.push(`${manifest.name} must alias @maataa/film ${filmVersion}`);
  }
  assert.deepEqual(errors, [], errors.join("\n"));
});
