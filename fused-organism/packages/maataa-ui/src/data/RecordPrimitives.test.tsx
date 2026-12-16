import React from "react";
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { FactList, Pill } from "./RecordPrimitives";

describe("record primitives", () => {
  it("renders a toned pill as visible text", () => {
    render(<Pill tone="success">Approved</Pill>);
    expect(screen.getByText("Approved")).toHaveAttribute("data-maataa-pill", "success");
  });

  it("renders facts with semantic definition-list labels and values", () => {
    render(<FactList items={[{ id: "scene", label: "Scene", value: "12" }]} />);
    expect(screen.getByText("Scene").tagName).toBe("DT");
    expect(screen.getByText("12").tagName).toBe("DD");
  });
});
