import React from "react";
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { DateField } from "./DateField";

describe("DateField", () => {
  it("connects a localized read-back to the native control", () => {
    render(
      <DateField
        type="date"
        label="Start date"
        name="startsOn"
        value="2026-12-16"
        onChange={() => {}}
        locale="en-IN"
        displayValue="16 December 2026"
        displayValueId="date-readback"
      />
    );
    const input = screen.getByLabelText("Start date");
    expect(input).toHaveAttribute("lang", "en-IN");
    expect(input.getAttribute("aria-describedby")).toContain("date-readback");
    expect(screen.getByText("16 December 2026")).toHaveAttribute("id", "date-readback");
  });

  it("keeps native form semantics and connects its label and error", () => {
    render(
      <DateField type="date" label="Start date" name="startsOn" required error="Choose a date" />
    );
    const input = screen.getByLabelText("Start date", { exact: false });
    expect(input).toHaveAttribute("type", "date");
    expect(input).toHaveAttribute("name", "startsOn");
    expect(input).toBeRequired();
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input.getAttribute("aria-describedby")).toContain("error");
    expect(screen.getByText("Choose a date")).toBeInTheDocument();
  });
});
