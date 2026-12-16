import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PACKAGE_SECTIONS = ["dependencies", "devDependencies", "optionalDependencies", "peerDependencies"];

function readJson(filename) {
  return JSON.parse(fs.readFileSync(filename, "utf8"));
}

function writeJson(filename, value) {
  fs.writeFileSync(filename, `${JSON.stringify(value, null, 2)}\n`);
}

function workspacePackages(root) {
  return ["packages", "apps"].flatMap((parent) => {
    const directory = path.join(root, parent);
    if (!fs.existsSync(directory)) return [];
    return fs.readdirSync(directory).flatMap((name) => {
      const filename = path.join(directory, name, "package.json");
      return fs.existsSync(filename) ? [{ filename, manifest: readJson(filename) }] : [];
    });
  });
}

function rangeForVersion(currentRange, version) {
  const workspacePrefix = currentRange.startsWith("workspace:") ? "workspace:" : "";
  const range = workspacePrefix ? currentRange.slice(workspacePrefix.length) : currentRange;
  const semverPrefix = range.startsWith("^") || range.startsWith("~") ? range[0] : "";
  return `${workspacePrefix}${semverPrefix}${version}`;
}

export function syncReleaseMetadata(root = ROOT) {
  const rootManifestPath = path.join(root, "package.json");
  const rootManifest = readJson(rootManifestPath);
  const packages = workspacePackages(root);
  const lockstep = packages.filter(({ manifest }) => manifest.maataaPolicy?.versioning !== "independent");
  const versions = [...new Set(lockstep.map(({ manifest }) => manifest.version))];
  if (versions.length !== 1) {
    throw new Error(
      `Lockstep workspace packages must share one version before syncing root metadata (found ${versions.join(", ")}).`,
    );
  }

  const version = versions[0];
  const internalVersions = new Map(packages.map(({ manifest }) => [manifest.name, manifest.version]));
  let manifestsChanged = 0;
  if (rootManifest.version !== version) {
    rootManifest.version = version;
    writeJson(rootManifestPath, rootManifest);
    manifestsChanged += 1;
  }

  for (const { filename, manifest } of packages) {
    let changed = false;
    for (const section of PACKAGE_SECTIONS) {
      for (const [dependency, currentRange] of Object.entries(manifest[section] ?? {})) {
        const dependencyVersion = internalVersions.get(dependency);
        if (!dependencyVersion || typeof currentRange !== "string") continue;
        const nextRange = rangeForVersion(currentRange, dependencyVersion);
        if (nextRange !== currentRange) {
          manifest[section][dependency] = nextRange;
          changed = true;
        }
      }
    }
    if (changed) {
      writeJson(filename, manifest);
      manifestsChanged += 1;
    }
  }

  for (const [relative, key] of [
    ["api/public-api.json", "productVersion"],
    ["registry/components.registry.json", "version"],
    ["architecture.json", "version"],
  ]) {
    const filename = path.join(root, relative);
    const metadata = readJson(filename);
    if (metadata[key] !== version) {
      metadata[key] = version;
      writeJson(filename, metadata);
    }
  }
  return { version, manifestsChanged };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const result = syncReleaseMetadata();
  console.log(
    `Synchronized root and internal package ranges to ${result.version} (${result.manifestsChanged} manifests).`,
  );
}
