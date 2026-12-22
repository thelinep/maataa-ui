import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../packages/maataa-ui/src");
const files = [];
function walk(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) walk(file);
    else if (/\.(?:ts|tsx)$/.test(entry.name) && !/\.(?:stories|test)\.tsx?$/.test(entry.name)) files.push(file);
  }
}
walk(root);

const stringPattern = /(["'`])[^"'`\n]*(?:TODO|FIXME)[^"'`\n]*\1/g;
const failures = [];
for (const file of files) {
  const source = fs.readFileSync(file, "utf8");
  for (const match of source.matchAll(stringPattern)) {
    failures.push(`${path.relative(root, file)}: shipped string contains ${match[0].match(/TODO|FIXME/)?.[0]}`);
  }
}

if (failures.length) {
  console.error(`Shipped UI placeholder text found:\n${failures.map((entry) => `- ${entry}`).join("\n")}`);
  process.exit(1);
}
console.log(`Shipped UI placeholder check passed (${files.length} source files).`);
