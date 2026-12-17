import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";
import { after, before, test } from "node:test";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { chromium } from "playwright";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const baseURL = "http://127.0.0.1:4218";
const require = createRequire(import.meta.url);
let server;
let browser;

before(async () => {
  server = spawn(
    "npm",
    [
      "run",
      "start",
      "--workspace=@maataa-app/shell-reference",
      "--",
      "--hostname",
      "127.0.0.1",
      "--port",
      "4218",
    ],
    { cwd: root, stdio: "ignore" },
  );
  let ready = false;
  for (let i = 0; i < 120; i += 1) {
    if (server.exitCode !== null) throw new Error(`shell reference server exited with ${server.exitCode}`);
    try {
      const response = await fetch(baseURL);
      if (response.ok) {
        ready = true;
        break;
      }
    } catch {}
    await delay(500);
  }
  assert.ok(ready, "Next.js reference app should become available on loopback");
  browser = await chromium.launch({ headless: true });
});
after(async () => {
  await browser?.close();
  if (server && server.exitCode === null) {
    server.kill("SIGTERM");
    await delay(1000);
    if (server.exitCode === null) server.kill("SIGKILL");
  }
});

const viewports = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "tablet", width: 900, height: 900 },
  { name: "mobile", width: 390, height: 844 },
];
const modes = ["rail", "top", "compact"];
const products = ["film", "events"];

