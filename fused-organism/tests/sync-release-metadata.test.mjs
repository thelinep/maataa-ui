import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import assert from "node:assert/strict";
import { syncReleaseMetadata } from "../scripts/sync-release-metadata.mjs";

function writeJson(root, relative, value) {
  const filename = path.join(root, relative);
  fs.mkdirSync(path.dirname(filename), { recursive: true });
  fs.writeFileSync(filename, `${JSON.stringify(value, null, 2)}\n`);
}

test("release metadata sync aligns root and internal dependency ranges", (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "maataa-release-sync-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));

  writeJson(root, "package.json", { name: "maataa-ui-v3", version: "0.4.2-alpha.4" });
  writeJson(root, "packages/tokens/package.json", {
    name: "@maataa/tokens",
    version: "0.4.2-alpha.5",
  });
  writeJson(root, "packages/ui/package.json", {
    name: "@maataa/ui",
    version: "1.0.0-alpha.12",
    maataaPolicy: { versioning: "independent" },
  });
  writeJson(root, "apps/tlps/package.json", {
    name: "@maataa-app/tlps",
    version: "0.4.2-alpha.5",
    dependencies: { "@maataa/ui": "^1.0.0-alpha.11", "@maataa/tokens": "~0.4.2-alpha.4" },
  });
  writeJson(root, "api/public-api.json", { productVersion: "0.4.2-alpha.4" });
  writeJson(root, "registry/components.registry.json", { version: "0.4.2-alpha.4" });
  writeJson(root, "architecture.json", { version: "0.4.2-alpha.4" });

  const result = syncReleaseMetadata(root);

  assert.equal(result.version, "0.4.2-alpha.5");
  assert.equal(JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8")).version, result.version);
  assert.deepEqual(
    JSON.parse(fs.readFileSync(path.join(root, "apps/tlps/package.json"), "utf8")).dependencies,
    {
      "@maataa/ui": "^1.0.0-alpha.12",
      "@maataa/tokens": "~0.4.2-alpha.5",
    },
  );
  assert.equal(
    JSON.parse(fs.readFileSync(path.join(root, "api/public-api.json"), "utf8")).productVersion,
    result.version,
  );
  assert.equal(
    JSON.parse(fs.readFileSync(path.join(root, "registry/components.registry.json"), "utf8")).version,
    result.version,
  );
  assert.equal(
    JSON.parse(fs.readFileSync(path.join(root, "architecture.json"), "utf8")).version,
    result.version,
  );
});

test("release metadata sync refuses a divergent lockstep group", (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "maataa-release-mismatch-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  writeJson(root, "package.json", { name: "maataa-ui-v3", version: "0.4.2-alpha.4" });
  writeJson(root, "packages/a/package.json", { name: "@maataa/a", version: "0.4.2-alpha.4" });
  writeJson(root, "packages/b/package.json", { name: "@maataa/b", version: "0.4.2-alpha.5" });
  writeJson(root, "api/public-api.json", { productVersion: "0.4.2-alpha.4" });
  writeJson(root, "registry/components.registry.json", { version: "0.4.2-alpha.4" });
  writeJson(root, "architecture.json", { version: "0.4.2-alpha.4" });

  assert.throws(() => syncReleaseMetadata(root), /Lockstep workspace packages must share one version/);
});
