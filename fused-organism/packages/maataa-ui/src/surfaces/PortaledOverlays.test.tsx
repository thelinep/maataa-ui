import React from "react";
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { FAB } from "../actions/FAB";
import { ToastContainer } from "./Toast";
import { UndoSnackbar } from "./UndoSnackbar";
import { BottomNav } from "../navigation/PageNavigation";

describe("fixed overlays escape transformed ancestors", () => {
  it.each([
    ["FAB", <FAB icon="+" aria-label="Create" />],
    ["ToastContainer", <ToastContainer toasts={[{ id: "toast", message: "Saved", duration: 0, onClose: () => {} }]} onClose={() => {}} />],
    ["UndoSnackbar", <UndoSnackbar message="Removed" onUndo={() => {}} onDismiss={() => {}} />],
    ["BottomNav", <BottomNav links={[{ href: "/today", label: "Today" }]} currentHref="/today" />],
  ] as const)("portals %s to document.body", async (_name, overlay) => {
    const { container } = render(<div style={{ transform: "translateZ(0)" }}>{overlay}</div>);
    const element = _name === "FAB"
      ? screen.getByRole("button", { name: "Create" })
      : screen.getByText(_name === "ToastContainer" ? "Saved" : _name === "BottomNav" ? "Today" : "Removed");
    expect(container).not.toContainElement(element);
    const portalRoot = Array.from(document.body.children).find((child) => child.contains(element));
    expect(portalRoot).toBeDefined();
    expect(portalRoot).not.toBe(container);
    expect(portalRoot?.parentElement).toBe(document.body);
  });
});
