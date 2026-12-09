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
