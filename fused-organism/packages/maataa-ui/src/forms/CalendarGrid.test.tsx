import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { CalendarGrid } from "./CalendarGrid";

describe("CalendarGrid", () => {
  it("places grid cells inside explicit week rows", () => {
    render(<CalendarGrid month={new Date(2026, 11, 1)} selected={null} onSelectDay={() => undefined} onMonthChange={() => undefined} />);
    const grid = screen.getByRole("grid");
    expect(grid.querySelectorAll('[role="row"]')).toHaveLength(6);
    expect(grid.querySelector('[role="gridcell"]')?.closest('[role="row"]')).not.toBeNull();
  });
});
