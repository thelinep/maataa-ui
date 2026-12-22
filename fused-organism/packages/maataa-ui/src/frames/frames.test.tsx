import React from "react";
import { readFileSync } from "node:fs";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  FactList,
  FilterSelect,
  FrameFooter,
  FrameHeader,
  FrameTable,
  FrameTabs,
  FrameToolbar,
  Inspector,
  SearchField,
  Stepper,
} from "./frames";

describe("shared frame stylesheet", () => {
  it("styles every reusable frame component without an application stylesheet", () => {
    const packageCss = readFileSync("src/frames/frames.css", "utf8");
    const styleSheet = document.createElement("style");
    styleSheet.textContent = packageCss;
    document.head.append(styleSheet);
    render(
      <>
        <FrameHeader title="Projects" />
        <FrameTabs
          tabs={[{ id: "all", label: "All" }]}
          active="all"
          onChange={() => {}}
          label="Views"
        />
        <FrameToolbar>
          <SearchField label="Search" value="" onChange={() => {}} />
        </FrameToolbar>
        <FilterSelect
          label="Status"
          value="all"
          options={[{ value: "all", label: "All" }]}
          onChange={() => {}}
        />
        <FrameTable
          caption="Projects"
          rows={[{ id: "1" }]}
          rowKey={(row) => row.id}
          columns={[{ key: "id", header: "ID", render: (row) => row.id }]}
        />
        <FrameFooter>1 project</FrameFooter>
        <Inspector label="Project details">
          <p>Selected project</p>
        </Inspector>
        <FactList className="frame-facts" items={[{ label: "Status", value: "Active" }]} />
        <Stepper
          label="Project setup"
          steps={[{ id: "start", label: "Start", state: "current" }]}
        />
      </>
    );

    const classNode = (className: string) => document.querySelector<HTMLElement>(`.${className}`);
    for (const [className, property, expected] of [
      ["frame-header", "display", "flex"],
      ["frame-tabs", "display", "flex"],
      ["frame-toolbar", "display", "flex"],
      ["frame-search", "display", "flex"],
      ["frame-filter", "display", "inline-flex"],
      ["frame-table", "width", "100%"],
      ["frame-footer", "display", "flex"],
      ["frame-inspector", "display", "flex"],
      ["frame-facts", "display", "grid"],
      ["frame-stepper", "display", "grid"],
    ] as const) {
      const element = classNode(className);
      expect(element, `${className} should be rendered`).not.toBeNull();
      expect(getComputedStyle(element as HTMLElement)[property], className).toBe(expected);
    }
    expect(packageCss).toMatch(/\.frame-search input\s*\{[^}]*border:/s);
    expect(packageCss).toMatch(/\.frame-filter\s*\{[^}]*border:/s);
    expect(packageCss).toMatch(/\.frame-table-wrap\s*\{[^}]*border:/s);
    expect(packageCss).toMatch(/\.frame-inspector\s*\{[^}]*border:/s);
    expect(screen.getAllByText("Projects")).toHaveLength(2);
  });
});
