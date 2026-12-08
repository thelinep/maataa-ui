import fs from "node:fs";
import path from "node:path";

const root = path.resolve(new URL("..", import.meta.url).pathname);
const docsRoot = path.resolve(root, "../docs/product");
const api = JSON.parse(fs.readFileSync(path.join(root, "api/ui-public-api.json"), "utf8"));
fs.mkdirSync(docsRoot, { recursive: true });
const filmPattern =
  /CallSheet|Crew|ShotList|Vfx|Script|Rehearsal|Pitch|^Cast|Casting|Production|Screenplay|Storyboard|Cinematograph|Location(?:Scout|Manager|Release)|Wardrobe|SetDesign/i;
const eventPattern =
  /Event|Agenda|Venue|Ticket|Attendee|Booking|Conference|Calendar|Speaker|Session|Sponsor|Registration|RSVP|Festival|Exhibitor/i;
const explicitRemove = new Set();
function category(name, stability) {
  if (explicitRemove.has(name)) return "remove";
  if (filmPattern.test(name)) return "film";
  if (eventPattern.test(name)) return "events";
  if (stability === "experimental") return "labs";
  return "core";
}
function q(value) {
  return `"${String(value).replaceAll('"', '""')}"`;
}
const rows = ["package,entry,name,stability,category"];
for (const entry of api.entries) {
  for (const item of entry.exports) {
    rows.push(
      ["@maataa/ui", entry.entry, item.name, item.stability, category(item.name, item.stability)]
        .map(q)
        .join(","),
    );
  }
}
fs.writeFileSync(path.join(docsRoot, "EXPORT_CLASSIFICATION.csv"), rows.join("\n") + "\n");
const counts = Object.fromEntries(
  ["core", "film", "events", "labs", "remove"].map((key) => [
    key,
    rows.slice(1).filter((line) => line.endsWith(`,\"${key}\"`)).length,
  ]),
);
console.log(
  JSON.stringify(
    {
      publicEntryExports: rows.length - 1,
      uniqueNamesAcrossEntries: new Set(
        api.entries.flatMap((entry) => entry.exports.map((item) => item.name)),
      ).size,
      counts,
    },
    null,
    2,
  ),
);
