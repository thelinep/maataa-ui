import React from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { LineChart } from "./LineChart";
import { BarChart } from "./BarChart";
import { AreaChart } from "./AreaChart";

describe("responsive charts", () => {
  it.each([
    ["line", LineChart],
    ["bar", BarChart],
    ["area", AreaChart],
  ] as const)("uses its containing width for an omitted %s width", async (_name, Chart) => {
    const originalObserver = globalThis.ResizeObserver;
    const observer = vi.fn(function (this: ResizeObserver, callback: ResizeObserverCallback) {
      queueMicrotask(() => callback([], this));
    });
    class TestResizeObserver {
      callback: ResizeObserverCallback;
      constructor(callback: ResizeObserverCallback) { this.callback = callback; observer.call(this, callback); }
      observe(target: Element) {
        vi.spyOn(target, "getBoundingClientRect").mockReturnValue({
          width: 320, height: 240, top: 0, right: 320, bottom: 240, left: 0, x: 0, y: 0, toJSON: () => ({}),
        });
        this.callback([{ target, contentRect: { width: 320 } } as ResizeObserverEntry], this as unknown as ResizeObserver);
      }
      unobserve() {}
      disconnect() {}
    }
    vi.stubGlobal("ResizeObserver", TestResizeObserver);
    try {
      const { container } = render(<Chart categories={["A", "B"]} series={[{ label: "Series", data: [1, 2] }]} />);
      await waitFor(() => expect(container.querySelector("svg")).toHaveAttribute("width", "320"));
      expect(screen.getByRole("img")).toBeInTheDocument();
    } finally {
      if (originalObserver) vi.stubGlobal("ResizeObserver", originalObserver);
      else vi.unstubAllGlobals();
    }
  });

  it("preserves an explicit chart width", () => {
    const { container } = render(<LineChart width={600} categories={["A"]} series={[{ label: "Series", data: [1] }]} />);
    expect(container.querySelector("svg")).toHaveAttribute("width", "600");
  });
});
