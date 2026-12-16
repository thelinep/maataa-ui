import React from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ContextInspector } from "./ContextInspector";

describe("ContextInspector", () => {
  it("renders a selected-record heading, facts, related links and actions", () => {
    render(
      <main>
        <h1>Production</h1>
        <ContextInspector
          title="Scene 12"
          status={<span>In review</span>}
          facts={[{ id: "location", label: "Location", value: "Studio" }]}
          relatedLinks={[{ id: "script", label: "Open script", href: "/script" }]}
          footerActions={<button type="button">Approve</button>}
        />
      </main>
    );
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { name: "Scene 12", level: 2 })).toBeInTheDocument();
    expect(screen.getByRole("complementary", { name: "Scene 12" })).toBeInTheDocument();
    expect(screen.getByText("Selected record")).toBeInTheDocument();
    expect(screen.getByText("Studio")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Open script" })).toHaveAttribute("href", "/script");
    expect(screen.getByRole("button", { name: "Approve" })).toBeInTheDocument();
  });

  it("provides an explicit back path for narrow selected-record views", () => {
    const onBack = vi.fn();
    render(<ContextInspector title="Crew member" onBack={onBack} backLabel="Back to crew" />);
    fireEvent.click(screen.getByRole("button", { name: "Back to crew" }));
    expect(onBack).toHaveBeenCalledOnce();
  });
});
