import { describe, it, expect, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { IconButton } from "./IconButton";
import { colorTokens, radiusTokens } from "../tokens";

describe("IconButton", () => {
  it("renders the icon", () => {
    render(<IconButton icon="✕" aria-label="Close" />);
    expect(screen.getByRole("button", { name: "Close" })).toHaveTextContent("✕");
  });

  it("requires an aria-label for accessibility", () => {
    render(<IconButton icon="✕" aria-label="Close" />);
    expect(screen.getByLabelText("Close")).toBeInTheDocument();
  });

  it("calls onClick when clicked", async () => {
    const onClick = vi.fn();
    const user = userEvent.setup();
    render(<IconButton icon="✕" aria-label="Close" onClick={onClick} />);
    await user.click(screen.getByRole("button"));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("is disabled when disabled is true", () => {
    render(<IconButton icon="✕" aria-label="Close" disabled />);
    expect(screen.getByRole("button")).toBeDisabled();
  });

  it("renders a 36px rounded-square visual inside a 44px target by default", () => {
    render(<IconButton icon="✕" aria-label="Close" />);
    const button = screen.getByRole("button", { name: "Close" });
    expect(button).toHaveStyle({
      width: "44px",
      minWidth: "44px",
      height: "44px",
      minHeight: "44px",
    });
    expect(button.firstElementChild).toHaveStyle({
      width: "36px",
      height: "36px",
      borderRadius: radiusTokens.md,
    });
  });

  it("renders as rounded-square when rounded is false", () => {
    render(<IconButton icon="✕" aria-label="Close" rounded={false} />);
    expect(screen.getByRole("button").firstElementChild).toHaveStyle({
      borderRadius: radiusTokens.md,
    });
  });

  it("applies size dimensions", () => {
    render(<IconButton icon="✕" aria-label="Close" size="lg" />);
    expect(screen.getByRole("button")).toHaveStyle({ width: "44px", height: "44px" });
  });

  it("defaults to the secondary variant", () => {
    render(<IconButton icon="✕" aria-label="Close" />);
    expect(screen.getByRole("button").firstElementChild).toHaveStyle({
      backgroundColor: colorTokens.interactive.secondary,
    });
  });

  it("shows the active tint when focused", () => {
    render(<IconButton icon="✕" aria-label="Close" />);
    const button = screen.getByRole("button", { name: "Close" });
    fireEvent.focus(button);
    expect(button.firstElementChild).toHaveStyle({ backgroundColor: "#EAF0FD" });
  });

  it("has type=button so it never submits a form by default", () => {
    render(<IconButton icon="✕" aria-label="Close" />);
    expect(screen.getByRole("button")).toHaveAttribute("type", "button");
  });

  it("forwards ref to the underlying button", () => {
    const ref = createRef<HTMLButtonElement>();
    render(<IconButton icon="✕" aria-label="Close" ref={ref} />);
    expect(ref.current).toBeInstanceOf(HTMLButtonElement);
  });

  it("sets displayName", () => {
    expect(IconButton.displayName).toBe("IconButton");
  });
});
