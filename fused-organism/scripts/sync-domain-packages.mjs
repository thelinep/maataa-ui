import fs from "node:fs";
import path from "node:path";
const root = path.resolve(new URL("..", import.meta.url).pathname);
const api = JSON.parse(fs.readFileSync(path.join(root, "api/ui-public-api.json"), "utf8"));
const film =
  /CallSheet|Crew|ShotList|Vfx|Script|Rehearsal|Pitch|^Cast|Casting|Production|Screenplay|Storyboard|Cinematograph|Location(?:Scout|Manager|Release)|Wardrobe|SetDesign/i;
const events =
  /Event|Agenda|Venue|Ticket|Attendee|Booking|Conference|Calendar|Speaker|Session|Sponsor|Registration|RSVP|Festival|Exhibitor/i;
const selected = { film: new Map(), labs: new Map() };
for (const entry of api.entries)
  for (const item of entry.exports) {
    const category = film.test(item.name)
      ? "film"
      : events.test(item.name)
        ? "events"
        : item.stability === "experimental"
          ? "labs"
          : null;
    if (!category || category === "events") continue;
    const existing = selected[category].get(item.name);
    const preferred = entry.entry === "." ? "@maataa/ui" : `@maataa/ui/${entry.entry.slice(2)}`;
    if (!existing || (entry.entry === "." && existing.source !== "@maataa/ui"))
      selected[category].set(item.name, { source: preferred });
  }
for (const [name, exports] of Object.entries(selected)) {
  const grouped = new Map();
  for (const [symbol, { source }] of exports) grouped.set(source, [...(grouped.get(source) ?? []), symbol]);
  const statements = [...grouped].map(
    ([source, names]) =>
      `export {\n${names
        .sort()
        .map((symbol) => `  ${symbol},`)
        .join("\n")}\n} from ${JSON.stringify(source)};`,
  );
  const file = path.join(root, `packages/${name}/src/index.ts`);
  fs.writeFileSync(
    file,
    `/** @deprecated Compatibility facade: implementations currently remain in @maataa/ui; import from this domain package for new work. */\n${statements.join("\n\n")}\n`,
  );
  console.log(`${name}: ${exports.size} distinct runtime exports`);
}
