import React from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { BoardTimelineTemplate, DocumentTemplate, ListInspectorTemplate } from "./index";

function setViewport(narrow: boolean) {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: narrow && query.includes("max-width"),
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }));
}

describe("MAATAA work-surface templates", () => {
  it("keeps list first and provides a mobile detail/back path", () => {
    setViewport(true);
    render(
      <ListInspectorTemplate
        list={<p>Scene rows</p>}
        inspector={<p>Scene facts</p>}
        listTitle="Scenes"
        inspectorTitle="Scene 12"
        listLabel="Scene list"
        inspectorLabel="Selected scene"
        openInspectorLabel="Open selected scene"
        backLabel="Back to scenes"
      />
    );

    expect(screen.getByRole("region", { name: "Scene list" })).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "Selected scene" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Open selected scene" }));
    expect(screen.getByRole("region", { name: "Selected scene" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Back to scenes" }));
    expect(screen.getByRole("region", { name: "Scene list" })).toBeInTheDocument();
  });

  it("keeps document content primary and exposes its context on narrow screens", () => {
    setViewport(true);
    render(
      <DocumentTemplate
        document={<p>Screenplay pages</p>}
        inspector={<p>Scene notes</p>}
        title="Screenplay"
        inspectorTitle="Scene notes"
        documentLabel="Screenplay document"
        inspectorLabel="Screenplay context"
        inspectorToggleLabel="Show scene notes"
        closeInspectorLabel="Hide scene notes"
      />
    );
    expect(screen.getByRole("region", { name: "Screenplay document" })).toBeInTheDocument();
    expect(
      screen.queryByRole("complementary", { name: "Screenplay context" })
    ).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Show scene notes" }));
    expect(screen.getByRole("complementary", { name: "Screenplay context" })).toBeInTheDocument();
  });

  it("keeps the board primary and allows its inspector to open on narrow screens", () => {
    setViewport(true);
    render(
      <BoardTimelineTemplate
        board={<p>Storyboard frames</p>}
        inspector={<p>Shot details</p>}
        title="Boards"
        inspectorTitle="Shot 4"
        boardLabel="Storyboard board"
        inspectorLabel="Shot inspector"
        inspectorToggleLabel="Show shot details"
        closeInspectorLabel="Hide shot details"
      />
    );
    expect(screen.getByRole("region", { name: "Storyboard board" })).toBeInTheDocument();
    expect(screen.queryByRole("complementary", { name: "Shot inspector" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Show shot details" }));
    expect(screen.getByRole("complementary", { name: "Shot inspector" })).toBeInTheDocument();
  });

  it("keeps both list and context visible at the desktop breakpoint", () => {
    setViewport(false);
    render(
      <ListInspectorTemplate
        list={<p>People rows</p>}
        inspector={<p>Member facts</p>}
        listTitle="People"
        inspectorTitle="Crew member"
        listLabel="People list"
        inspectorLabel="Member context"
        openInspectorLabel="Open member"
        backLabel="Back to people"
      />
    );
    expect(screen.getByRole("region", { name: "People list" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Member context" })).toBeInTheDocument();
  });
});
