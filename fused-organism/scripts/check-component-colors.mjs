import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../packages/maataa-ui");
const sourceRoot = path.join(packageRoot, "src");
const baselinePath = path.join(packageRoot, "component-color-baseline.json");
const colorPattern = /#[0-9a-fA-F]{3,8}\b|\brgba?\s*\(/g;
const files = [];
function walk(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) walk(file);
    else if (/\.(?:ts|tsx)$/.test(entry.name) && !/\.(?:stories|test)\.tsx?$/.test(entry.name)) files.push(file);
  }
}
walk(sourceRoot);

const baseline = JSON.parse(fs.readFileSync(baselinePath, "utf8"));
const failures = [];
for (const file of files) {
  const relative = path.relative(sourceRoot, file).split(path.sep).join("/");
  if (relative.includes("tokens") || relative.startsWith("themes/ThemeStyle")) continue;
  const count = [...fs.readFileSync(file, "utf8").matchAll(colorPattern)].length;
  const allowed = baseline[relative] ?? 0;
  if (count > allowed) failures.push(`${relative}: ${count} hard-coded color literals; baseline allows ${allowed}`);
}

if (failures.length) {
  console.error(`New hard-coded component colors found:\n${failures.map((entry) => `- ${entry}`).join("\n")}`);
  process.exit(1);
}
console.log(`Component color guard passed (${files.length} source files checked against the approved baseline).`);
