import React from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, beforeEach } from "vitest";
import {
  createStyleFlusher,
  getRegisteredCss,
  hashString,
  resetStyleRegistryForTests,
  splitRules,
  styleClass,
  styleToDeclarations,
} from "./style-engine";
import { transformHostProps } from "./jsx-runtime";
import { EmptyState } from "./data/EmptyState";
import { DataTable } from "./data/DataTable";
import { FieldShell } from "./forms/FieldShell";

describe("style engine", () => {
  beforeEach(() => resetStyleRegistryForTests());

  it("serialises like React inline styles", () => {
    expect(
      styleToDeclarations({ marginTop: 4, opacity: 0.5, zIndex: 2, flex: 1, width: "50%" })
    ).toBe("margin-top:4px;opacity:0.5;z-index:2;flex:1;width:50%;");
    expect(
      styleToDeclarations({ WebkitLineClamp: 2, msTransform: "none", "--dx": 3 } as never)
    ).toBe("-webkit-line-clamp:2;-ms-transform:none;--dx:3;");
    expect(styleToDeclarations({ color: undefined, padding: 0, display: "" } as never)).toBe(
      "padding:0;"
    );
  });

  it("gives the same class for the same declarations", () => {
    const a = styleClass({ display: "flex", gap: 8 });
    const b = styleClass({ display: "flex", gap: 8 });
    expect(a).toBe(b);
    expect(a).toMatch(/^m-[0-9a-z]+$/);
    expect(styleClass({})).toBeUndefined();
    expect(hashString("x")).not.toBe(hashString("y"));
  });

  it("moves host style props into className and leaves components alone", () => {
    const out = transformHostProps("div", { className: "a", style: { color: "red" }, id: "x" })!;
    expect(out.style).toBeUndefined();
    expect(String(out.className)).toMatch(/^a m-/);
    const comp = () => null;
    const props = { style: { color: "red" } };
    expect(transformHostProps(comp, props)).toBe(props);
  });

  it("registers bare <style> tags and keeps nonced ones", () => {
    expect(
      transformHostProps("style", { children: "@keyframes k{from{opacity:0}to{opacity:1}}" })
    ).toBeNull();
    expect(getRegisteredCss()).toContain("@keyframes k");
    const nonced = { nonce: "abc", children: ".x{}" };
    expect(transformHostProps("style", nonced)).toBe(nonced);
  });

  it("splits nested rules", () => {
    expect(splitRules("@media (x){.a{b:c}} .d{e:f}")).toEqual(["@media (x){.a{b:c}}", ".d{e:f}"]);
  });
});

describe("server render under a strict CSP", () => {
  beforeEach(() => resetStyleRegistryForTests());

  it("renders TLPS's MAATAA components with no inline style attributes", () => {
    const html = renderToString(
      <div>
        <EmptyState title="No projects" description="Create one" />
        <FieldShell label="Name" htmlFor="n">
          <input id="n" />
        </FieldShell>
        <DataTable columns={[{ key: "a", header: "A" }] as never} data={[{ a: 1 }] as never} />
      </div>
    );
    expect(html).not.toMatch(/style="/);
    expect(html).not.toMatch(/<style(?![^>]*nonce)/);
    expect(html).toMatch(/class="[^"]*m-[0-9a-z]+/);
    const css = createStyleFlusher().flush();
    expect(css.length).toBeGreaterThan(0);
    for (const cls of html.match(/m-[0-9a-z]+/g) ?? []) expect(css).toContain(`.${cls}`);
  });

  it("flushes each entry once per request", () => {
    styleClass({ color: "blue" });
    const flusher = createStyleFlusher();
    expect(flusher.flush()).toContain("color:blue");
    expect(flusher.flush()).toBe("");
    styleClass({ color: "green" });
    expect(flusher.flush()).toContain("color:green");
  });
});
