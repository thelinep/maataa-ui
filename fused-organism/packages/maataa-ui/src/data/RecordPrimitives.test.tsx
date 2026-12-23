import React from "react";
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { FactList, Pill } from "./RecordPrimitives";

describe("record primitives", () => {
  it("renders a toned pill as visible text", () => {
    render(<Pill tone="success">Approved</Pill>);
    expect(screen.getByText("Approved")).toHaveAttribute("class", "frame-pill frame-pill-success");
    expect(screen.getByText("Approved")).toHaveAttribute("data-maataa-pill", "success");
  });

  it.each(["neutral", "info", "success", "warning", "danger", "accent"] as const)(
    "applies the package frame class for the %s tone and preserves caller classes",
    (tone) => {
      render(<Pill tone={tone} className="caller-class">Label</Pill>);
      expect(screen.getByText("Label")).toHaveClass("frame-pill", `frame-pill-${tone}`, "caller-class");
    }
  );

  it.each(["error", "alert"] as const)("maps deprecated %s pill tone to danger", (tone) => {
    render(<Pill tone={tone}>Legacy</Pill>);
    expect(screen.getByText("Legacy")).toHaveClass("frame-pill-danger");
    expect(screen.getByText("Legacy")).toHaveAttribute("data-maataa-pill", "danger");
  });

  it("renders facts with semantic definition-list labels and values", () => {
    render(<FactList items={[{ id: "scene", label: "Scene", value: "12" }]} />);
    expect(screen.getByText("Scene").tagName).toBe("DT");
    expect(screen.getByText("12").tagName).toBe("DD");
  });
});
