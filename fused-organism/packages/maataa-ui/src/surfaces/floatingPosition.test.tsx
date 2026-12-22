import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Dropdown } from "./Dropdown";
import { Popover } from "./Popover";
import { Tooltip } from "./Tooltip";
import { DatePicker } from "../forms/DatePicker";
import { DateRangePicker } from "../forms/DateRangePicker";
import { Select } from "../forms/Select";
import { ChartTooltip } from "../data/ChartTooltip";
import { OnboardingTour } from "./OnboardingTour";
import { calculateFloatingPosition } from "./floatingPosition";

const rect = (x: number, y: number, width: number, height: number) =>
  ({
    x,
    y,
    width,
    height,
    top: y,
    left: x,
    right: x + width,
    bottom: y + height,
    toJSON: () => ({}),
  }) as DOMRect;

function assertInsideViewport(element: HTMLElement) {
  const left = Number.parseFloat(element.style.left);
  const top = Number.parseFloat(element.style.top);
  const width = Number.parseFloat(element.style.width) || 180;
  const height = Number.parseFloat(element.style.height) || 100;
  expect(left).toBeGreaterThanOrEqual(16);
  expect(top).toBeGreaterThanOrEqual(16);
  expect(left + width).toBeLessThanOrEqual(window.innerWidth - 16);
  expect(top + height).toBeLessThanOrEqual(window.innerHeight - 16);
}

describe("floating component positioning", () => {
  beforeEach(() => {
    Object.defineProperty(window, "innerWidth", { configurable: true, value: 1024 });
    Object.defineProperty(window, "innerHeight", { configurable: true, value: 768 });
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function () {
      if (
        this.matches(
          '[role="menu"], [role="dialog"], [role="tooltip"], [role="listbox"], [data-floating-popup]'
        )
      )
        return rect(16, 16, 180, 100);
      return rect(308, 208, 40, 32);
    });
  });
  afterEach(() => vi.restoreAllMocks());

  it("clamps placement inside the viewport and keeps it adjacent to the anchor", () => {
    const placed = calculateFloatingPosition(
      rect(308, 208, 40, 32),
      rect(0, 0, 180, 100),
      "bottom"
    );
    expect(placed).toEqual({ x: 308, y: 248 });
    const edge = calculateFloatingPosition(
      rect(990, 730, 40, 32),
      rect(0, 0, 180, 100),
      "bottom",
      "start",
      { width: 1024, height: 768 }
    );
    expect(edge.x).toBe(828);
    expect(edge.y).toBe(622);
  });

  it("opens Dropdown at its trigger and clamps it inside the viewport", async () => {
    render(<Dropdown trigger={<button>Actions</button>} items={[{ id: "edit", label: "Edit" }]} />);
    fireEvent.click(screen.getByRole("button", { name: "Actions" }));
    const menu = screen.getByRole("menu");
    await waitFor(() => expect(menu.style.left).not.toBe(""));
    assertInsideViewport(menu);
    expect(Number.parseFloat(menu.style.left)).toBe(308);
    expect(Number.parseFloat(menu.style.top)).toBe(248);
  });

  it("opens Popover and Tooltip adjacent to a non-origin trigger", async () => {
    const popover = render(
      <Popover content="Popover body">
        <button>Open details</button>
      </Popover>
    );
    fireEvent.click(screen.getByRole("button", { name: "Open details" }));
    const dialog = screen.getByRole("dialog");
    await waitFor(() => expect(dialog.style.left).not.toBe(""));
    assertInsideViewport(dialog);
    expect(Number.parseFloat(dialog.style.top)).toBe(248);
    popover.unmount();

    render(
      <Tooltip content="Helpful text" delay={0}>
        <button>Help</button>
      </Tooltip>
    );
    fireEvent.mouseEnter(screen.getByRole("button", { name: "Help" }));
    const tooltip = await screen.findByRole("tooltip");
    await waitFor(() => expect(tooltip.style.left).not.toBe(""));
    assertInsideViewport(tooltip);
    expect(Number.parseFloat(tooltip.style.top)).toBe(100);
  });

  it("places Select and both date pickers from their triggers", async () => {
    const selectView = render(
      <Select label="Fruit" options={[{ value: "pear", label: "Pear" }]} />
    );
    fireEvent.click(screen.getByRole("combobox", { name: "Fruit" }));
    const listbox = screen.getByRole("listbox", { name: "Fruit" });
    await waitFor(() => expect(listbox.style.left).not.toBe(""));
    assertInsideViewport(listbox);
    expect(Number.parseFloat(listbox.style.left)).toBe(308);
    selectView.unmount();

    const dateView = render(<DatePicker label="Date" value={null} onChange={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: /Date/ }));
    const datePopup = screen.getByLabelText("Choose Date").closest("[data-floating-popup]");
    expect(datePopup).not.toBeNull();
    await waitFor(() => expect((datePopup as HTMLElement).style.left).not.toBe(""));
    assertInsideViewport(datePopup as HTMLElement);
    dateView.unmount();

    render(
      <DateRangePicker
        label="Booking dates"
        value={{ start: null, end: null }}
        onChange={() => {}}
      />
    );
    fireEvent.click(screen.getByRole("button", { name: "Select a date range" }));
    const calendar = screen
      .getByRole("dialog", { name: "Choose Booking dates" })
      .closest("[data-floating-popup]");
    expect(calendar).not.toBeNull();
    await waitFor(() => expect((calendar as HTMLElement).style.left).not.toBe(""));
    assertInsideViewport(calendar as HTMLElement);
  });

  it("positions ChartTooltip and OnboardingTour from their anchor point", async () => {
    const tooltipView = render(
      <ChartTooltip state={{ x: 308, y: 208, title: "Revenue", rows: [] }} />
    );
    const chartTip = screen.getByRole("tooltip");
    await waitFor(() => expect(chartTip.style.left).not.toBe(""));
    assertInsideViewport(chartTip);
    expect(Number.parseFloat(chartTip.style.top)).toBe(100);
    tooltipView.unmount();

    render(
      <>
        <button data-testid="tour-target">Tour target</button>
        <OnboardingTour
          open
          steps={[{ target: "[data-testid=tour-target]", title: "Welcome", body: "Tour text" }]}
          onClose={() => {}}
        />
      </>
    );
    const tour = screen.getByRole("dialog", { name: "Welcome" });
    await waitFor(() => expect(Number.parseFloat(tour.style.left)).toBe(308));
    assertInsideViewport(tour);
    expect(Number.parseFloat(tour.style.left)).toBe(308);
  });
});
