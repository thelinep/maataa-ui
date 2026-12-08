import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const ts = require("typescript");
const root = path.resolve(new URL("..", import.meta.url).pathname);
const docsRoot = path.resolve(root, "../docs/product");
const uiRoot = path.join(root, "packages/maataa-ui");
const api = JSON.parse(fs.readFileSync(path.join(root, "api/ui-public-api.json"), "utf8"));
const configPath = path.join(uiRoot, "tsconfig.json");
const config = ts.readConfigFile(configPath, ts.sys.readFile);
if (config.error) throw new Error(ts.flattenDiagnosticMessageText(config.error.messageText, "\n"));
const parsed = ts.parseJsonConfigFileContent(config.config, ts.sys, uiRoot);
const program = ts.createProgram(parsed.fileNames, parsed.options);
const checker = program.getTypeChecker();

function exportedSourceMap() {
  const result = new Map();
  const declarationsByName = new Map();
  for (const packageName of fs.readdirSync(path.join(root, "packages"))) {
    const sourceRoot = path.join(root, "packages", packageName, "src");
    if (!fs.existsSync(sourceRoot)) continue;
    for (const file of walk(sourceRoot)) {
      if (!/\.tsx?$/.test(file)) continue;
      const source = ts.createSourceFile(file, fs.readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true);
      for (const statement of source.statements) {
        const exported = statement.modifiers?.some(
          (modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword,
        );
        if (!exported) continue;
        const names = statement.name
          ? [statement.name.text]
          : (statement.declarationList?.declarations?.map((decl) => decl.name?.text) ?? []);
        for (const name of names) {
          if (!name) continue;
          if (!declarationsByName.has(name)) declarationsByName.set(name, []);
          declarationsByName.get(name).push(path.relative(root, file).split(path.sep).join("/"));
        }
      }
    }
  }
  for (const entry of api.entries) {
    const sourcePath = path.join(
      uiRoot,
      entry.entry === "." ? "src/index.ts" : `src/${entry.entry.slice(2)}/index.ts`,
    );
    const source = program.getSourceFile(sourcePath);
    if (!source) continue;
    const moduleSymbol = checker.getSymbolAtLocation(source);
    if (!moduleSymbol) continue;
    for (const symbol of checker.getExportsOfModule(moduleSymbol)) {
      const actual = symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
      const files = [
        ...new Set(
          (actual.getDeclarations() ?? []).map((declaration) =>
            path.relative(root, declaration.getSourceFile().fileName).split(path.sep).join("/"),
          ),
        ),
      ];
      if (!files.length) files.push(...(declarationsByName.get(symbol.getName()) ?? []));
      if (files.length) result.set(`${entry.entry}\0${symbol.getName()}`, [...new Set(files)]);
    }
  }
  for (const entry of api.entries) {
    for (const item of entry.exports) {
      const key = `${entry.entry}\0${item.name}`;
      if (!result.has(key)) result.set(key, declarationsByName.get(item.name) ?? []);
    }
  }
  return result;
}

function walk(dir) {
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap((item) => (item.isDirectory() ? walk(path.join(dir, item.name)) : [path.join(dir, item.name)]));
}

const sourceMap = exportedSourceMap();
const symbolDecisions = new Map([
  ["SceneProgressTracker", ["film", "Tracks scenes and pages shot in a film production."]],
  ["TrackedScene", ["film", "The public data contract models a film scene and shoot state."]],
  ["SceneNavigator", ["film", "Navigates screenplay scene headings in the script editor."]],
  ["scenesOf", ["film", "Extracts scene headings from a screenplay document model."]],
  ["TimesheetEntryForm", ["film", "Edits production call, wrap, break and overtime records."]],
  [
    "TimesheetEntryFormProps",
    ["film", "The contract edits production call, wrap, break and overtime records."],
  ],
  ["TimesheetDay", ["film", "The record models one production workday from call through wrap."]],
  ["OvertimeIndicator", ["film", "Displays overtime against a production shift duration."]],
  ["OvertimeIndicatorProps", ["film", "The contract compares production hours with a shift duration."]],
  ["TimesheetList", ["film", "Displays submitted crew timesheets and their approval status."]],
  ["TimesheetListProps", ["film", "The contract contains crew timesheets and approval callbacks."]],
  ["TimesheetSummary", ["film", "The record models a person's production timesheet and approval state."]],
  ["TimesheetWeekSummary", ["film", "Summarizes crew production hours and overtime by week."]],
  [
    "TimesheetWeekSummaryProps",
    ["film", "The contract summarizes crew production hours and overtime by week."],
  ],
  ["pagesFromEighths", ["film", "Converts screenplay page eighths into production script page notation."]],
  ["SceneStat", ["film", "The record models screenplay scenes and page eighths for script analysis."]],
  [
    "BeingAvatar",
    [
      "labs",
      "Experimental avatar combines human, animal and fictional-being species plus restricted health/vitality.",
    ],
  ],
  ["BeingAvatarProps", ["labs", "Props expose the experimental species and vitality model."]],
  ["Species", ["labs", "The type describes human, animal and fictional-being species for BeingAvatar."]],
  ["SpeciesKind", ["labs", "The type describes the experimental BeingAvatar species taxonomy."]],
  ["SPECIES", ["labs", "Experimental species catalogue consumed by BeingAvatar."]],
  ["HealthMark", ["labs", "Experimental health-note contract consumed by BeingAvatar."]],
  ["HealthState", ["labs", "Experimental health state consumed by BeingAvatar."]],
  ["BeingAvatarVariant", ["labs", "The type describes character/game vitality variants."]],
  ["Slate", ["film", "A clapper slate is a film-production control, not a generic playback control."]],
  [
    "LiveTranscript",
    ["core", "Generic live media transcription; no film-specific scene or script contract."],
  ],
  ["themeInitScript", ["core", "Generic theme initialization code; the word script describes JavaScript."]],
  ["SessionExpiredScreen", ["core", "Generic authentication/session-expiry state, not an event session."]],
  ["SessionExpiryWarning", ["core", "Generic authentication/session-expiry state, not an event session."]],
  ["SessionManager", ["core", "Generic account-session management, not an event session."]],
  [
    "WorkstationOutputs",
    ["film", "Imports and renders film call sheets, shot lists and Nova production outputs."],
  ],
  ["DroneFlightLog", ["film", "Tracks drone flights and aviation clearances for film production."]],
  ["DroneFlightLogProps", ["film", "The contract records production drone flights and clearances."]],
  ["DroneFlight", ["film", "The contract records production drone flights and clearances."]],
  ["AltitudeDisplay", ["film", "Displays a production-drone flight measurement."]],
  ["AltitudeDisplayProps", ["film", "The contract describes a production-drone flight measurement."]],
  ["OperatorSelector", ["film", "Selects a crew operator for production drone equipment."]],
  ["OperatorSelectorProps", ["film", "The contract describes a production drone operator selection."]],
  ["RehearsalSceneList", ["film", "Shows scenes and cast in a film rehearsal running order."]],
  ["RehearsalScene", ["film", "The contract describes a film rehearsal scene."]],
  ["AttendanceGrid", ["film", "Records cast/crew attendance across rehearsal sessions."]],
  ["AttendanceGridProps", ["film", "The contract records cast/crew rehearsal attendance."]],
  ["Attendance", ["film", "The value models cast/crew rehearsal attendance."]],
  ["DirectorNotesPanel", ["film", "Collects director notes against a film rehearsal."]],
  ["DirectorNotesPanelProps", ["film", "The contract describes director notes for film rehearsal."]],
  ["RescheduleRequest", ["film", "Requests rescheduling of a film rehearsal."]],
  ["RescheduleRequestProps", ["film", "The contract requests rescheduling of a film rehearsal."]],
  ["ShotTypeSelector", ["film", "Selects film shot types and camera framing."]],
  ["CameraAnglePicker", ["film", "Selects a camera angle for film coverage."]],
  ["shotTypes", ["film", "Film shot-type option catalogue."]],
  ["cameraAngles", ["film", "Film camera-angle option catalogue."]],
  ["productionRoleOptions", ["film", "Options are film-production crew roles."]],
  ["productionRoleOptionsProps", ["film", "Options are film-production crew roles."]],
  ["repairShotList", ["film", "Repairs a film shot-list domain object."]],
  ["PitchSlideThumbnail", ["film", "Displays a film-pitch slide preview."]],
  ["CrewProfile", ["film", "Displays a crew member production profile and production-specific records."]],
  ["CastingProfileCard", ["film", "Displays a cast/casting profile for a production."]],
  ["CrewPositionRow", ["film", "Displays a crew position within a production department."]],
  ["CallTimeBadge", ["film", "Displays a crew member's production call time."]],
  ["SidesViewer", ["film", "Displays screenplay sides prepared for a production."]],
  ["PerDiemTable", ["film", "Displays production crew per-diem records."]],
  ["WaiverSignatureBlock", ["film", "Collects a production participation waiver signature."]],
  ["DeliverySpecCard", ["film", "Displays a film delivery specification."]],
  ["ApprovalFrameMarker", ["film", "Marks a frame for production approval."]],
  ["LocationSite", ["film", "The rendered map surface organizes production location information."]],
  ["departmentColor", ["film", "Maps film crew departments to production colors."]],
  ["CrewPerson", ["film", "The public contract describes a film production crew member."]],
  ["CrewIdCard", ["film", "Displays a film production crew identity card."]],
  ["CrewIdCardProps", ["film", "The contract describes a film production crew identity card."]],
  ["CrewDocument", ["film", "The contract describes a crew member production document."]],
  ["CrewCallSheet", ["film", "The contract describes crew call-sheet assignments."]],
  ["CrewCredit", ["film", "The contract describes film production credits for a crew member."]],
  ["CrewRate", ["film", "The contract describes production crew rates."]],
  ["CrewTool", ["film", "The contract describes equipment used by production crew."]],
  ["CrewUtil", ["film", "The contract describes production crew qualifications and utilities."]],
  ["CrewReview", ["film", "The contract describes reviews for a production crew member."]],
  ["EmergencyContact", ["film", "The contract is part of a crew member production profile."]],
  [
    "LiveTranscriptProps",
    ["core", "Generic live media transcription props; no film-specific scene or script contract."],
  ],
]);

const filmPattern =
  /CallSheet|Crew|ShotList|Vfx|Script|Rehearsal|Pitch|^Cast|Casting|Production|Screenplay|Storyboard|Cinematograph|Location(?:Scout|Manager|Release)|Wardrobe|SetDesign/i;
const eventPattern =
  /Event|Agenda|Venue|Ticket|Attendee|Booking|Conference|Calendar|Speaker|Sponsor|Registration|RSVP|Festival|Exhibitor/i;
const eventSourcePattern = /\/events?(\/|\.)|Event[A-Z]/i;
const labSourcePattern = /\/(?:Finance|Culture|Web3|BeingAvatar|Ancestral|Chakra)[^/]*\.(?:tsx?|jsx?)$/i;

function sourceFiles(entry, item) {
  return sourceMap.get(`${entry}\0${item.name}`) ?? [];
}

function classification(item, files) {
  if (symbolDecisions.has(item.name)) {
    const [category, reason] = symbolDecisions.get(item.name);
    return { category, reason };
  }
  const source = files.join(" ");
  if (/\/ai\/ChatBlocks\./i.test(source)) {
    return {
      category: "film",
      reason:
        "The integrated rich-block renderer imports and renders film call-sheet, shot-list and crew domain objects.",
    };
  }
  if (
    /\/data\/(?:DroneViews|RehearsalViews|ShotPickers|WorkstationOutputs|SceneProgressTracker|nova)\./i.test(
      source,
    )
  ) {
    return {
      category: "film",
      reason: "The source implementation models a film production workflow or film-specific record.",
    };
  }
  if (/\/forms\/ScriptEditor\./i.test(source)) {
    return {
      category: "film",
      reason: "The source implementation edits screenplay elements and navigates script scenes.",
    };
  }
  if (/\/(?:forms\/TimesheetEntryForm|data\/TimesheetViews)\./i.test(source)) {
    return {
      category: "film",
      reason:
        "The source implementation records production call, wrap, break, overtime or crew timesheet data.",
    };
  }
  if (/\/data\/LogisticsComposites\./i.test(source)) {
    return {
      category: "film",
      reason:
        "The source implementation organizes film crew, transport, permits, locations or set logistics.",
    };
  }
  if (/\/ai\/(?:ChatBlocks|LocalChat)\./i.test(source)) {
    return {
      category: "film",
      reason:
        "The integrated rich-block renderer imports and renders film call-sheet, shot-list and crew domain objects.",
    };
  }
  if (
    /\/maps\/(?:MapCanvas|MapControls|SkyWidgets|GeoMap|CadPlanViewer|dxf|georeference|skyMath)\./i.test(
      source,
    )
  ) {
    return {
      category: "core",
      reason:
        "The source implementation is reusable mapping, geometry, CAD or sky-position UI without a production-specific data contract.",
    };
  }
  if (/\/data\/CrewIdCard\./i.test(source)) {
    return {
      category: "film",
      reason: "The source implementation models film crew identities, departments or production records.",
    };
  }
  if (/\/data\/(?:DroneViews|RehearsalViews|ShotPickers)\./i.test(source)) {
    return {
      category: "film",
      reason:
        "The source implementation models film production scenes, rehearsals, shots or camera coverage.",
    };
  }
  if (labSourcePattern.test(source)) {
    return {
      category: "labs",
      reason: "The source implementation belongs to experimental finance, culture, Web3 or being research.",
    };
  }
  if (eventSourcePattern.test(source) || eventPattern.test(item.name)) {
    return {
      category: "events",
      reason: "The rendered control or contract is specific to event planning or attendance.",
    };
  }
  if (filmPattern.test(item.name)) {
    return {
      category: "film",
      reason: "The exported name identifies a film production workflow or production-specific record.",
    };
  }
  return {
    category: "core",
    reason:
      "The implementation is a reusable interface primitive without a film, event or experimental-domain contract.",
  };
}

function quote(value) {
  return `"${String(value).replaceAll('"', '""')}"`;
}

const rows = ["package,entry,name,stability,category,reason,source"];
const missingSources = [];
for (const entry of api.entries) {
  for (const item of entry.exports) {
    const files = sourceFiles(entry.entry, item);
    if (!files.length) missingSources.push(`${entry.entry}:${item.name}`);
    const { category, reason } = classification(item, files);
    rows.push(
      ["@maataa/ui", entry.entry, item.name, item.stability, category, reason, files.join(" | ")]
        .map(quote)
        .join(","),
    );
  }
}
if (missingSources.length)
  throw new Error(
    `Could not resolve ${missingSources.length} public exports to source declarations: ${missingSources.slice(0, 12).join(", ")}`,
  );

fs.mkdirSync(docsRoot, { recursive: true });
fs.writeFileSync(path.join(docsRoot, "EXPORT_CLASSIFICATION.csv"), rows.join("\n") + "\n");
const counts = Object.fromEntries(
  ["core", "film", "events", "labs", "remove"].map((key) => [
    key,
    rows.slice(1).filter((line) => line.includes(`,"${key}",`)).length,
  ]),
);
console.log(
  JSON.stringify(
    {
      publicEntryExports: rows.length - 1,
      uniqueNamesAcrossEntries: new Set(
        api.entries.flatMap((entry) => entry.exports.map((item) => item.name)),
      ).size,
      mappedToSource: rows.length - 1,
      counts,
    },
    null,
    2,
  ),
);
