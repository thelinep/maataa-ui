import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { Splitter } from "./Splitter";
import axe from "axe-core";
import { ThemeStyle } from "../themes/ThemeStyle";
import { darkTheme, highContrastTheme, paperTheme } from "../tokens";

describe("Splitter", () => {
  it("exposes an accessible separator and resizes with arrow, Shift, Home and End", () => {
    const onResize = vi.fn();
    render(<Splitter defaultSize="40%" minSize={20} maxSize={80} onResize={onResize}>
      <Splitter.Panel>List</Splitter.Panel><Splitter.Panel>Details</Splitter.Panel>
    </Splitter>);
    const handle = screen.getByRole("separator", { name: "Resize panels" });
    expect(handle).toHaveAttribute("aria-valuenow", "40");
    expect(handle).toHaveAttribute("aria-valuemin", "20");
    expect(handle).toHaveAttribute("aria-valuemax", "80");
    fireEvent.keyDown(handle, { key: "ArrowRight" });
    expect(handle).toHaveAttribute("aria-valuenow", "45");
    fireEvent.keyDown(handle, { key: "ArrowRight", shiftKey: true });
    expect(handle).toHaveAttribute("aria-valuenow", "55");
    fireEvent.keyDown(handle, { key: "Home" });
    expect(handle).toHaveAttribute("aria-valuenow", "20");
    fireEvent.keyDown(handle, { key: "End" });
    expect(handle).toHaveAttribute("aria-valuenow", "80");
    expect(onResize).toHaveBeenCalledWith([80, 20]);
  });

  it("stacks panels and hides the resize handle below 640px", async () => {
    const originalWidth = window.innerWidth;
    Object.defineProperty(window, "innerWidth", { configurable: true, value: 390 });
    try {
      const { container } = render(<Splitter><Splitter.Panel>List</Splitter.Panel><Splitter.Panel>Details</Splitter.Panel></Splitter>);
      await new Promise((resolve) => setTimeout(resolve, 0));
      expect(container.firstElementChild).toHaveStyle({ flexDirection: "column" });
      expect(screen.queryByRole("separator")).not.toBeInTheDocument();
    } finally {
      Object.defineProperty(window, "innerWidth", { configurable: true, value: originalWidth });
    }
  });

  it("honors panel pixel defaults against the rendered split width", () => {
    const rect = vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({
      x: 0, y: 0, left: 0, top: 0, right: 1000, bottom: 400, width: 1000, height: 400,
      toJSON: () => ({}),
    } as DOMRect);
    try {
      render(<Splitter><Splitter.Panel defaultSize="320px">List</Splitter.Panel><Splitter.Panel>Details</Splitter.Panel></Splitter>);
      expect(screen.getByRole("separator", { name: "Resize panels" })).toHaveAttribute("aria-valuenow", "32");
    } finally { rect.mockRestore(); }
  });

  it("restores a persisted split size and keeps panel sizing props off the DOM", () => {
    window.localStorage.setItem("maataa-splitter:people", "42");
    const { container } = render(<Splitter persistId="people"><Splitter.Panel defaultSize="30%" minSize={20}>List</Splitter.Panel><Splitter.Panel minSize={25}>Details</Splitter.Panel></Splitter>);
    expect(screen.getByRole("separator", { name: "Resize panels" })).toHaveAttribute("aria-valuenow", "42");
    expect(container.querySelector("[defaultsize]")).toBeNull();
    window.localStorage.removeItem("maataa-splitter:people");
  });
  it.each([paperTheme, darkTheme, highContrastTheme])("has no axe violations in %s theme", async (theme) => {
    const { container, unmount } = render(<><ThemeStyle theme={theme} /><Splitter><Splitter.Panel>People</Splitter.Panel><Splitter.Panel>Details</Splitter.Panel></Splitter></>);
    const result = await axe.run(container);
    expect(result.violations.map(({ id }) => id)).toEqual([]);
    unmount();
  });
});
