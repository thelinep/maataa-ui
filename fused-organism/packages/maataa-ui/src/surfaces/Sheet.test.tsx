import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Sheet } from "./Sheet";
import { declaredStyle } from "../test-utils/declaredStyle";

describe("Sheet", () => {
  it("renders nothing when isOpen is false", () => {
    render(
      <Sheet isOpen={false} onClose={() => {}}>
        Content
      </Sheet>
    );
    expect(screen.queryByText("Content")).not.toBeInTheDocument();
  });

  it("renders its children when isOpen is true", () => {
    render(
      <Sheet isOpen onClose={() => {}}>
        Content
      </Sheet>
    );
    expect(screen.getByText("Content")).toBeInTheDocument();
  });

  it("renders a title", () => {
    render(
      <Sheet isOpen onClose={() => {}} title="Share">
        Content
      </Sheet>
    );
    expect(screen.getByText("Share")).toBeInTheDocument();
  });

  it("renders as an accessible dialog", () => {
    render(
      <Sheet isOpen onClose={() => {}} title="Share">
        Content
      </Sheet>
    );
    expect(screen.getByRole("dialog", { name: "Share" })).toBeInTheDocument();
  });

  it("uses a fixed bottom sheet above mobile navigation without injecting a runtime stylesheet", () => {
    render(
      <Sheet isOpen onClose={() => {}} title="Share">
        Content
      </Sheet>
    );
    const dialog = screen.getByRole("dialog");
    const backdrop = dialog.parentElement as HTMLDivElement;
    const backdropStyle = declaredStyle(backdrop);
    const dialogStyle = declaredStyle(dialog);
    expect(dialog).toHaveAttribute("data-maataa-sheet");
    expect(backdropStyle.position).toBe("fixed");
    expect(backdropStyle.zIndex).toBe("1300");
    expect(backdropStyle.alignItems).toBe("flex-end");
    expect(dialogStyle.width).toBe("100%");
    expect(document.querySelector("style[data-maataa-sheet-styles]")).toBeNull();
  });

  it("uses a right-side 480px panel at desktop widths", () => {
    const originalMatchMedia = window.matchMedia;
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      value: vi.fn(() => ({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() })),
    });
    try {
      render(
        <Sheet isOpen onClose={() => {}} title="Share">
          Content
        </Sheet>
      );
      const dialog = screen.getByRole("dialog");
      const backdrop = dialog.parentElement as HTMLDivElement;
      const backdropStyle = declaredStyle(backdrop);
      const dialogStyle = declaredStyle(dialog);
      expect(backdropStyle.alignItems).toBe("stretch");
      expect(backdropStyle.justifyContent).toBe("flex-end");
      expect(dialogStyle.width).toBe("480px");
      expect(dialogStyle.height).toBe("100dvh");
    } finally {
      Object.defineProperty(window, "matchMedia", { configurable: true, value: originalMatchMedia });
    }
  });

  it("calls onClose when the backdrop is clicked", async () => {
    const onClose = vi.fn();
    const user = userEvent.setup();
    render(
      <Sheet isOpen onClose={onClose}>
        Content
      </Sheet>
    );
    const dialog = screen.getByRole("dialog");
    const backdrop = dialog.parentElement!;
    await user.click(backdrop);
    expect(onClose).toHaveBeenCalled();
  });

  it("does not call onClose when clicking inside the sheet", async () => {
    const onClose = vi.fn();
    const user = userEvent.setup();
    render(
      <Sheet isOpen onClose={onClose}>
        <p>Content</p>
      </Sheet>
    );
    await user.click(screen.getByText("Content"));
    expect(onClose).not.toHaveBeenCalled();
  });

  it("calls onClose when Escape is pressed", async () => {
    const onClose = vi.fn();
    const user = userEvent.setup();
    render(
      <Sheet isOpen onClose={onClose}>
        Content
      </Sheet>
    );
    await user.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("focuses inside, traps repeated Tab presses, and restores focus after Escape", async () => {
    const user = userEvent.setup();
    function Harness() {
      const [open, setOpen] = React.useState(false);
      return <><button onClick={() => setOpen(true)}>Open details</button>{open &&
        <Sheet isOpen onClose={() => setOpen(false)} title="Details"><button>Save</button><button>Cancel</button></Sheet>}
      </>;
    }
    render(<Harness />);
    const trigger = screen.getByRole("button", { name: "Open details" });
    await user.click(trigger);
    const dialog = screen.getByRole("dialog", { name: "Details" });
    await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true));
    for (let index = 0; index < 12; index += 1) {
      await user.tab();
      expect(dialog.contains(document.activeElement)).toBe(true);
    }
    await user.keyboard("{Escape}");
    await waitFor(() => expect(trigger).toHaveFocus());
  });

  it.each(["sm", "md", "lg", "full"] as const)(
    "renders the %s height without throwing",
    (height) => {
      render(
        <Sheet isOpen onClose={() => {}} height={height}>
          Content
        </Sheet>
      );
      expect(screen.getByText("Content")).toBeInTheDocument();
    }
  );

  it("defaults to the md height", () => {
    render(
      <Sheet isOpen onClose={() => {}}>
        Content
      </Sheet>
    );
    expect(declaredStyle(screen.getByRole("dialog")).maxHeight).toBe("50vh");
  });

  it("does not render a title block when no title is given", () => {
    render(
      <Sheet isOpen onClose={() => {}}>
        Content
      </Sheet>
    );
    expect(screen.queryByRole("heading")).not.toBeInTheDocument();
  });
});
