import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFile } from "node:fs/promises";
import * as shell from "../dist/index.js";

const preferences = { mode: "rail", railCollapsed: false, helperOpen: false, pageIntrosEnabled: true };
const model = {
  areas: [
    {
      id: "film",
      label: "Film",
      groups: [{ id: "work", items: [{ id: "home", label: "Today", href: "/today", current: true }] }],
    },
  ],
};

test("public shell surface exports all required contracts and components", () => {
  for (const name of [
    "ShellProvider",
    "ShellFrame",
    "ShellTopBar",
    "ShellRail",
    "ShellTopStrip",
    "ShellPageBar",
    "ShellPageIntro",
    "ShellHelperPanel",
    "ShellBottomBar",
    "ShellCommandPalette",
    "ShellViewMenu",
    "ShellSkipLink",
    "useShell",
  ])
    assert.equal(typeof shell[name], "function", `${name} export`);
});

test("server preference selects the shell mode without inline styles or style tags", () => {
  const tree = React.createElement(
    shell.ShellProvider,
    { user: { id: "demo", name: "Asha" }, preferences: { ...preferences, mode: "top" } },
    React.createElement(
      shell.ShellFrame,
      { navModel: model, pageTitle: "Today" },
      React.createElement("article", { "data-testid": "work" }, "Sample work"),
    ),
  );
  const html = renderToStaticMarkup(tree);
  assert.match(html, /maataa-shell--top/);
  assert.equal((html.match(/<header\b/g) ?? []).length, 1);
  assert.equal((html.match(/<h1\b/g) ?? []).length, 1);
  assert.equal((html.match(/<main\b/g) ?? []).length, 1);
  assert.equal((html.match(/aria-label="Primary navigation"/g) ?? []).length, 1);
  assert.match(html, /aria-current="page"/);
  assert.equal((html.match(/aria-label="Helper panel"/g) ?? []).length, 1);
  assert.doesNotMatch(html, /\sstyle=/);
  assert.doesNotMatch(html, /<style\b/);
});

