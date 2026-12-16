import fs from "node:fs";
import path from "node:path";
const root = path.resolve(new URL("..", import.meta.url).pathname);
const readJson = (p) => JSON.parse(fs.readFileSync(path.join(root, p), "utf8"));
const rootPkg = readJson("package.json");
const expected = rootPkg.version;
const errors = [];
const changesets = readJson(".changeset/config.json");
const fixedPackages = new Set((changesets.fixed ?? []).flat());
const lockstepPackages = [];
for (const parent of ["packages", "apps"]) {
  const dir = path.join(root, parent);
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name, "package.json");
    if (!fs.existsSync(p)) continue;
    const pkg = JSON.parse(fs.readFileSync(p, "utf8"));
    if (pkg.maataaPolicy?.versioning === "independent") continue;
    lockstepPackages.push(pkg.name);
    if (pkg.version !== expected) errors.push(`${pkg.name} version ${pkg.version} != root ${expected}`);
  }
}
for (const name of lockstepPackages)
  if (!fixedPackages.has(name)) errors.push(`${name} must be in a Changesets fixed group`);
for (const name of fixedPackages)
  if (!lockstepPackages.includes(name))
    errors.push(`${name} is fixed in Changesets but is not a lockstep workspace package`);
const lock = readJson("package-lock.json");
if (lock.version !== expected || lock.packages?.[""]?.version !== expected)
  errors.push("package-lock root version mismatch");
const api = readJson("api/public-api.json");
if (api.productVersion !== expected)
  errors.push(`api manifest productVersion ${api.productVersion} != ${expected}`);
const registry = readJson("registry/components.registry.json");
if (registry.version !== expected) errors.push(`registry version ${registry.version} != ${expected}`);
const architecture = readJson("architecture.json");
if (architecture.version !== expected)
  errors.push(`architecture version ${architecture.version} != ${expected}`);
const internalVersions = new Map();
for (const parent of ["packages", "apps"]) {
  const dir = path.join(root, parent);
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name, "package.json");
    if (!fs.existsSync(p)) continue;
    const pkg = JSON.parse(fs.readFileSync(p, "utf8"));
    internalVersions.set(pkg.name, pkg.version);
  }
}
for (const parent of ["packages", "apps"]) {
  const dir = path.join(root, parent);
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name, "package.json");
    if (!fs.existsSync(p)) continue;
    const pkg = JSON.parse(fs.readFileSync(p, "utf8"));
    for (const section of ["dependencies", "optionalDependencies", "peerDependencies"]) {
      for (const [dependency, range] of Object.entries(pkg[section] ?? {})) {
        const targetVersion = internalVersions.get(dependency);
        if (!targetVersion) continue;
        if (range === "*" || !range.includes(targetVersion))
          errors.push(
            `${pkg.name} ${section}.${dependency} must use a concrete range containing ${targetVersion} (found ${range})`,
          );
      }
    }
  }
}
if (errors.length) {
  console.error("version sync FAIL\n" + errors.join("\n"));
  process.exit(1);
}
console.log(
  `version sync PASS (${expected}; root/kernel workspaces/lock/API/registry/architecture; independent packages version separately)`,
);