for (const product of products)
  for (const mode of modes)
    for (const viewport of viewports) {
      test(`${product} / ${mode} / ${viewport.name} ${viewport.width}x${viewport.height}`, async () => {
        const page = await browser.newPage({ viewport: { width: viewport.width, height: viewport.height } });
        try {
          const response = await page.goto(`${baseURL}?layout=${mode}`, { waitUntil: "networkidle" });
          await page.getByLabel("Sample product").selectOption(product);
          await page.getByTestId("first-work").waitFor();
          const pageFacts = await page.evaluate(() => {
            const work = document.querySelector('[data-testid="first-work"]');
            const main = document.querySelector("main");
            const heading = document.querySelector(".maataa-shell__page-heading");
            const headingTitle = heading?.querySelector("h1");
            const actions = document.querySelector(".maataa-shell__page-actions");
            const pageBarSlot = document.querySelector(".maataa-shell__pagebar-slot");
            const pageBar =
              pageBarSlot?.querySelector(".maataa-shell__pagebar") ??
              document.querySelector(".maataa-shell__pagebar");
            const more = pageBar?.querySelector(".maataa-shell__overflow");
            const buttons = Array.from(actions?.querySelectorAll("button") ?? []).filter(
              (button) => getComputedStyle(button).display !== "none",
            );
            const topstrip = document.querySelector(".maataa-shell__topstrip");
            const topbar = document.querySelector(".maataa-shell__topbar");
            return {
              y: work?.getBoundingClientRect().top,
              mainWidth: main?.getBoundingClientRect().width,
              mainContentWidth: main
                ? main.clientWidth -
                  parseFloat(getComputedStyle(main).paddingLeft) -
                  parseFloat(getComputedStyle(main).paddingRight)
                : 0,
              h1Count: document.querySelectorAll("h1").length,
              pageTitle: headingTitle?.textContent?.trim() ?? "",
              pageTitleFits: (headingTitle?.scrollWidth ?? 0) <= (headingTitle?.clientWidth ?? 0) + 1,
              pageDescription: document.querySelector(".maataa-shell__page-description")?.textContent?.trim() ?? "",
              pageTitleTooltip: headingTitle?.getAttribute("title") ?? "",
              headerCount: document.querySelectorAll("header").length,
              mainCount: document.querySelectorAll("main").length,
              primaryNavCount: document.querySelectorAll('nav[aria-label="Primary navigation"]').length,
              productionNavCount: document.querySelectorAll('nav[aria-label="Production navigation"]').length,
              helperCount: document.querySelectorAll('aside[aria-label="Helper panel"]').length,
              actionsFit: (actions?.scrollWidth ?? 0) <= (actions?.clientWidth ?? 0),
              actionTextFits: buttons.every((button) => button.scrollWidth <= button.clientWidth + 1),
              visibleActionCount: buttons.length,
              noActionOverlap: buttons.every((button, index) =>
                buttons.slice(index + 1).every((other) => {
                  const a = button.getBoundingClientRect(),
                    b = other.getBoundingClientRect();
                  return a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top;
                }),
              ),
              stripHeight: topstrip?.getBoundingClientRect().height ?? 0,
              topbarHeight: topbar?.getBoundingClientRect().height ?? 0,
              documentWidth: document.documentElement.scrollWidth,
              viewportWidth: window.innerWidth,
              overflowOffenders: Array.from(document.querySelectorAll("body *"))
                .map((element) => ({
                  tag: element.tagName.toLowerCase(),
                  className: typeof element.className === "string" ? element.className : "",
                  left: Math.round(element.getBoundingClientRect().left),
                  right: Math.round(element.getBoundingClientRect().right),
                  scrollWidth: element.scrollWidth,
                  clientWidth: element.clientWidth,
                }))
                .filter((element) => element.right > window.innerWidth + 1 || element.left < -1)
                .slice(0, 8),
              pageBarInlineSize: pageBarSlot ? getComputedStyle(pageBarSlot).width : null,
              pageBarHeight: pageBar?.getBoundingClientRect().height ?? 0,
              pageBarQueryBranch:
                more && getComputedStyle(more).display !== "none" ? "collapsed-more" : "expanded-actions",
              inlineStyleTags: document.querySelectorAll("style:not([nonce])").length,
              inlineStyleAttrs: document.querySelectorAll(".maataa-shell [style]").length,
              csp: "",
              bottomVisible:
                getComputedStyle(document.querySelector(".maataa-shell__bottom")).display !== "none",
              mobileTargetsAtLeast44: Array.from(
                document.querySelectorAll(
                  ".maataa-shell__topbar button, .maataa-shell__topbar select, .maataa-shell__page-actions button, .maataa-shell__bottom a, .maataa-shell__mobile-toggle",
                ),
              )
                .filter((element) => element.getClientRects().length > 0)
                .every((element) => {
                  const rect = element.getBoundingClientRect();
                  return rect.width >= 44 && rect.height >= 44;
                }),
              productText: document.querySelector('[data-testid="first-work"]')?.textContent ?? "",
            };
          });
          assert.equal(pageFacts.h1Count, 1);
          assert.equal(pageFacts.headerCount, 1);
          assert.equal(pageFacts.mainCount, 1);
          assert.equal(mode === "top" ? pageFacts.productionNavCount : pageFacts.primaryNavCount, 1);
          assert.equal(pageFacts.helperCount, 1);
          assert.equal(pageFacts.topbarHeight, 48, "the top bar stays 48px in every layout and viewport");
          assert.ok(
            pageFacts.documentWidth <= pageFacts.viewportWidth + 1,
            `the shell does not overflow horizontally: ${JSON.stringify(pageFacts.overflowOffenders)}`,
          );
          assert.ok(pageFacts.actionsFit, "page action region fits without clipping");
          if (mode === "top") {
            const expectedContext = product === "film" ? "Film / The River Cut" : "Events / Lantern Sessions";
            assert.ok(pageFacts.pageDescription.includes(expectedContext), "page context remains available to screen readers");
            assert.ok(pageFacts.pageTitleTooltip.includes(expectedContext), "page context remains available in the title tooltip");
          }
          assert.ok(pageFacts.actionTextFits, "visible action labels are not clipped");
          const railWidth =
            viewport.width < 600
              ? 0
              : viewport.width < 1024
                ? mode === "top"
                  ? 0
                  : 64
                : mode === "rail"
                  ? 240
                  : mode === "compact"
                    ? 64
                    : 0;
          assert.ok(
            pageFacts.mainContentWidth >= viewport.width - railWidth - 48,
            `main content keeps the viewport width after the rail and page padding (content=${pageFacts.mainContentWidth}, viewport=${viewport.width}, rail=${railWidth})`,
          );
          assert.ok(pageFacts.noActionOverlap, "page actions do not overlap");
          pageFacts.csp = (await response?.headerValue("content-security-policy")) ?? "";
          assert.equal(pageFacts.inlineStyleTags, 0, "no inline style tags without a nonce");
          assert.equal(pageFacts.inlineStyleAttrs, 0, "no inline style attributes");
          assert.ok(
            !/style-src[^;]*unsafe-inline/i.test(pageFacts.csp),
            "CSP does not allow unsafe-inline styles",
          );
          assert.ok(
            !/script-src[^;]*unsafe-inline/i.test(pageFacts.csp),
            "CSP does not allow unsafe-inline scripts",
          );
          const nonce = pageFacts.csp.match(/script-src[^;]*'nonce-([^']+)'/)?.[1];
          const inlineScriptNonces = await page
            .locator("script:not([src])")
            .evaluateAll((scripts) => scripts.map((script) => script.nonce));
          assert.ok(
            nonce && inlineScriptNonces.every((scriptNonce) => scriptNonce === nonce),
            "inline framework scripts use the CSP nonce",
          );
          assert.ok(pageFacts.productText.toLowerCase().includes(product));
          if (viewport.name === "desktop")
            assert.ok(
              pageFacts.y <= (mode === "top" ? 136 : 92),
              `first work top ${pageFacts.y}px exceeds budget`,
            );
          if (mode === "top" && viewport.width >= 1024)
            assert.ok(pageFacts.stripHeight <= 44, "top strip stays a single 44px row");
          if (mode === "top" && viewport.width === 900)
            assert.equal(pageFacts.pageBarQueryBranch, "collapsed-more");
          if (viewport.name === "mobile") {
            assert.equal(pageFacts.bottomVisible, true);
            assert.equal(pageFacts.visibleActionCount, 1, "mobile keeps the primary page action only");
            if (product === "film") {
              assert.equal(pageFacts.pageTitle, "Schedule");
              assert.equal(pageFacts.pageTitleFits, true, "Schedule fits beside its status and page action");
            }
            assert.equal(
              pageFacts.mobileTargetsAtLeast44,
              true,
              "visible mobile controls meet the 44px touch target",
            );
          }
          if (viewport.name !== "mobile") assert.equal(pageFacts.bottomVisible, false);

          const axePath = require.resolve("axe-core");
          await page.addScriptTag({ path: axePath });
          const violations = await page.evaluate(
            async () =>
              (
                await window.axe.run(document, {
                  runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] },
                })
              ).violations,
          );
          assert.deepEqual(
            violations.map((item) => ({
              id: item.id,
              impact: item.impact,
              nodes: item.nodes.map((node) => ({
                target: node.target,
                html: node.html,
                summary: node.failureSummary,
              })),
            })),
            [],
          );
          console.log(
            `SHELL_METRIC ${JSON.stringify({ product, mode, viewport: viewport.name, width: viewport.width, firstContentY: Math.round(pageFacts.y), mainWidth: Math.round(pageFacts.mainWidth), pageBarInlineSize: pageFacts.pageBarInlineSize, pageBarHeight: pageFacts.pageBarHeight, pageBarQueryBranch: pageFacts.pageBarQueryBranch, cspNonceStyleTags: pageFacts.inlineStyleTags })}`,
          );
        } finally {
          await page.close();
        }
      });
    }

