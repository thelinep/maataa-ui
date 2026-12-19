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
    expect(
      screen.queryByRole("region", { name: "Selected scene Scene 12" })
    ).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Open selected scene" }));
    expect(screen.getByRole("region", { name: "Selected scene Scene 12" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Scene 12", level: 2 })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Back to scenes" }));
    expect(screen.getByRole("region", { name: "Scene list" })).toBeInTheDocument();
  });

  it("can omit the mobile open-inspector button when list rows open details", () => {
    setViewport(true);
    render(
      <ListInspectorTemplate
        list={<p>Task rows open the selected details.</p>}
        inspector={<p>Task facts</p>}
        listTitle="Tasks"
        inspectorTitle="Selected task"
        listLabel="Task list"
        inspectorLabel="Task details"
        openInspectorLabel="Open task details"
        backLabel="Back to tasks"
        showOpenInspectorButton={false}
      />
    );

    expect(screen.getByRole("region", { name: "Task list" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Open task details" })).not.toBeInTheDocument();
  });

  it("keeps document content primary and exposes its context on narrow screens", () => {
    setViewport(true);
    function ControlledDocument() {
      const [open, setOpen] = React.useState(false);
      return (
        <DocumentTemplate
          document={<p>Screenplay pages</p>}
          inspector={<p>Scene notes</p>}
          title="Screenplay"
          inspectorTitle="Scene notes"
          documentLabel="Screenplay document"
          inspectorLabel="Screenplay context"
          inspectorToggleLabel="Show scene notes"
          closeInspectorLabel="Hide scene notes"
          mobileInspectorOpen={open}
          onMobileInspectorOpenChange={setOpen}
        />
      );
    }
    render(
      <main>
        <h1>Production script</h1>
        <ControlledDocument />
      </main>
    );
    expect(screen.getByRole("region", { name: "Screenplay document" })).toBeInTheDocument();
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { name: "Screenplay", level: 2 })).toBeInTheDocument();
    expect(
      screen.queryByRole("complementary", { name: "Screenplay context Scene notes" })
    ).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Show scene notes" }));
    expect(
      screen.getByRole("complementary", { name: "Screenplay context Scene notes" })
    ).toBeInTheDocument();
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { name: "Scene notes", level: 2 })).toBeInTheDocument();
  });

  it("allows a document canvas to remove the mobile panel frame", () => {
    setViewport(true);
    render(
      <DocumentTemplate
        document={<p>Screenplay pages</p>}
        title="Screenplay"
        documentLabel="Screenplay document"
        inspectorLabel="Screenplay context"
        mobileEdgeToEdge
        mobileHideDocumentHeader
      />
    );
    const surface = screen.getByRole("region", { name: "Screenplay document" });
    expect(surface.closest('[data-work-surface="document"]')).toHaveAttribute(
      "data-mobile-edge-to-edge",
      "true"
    );
    expect(surface).toHaveAttribute("data-mobile-edge-to-edge", "true");
    expect(surface.querySelector("header")).toHaveAttribute("data-mobile-hidden", "true");
  });

  it("keeps the board primary and allows its inspector to open on narrow screens", () => {
    setViewport(true);
    render(
      <main>
        <h1>Production boards</h1>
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
      </main>
    );
    expect(screen.getByRole("region", { name: "Storyboard board" })).toBeInTheDocument();
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { name: "Boards", level: 2 })).toBeInTheDocument();
    expect(
      screen.queryByRole("complementary", { name: "Shot inspector Shot 4" })
    ).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Show shot details" }));
    expect(
      screen.getByRole("complementary", { name: "Shot inspector Shot 4" })
    ).toBeInTheDocument();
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
    expect(screen.getByRole("region", { name: "Member context Crew member" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Crew member", level: 2 })).toBeInTheDocument();
  });
});