test("production top mode renders six grouped disclosure menus and named controls", () => {
  const groups = ["Plan", "Create", "Produce", "Post", "Release", "Business"].map((label) => ({
    id: label.toLowerCase(),
    label,
    items: [{ id: `${label}-overview`, label: `${label} overview`, href: `/${label.toLowerCase()}` }],
  }));
  const tree = React.createElement(
    shell.ShellProvider,
    { user: { id: "demo", name: "Asha" }, preferences: { ...preferences, mode: "top" } },
    React.createElement(
      shell.ShellFrame,
      {
        navModel: {
          areas: [{ id: "production", label: "Production", groups }],
          productionContext: { name: "Pilot production", role: "producer" },
        },
        pageTitle: "Schedule",
      },
      React.createElement("article", null, "Sample work"),
    ),
  );
  const html = renderToStaticMarkup(tree);
  assert.equal((html.match(/aria-controls="production-menu-/g) ?? []).length, 6);
  for (const label of ["Plan", "Create", "Produce", "Post", "Release", "Business"])
    assert.match(html, new RegExp(`${label} <span aria-hidden="true">▾</span>`));
  assert.match(html, /Pilot production/);
  assert.match(html, /producer/);
  assert.match(
    html,
    /aria-label="View"[^>]*aria-haspopup="menu"[^>]*>\s*<svg/,
    "the view menu is an icon button named View",
  );
  assert.match(html, /aria-label="Toggle helper panel"[\s\S]*?<svg/);
});

test("production strip never clips its open group menus", async () => {
  const { readFile } = await import("node:fs/promises");
  const css = await readFile(new URL("../src/styles.css", import.meta.url), "utf8");
  const strip = /\.maataa-shell__topstrip \{([^}]*)\}/.exec(css)?.[1] ?? "";
  assert.ok(strip, "the strip has a base rule");
  assert.doesNotMatch(
    strip,
    /(^|[;\s])overflow\s*:\s*(hidden|auto|scroll)/,
    "overflow on both axes clips the menu panel",
  );
  assert.doesNotMatch(strip, /overflow-y\s*:\s*(hidden|auto|scroll|clip)/);
  assert.match(css, /\.maataa-shell__production-menu-panel \{[^}]*position: absolute/);
});

test("mobile bottom navigation can shrink below its min-content width", async () => {
  const css = await readFile(new URL("../src/styles.css", import.meta.url), "utf8");
  const mobile = /@media \(max-width: 767px\) \{([\s\S]*?)\.maataa-shell__bottom \{([^}]*)\}/.exec(css)?.[2] ?? "";
  assert.match(mobile, /min-width:\s*0\s*;/);
  assert.match(mobile, /inline-size:\s*100dvw\s*;/);
  assert.match(mobile, /grid-template-columns:\s*repeat\(5,\s*minmax\(0,\s*1fr\)\)/);
});

test("shell link colour never outranks a product link-button class", async () => {
  const { readFile } = await import("node:fs/promises");
  const css = await readFile(new URL("../src/styles.css", import.meta.url), "utf8");
  assert.doesNotMatch(
    css,
    /(^|\n)\.maataa-shell a \{/,
    "a class-scoped link rule beats .button-like classes",
  );
  assert.match(css, /:where\(\.maataa-shell\) a \{\s*color: inherit;/);
});

test("shell can leave the main landmark to a page that already provides one", () => {
  const tree = React.createElement(
    shell.ShellProvider,
    { user: { id: "demo", name: "Asha" }, preferences },
    React.createElement(
      shell.ShellFrame,
      { navModel: model, pageTitle: "Today", mainLandmark: false },
      React.createElement("main", { "data-testid": "page-main" }, "Page content"),
    ),
  );
  const html = renderToStaticMarkup(tree);
  assert.match(html, /<div id="shell-main" class="maataa-shell__main"/);
  assert.equal((html.match(/<main\b/g) ?? []).length, 1);
});

test("ShellFrame follows helperOpen preference changes after mount", async () => {
  const source = await readFile(new URL("../src/index.tsx", import.meta.url), "utf8");
  assert.match(
    source,
    /useEffect\(\(\) => \{\s*setHelperOpen\(preferences\.helperOpen\);\s*\}, \[preferences\.helperOpen\]\)/,
  );
});

test("ShellProvider follows externally persisted preference changes", async () => {
  const source = await readFile(new URL("../src/index.tsx", import.meta.url), "utf8");
  assert.match(source, /useEffect\(\(\) => \{\s*setCurrent\(preferences\);\s*\}, \[preferences\]\)/);
});

test("translated labels replace shell text and translated areas still find the production groups", () => {
  const groups = ["Plan", "Create"].map((key) => ({
    id: key.toLowerCase(),
    key,
    label: key === "Plan" ? "योजना" : "रचना",
    items: [{ id: `${key}-overview`, label: `${key} overview`, href: `/${key.toLowerCase()}` }],
  }));
  const tree = React.createElement(
    shell.ShellProvider,
    {
      user: { id: "demo", name: "Asha" },
      preferences: { ...preferences, mode: "top" },
      labels: {
        skipToContent: "सामग्री पर जाएँ",
        primaryNavigation: "मुख्य नेविगेशन",
        view: "दृश्य",
        productionGroups: { Post: "पोस्ट" },
      },
    },
    React.createElement(
      shell.ShellFrame,
      {
        navModel: {
          areas: [{ id: "production", key: "Production", label: "प्रोडक्शन", groups }],
          productionContext: { name: "Pilot production", role: "producer" },
        },
        pageTitle: "Today",
      },
      "Work",
    ),
  );
  const html = renderToStaticMarkup(tree);
  assert.match(html, /सामग्री पर जाएँ/);
  assert.match(html, /aria-label="दृश्य"/);
  assert.match(html, />योजना </);
  assert.match(html, />पोस्ट </);
  assert.match(html, /aria-label="Helper panel"/, "labels left out stay English");
  assert.equal(typeof shell.useShellLabels, "function");
  assert.equal(shell.DEFAULT_SHELL_LABELS.signOut, "Sign out");
});

test("rail marks the current page and its area", async () => {
  const React = await import("react");
  const { renderToStaticMarkup } = await import("react-dom/server");
  const shell = await import("../dist/index.js");
  const tree = React.createElement(
    shell.ShellProvider,
    {
      user: { id: "demo", name: "Asha" },
      preferences: { mode: "rail", railCollapsed: false, helperOpen: false },
    },
    React.createElement(
      shell.ShellFrame,
      {
        navModel: {
          areas: [
            {
              id: "home",
              label: "Home",
              current: true,
              groups: [{ id: "g", items: [{ id: "d", label: "Dashboard", href: "/d" }] }],
            },
            {
              id: "work",
              label: "Work",
              groups: [{ id: "w", items: [{ id: "t", label: "Tasks", href: "/t", current: true }] }],
            },
            {
              id: "other",
              label: "Other",
              groups: [{ id: "o", items: [{ id: "x", label: "Elsewhere", href: "/x" }] }],
            },
          ],
        },
        pageTitle: "Tasks",
      },
      "Work",
    ),
  );
  const html = renderToStaticMarkup(tree);
  assert.match(html, /aria-label="Home" data-current="true"/, "an area can be marked current on its own");
  assert.match(html, /aria-label="Work" data-current="true"/, "an area holding the current item is current");
  assert.doesNotMatch(html, /aria-label="Other" data-current/);
  assert.match(html, /aria-label="Tasks" aria-current="page"/);
  const { readFile } = await import("node:fs/promises");
  const css = await readFile(new URL("../src/styles.css", import.meta.url), "utf8");
  assert.match(css, /\.maataa-shell__nav-link\[aria-current="page"\] \{/, "the current rail item is styled");
  const top = renderToStaticMarkup(
    React.cloneElement(tree, { preferences: { mode: "top", railCollapsed: false, helperOpen: false } }),
  );
  assert.match(
    top,
    /aria-current="true">Home</,
    "an area marked current on its own is not claimed as the page",
  );
  assert.match(top, /aria-current="page">Work</);
});