test("helper consumes 340px and keyboard menus return focus", async () => {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  try {
    await page.goto(baseURL, { waitUntil: "networkidle" });
    const before = await page.locator("main").evaluate((el) => el.getBoundingClientRect().width);
    await page.getByRole("button", { name: "Toggle helper panel" }).click();
    await page.waitForFunction(
      () => document.querySelector(".maataa-shell__helper")?.getBoundingClientRect().width >= 339,
    );
    const afterWidth = await page.locator("main").evaluate((el) => el.getBoundingClientRect().width);
    assert.equal(Math.round(before - afterWidth), 340);
    const view = page.getByRole("button", { name: "View" });
    await view.click();
    await page.keyboard.press("Escape");
    await assert.doesNotReject(() =>
      view.evaluate((el) => {
        if (document.activeElement !== el) throw new Error("focus did not return");
      }),
    );
    await page.getByRole("button", { name: "Toggle helper panel" }).click();
    await page.waitForFunction(
      () => document.querySelector(".maataa-shell__helper")?.getBoundingClientRect().width <= 1,
    );
    await page.setViewportSize({ width: 900, height: 900 });
    const tabletMain = await page.locator("main").evaluate((el) => el.getBoundingClientRect().width);
    await page.getByRole("button", { name: "Toggle helper panel" }).click();
    await page.waitForFunction(
      () => document.querySelector(".maataa-shell__helper")?.getBoundingClientRect().width >= 339,
    );
    assert.equal(
      await page.locator(".maataa-shell__helper").evaluate((el) => getComputedStyle(el).position),
      "fixed",
    );
    assert.equal(
      await page.locator("main").evaluate((el) => el.getBoundingClientRect().width),
      tabletMain,
      "tablet helper overlays without changing main width",
    );
    await page.setViewportSize({ width: 390, height: 844 });
    assert.equal(
      await page.locator(".maataa-shell__helper").evaluate((el) => getComputedStyle(el).position),
      "fixed",
    );
    const sheet = await page.locator(".maataa-shell__helper").boundingBox();
    const bottom = await page.getByRole("navigation", { name: "Mobile navigation" }).boundingBox();
    assert.ok(
      sheet && bottom && sheet.y + sheet.height <= bottom.y,
      "mobile helper sheet sits above the bottom navigation",
    );
  } finally {
    await page.close();
  }
});

test("command palette filters and activates the selected result with Enter", async () => {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  try {
    await page.goto(baseURL, { waitUntil: "networkidle" });
    await page.keyboard.press("Control+k");
    const palette = page.getByRole("dialog", { name: "Go to or do…" });
    const search = palette.getByRole("combobox", { name: "Search commands" });
    await search.fill("Screenplay");
    const option = palette.getByRole("option", { name: "Screenplay" });
    await assert.doesNotReject(() => option.waitFor({ state: "visible" }));
    await search.press("Enter");
    await page.waitForURL(/#script$/);
    assert.equal(new URL(page.url()).hash, "#script");
  } finally {
    await page.close();
  }
});
