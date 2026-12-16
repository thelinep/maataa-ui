import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const root = path.resolve(new URL("..", import.meta.url).pathname);
const output = path.join(root, "release", "phase0-1");
// Ship the UI/film packages plus their private runtime dependency closure so
// file-based consumers never fall back to an unavailable private registry.
const packageNames = new Set([
  "@maataa/tokens",
  "@maataa/primitives",
  "@maataa/ui",
  "@maataa/shell",
  "@maataa/film",
  "@maataa/labs",
  "@maataa/adapter-sdk",
  "@maataa/ai",
  "@maataa/contracts",
  "@maataa/control",
  "@maataa/core",
  "@maataa/governance",
  "@maataa/react",
  "@maataa/registry",
  "@maataa/renderer",
]);

if (fs.existsSync(output) && fs.readdirSync(output).length) {
  throw new Error(`PACK_OUTPUT_NOT_EMPTY: ${output}`);
}
fs.mkdirSync(output, { recursive: true });
const status = spawnSync("git", ["status", "--porcelain", "--untracked-files=all"], {
  cwd: root,
  encoding: "utf8",
});
const head = spawnSync("git", ["rev-parse", "HEAD"], { cwd: root, encoding: "utf8" });
if (status.status !== 0 || head.status !== 0) throw new Error("SOURCE_IDENTITY_UNAVAILABLE");

const packages = [];
for (const directory of fs.readdirSync(path.join(root, "packages")).sort()) {
  const packageRoot = path.join(root, "packages", directory);
  const manifestPath = path.join(packageRoot, "package.json");
  if (!fs.existsSync(manifestPath)) continue;
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  if (!packageNames.has(manifest.name)) continue;
  const result = spawnSync("npm", ["pack", "--json", "--ignore-scripts", "--pack-destination", output], {
    cwd: packageRoot,
    encoding: "utf8",
    env: { ...process.env, npm_config_ignore_scripts: "true" },
  });
  if (result.status !== 0)
    throw new Error(`NPM_PACK_FAILED ${manifest.name}: ${result.stderr || result.stdout}`);
  const packed = JSON.parse(result.stdout);
  const metadata = Array.isArray(packed)
    ? packed[0]
    : packed.filename
      ? packed
      : Object.values(packed)[0];
  const bytes = fs.readFileSync(path.join(output, metadata.filename));
  packages.push({
    name: manifest.name,
    version: manifest.version,
    private: manifest.private === true,
    tarball: metadata.filename,
    size: bytes.length,
    sha256: crypto.createHash("sha256").update(bytes).digest("hex"),
    integrity: metadata.integrity ?? null,
    sourceCommit: head.stdout.trim(),
    sourceTree: status.stdout.trim() ? "dirty" : "clean",
  });
}
if (packages.length !== packageNames.size)
  throw new Error(`EXPECTED_${packageNames.size}_PACKAGES_GOT_${packages.length}`);

const bundle = {
  schemaVersion: 1,
  channel: "internal-vendored-tarballs",
  sourceCommit: head.stdout.trim(),
  workingTree: status.stdout.trim() ? "dirty" : "clean",
  createdAt: new Date().toISOString(),
  packageCount: packages.length,
  packages,
};
fs.writeFileSync(path.join(output, "release-manifest.json"), `${JSON.stringify(bundle, null, 2)}\n`);
console.log(`Packed ${packages.length} MAATAA packages into ${output}`);
for (const pkg of packages) console.log(`${pkg.name}@${pkg.version} ${pkg.sha256} ${pkg.size} bytes`);
