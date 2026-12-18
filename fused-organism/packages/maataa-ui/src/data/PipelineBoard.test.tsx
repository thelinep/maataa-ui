import { describe, it, expect, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { PipelineBoard } from "./PipelineBoard";

describe("PipelineBoard", () => {
  it("shows the current stage and moves a card from its accessible menu", async () => {
    const onMove = vi.fn();
    const stages = [
      { id: "new", label: "New" },
      { id: "cb", label: "Callbacks" },
      { id: "confirmed", label: "Confirmed" },
    ];
    render(
      <PipelineBoard
        stages={stages}
        cards={[{ id: "a", title: "Asha Rao", stage: "new", moveTargets: ["cb"], person: true }]}
        onMove={onMove}
      />
    );
    expect(screen.getByRole("list", { name: /New/ })).toBeInTheDocument();
    expect(screen.getByLabelText("Status: New")).toBeInTheDocument();
    expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Actions for Asha Rao" }));
    await user.click(screen.getByRole("menuitem", { name: "Move to Callbacks" }));
    expect(onMove).toHaveBeenCalledWith("a", "cb");
    expect(screen.getByRole("status")).toHaveTextContent("Asha Rao moved to Callbacks");
    expect(screen.getByRole("heading", { name: /Confirmed/ })).toBeInTheDocument();
    expect(screen.queryByRole("menuitem", { name: "Move to Confirmed" })).not.toBeInTheDocument();
  });

  it("supports dragging a card between columns", () => {
    const onMove = vi.fn();
    render(
      <PipelineBoard
        stages={[
          { id: "new", label: "New" },
          { id: "cb", label: "Callbacks" },
        ]}
        cards={[{ id: "a", title: "Asha Rao", stage: "new", moveTargets: ["cb"] }]}
        onMove={onMove}
      />
    );
    const card = screen.getByText("Asha Rao").closest("li");
    const callbacks = screen.getByRole("heading", { name: /Callbacks/ }).parentElement;
    expect(card).not.toBeNull();
    expect(callbacks).not.toBeNull();
    fireEvent.dragStart(card!);
    fireEvent.drop(callbacks!);
    expect(onMove).toHaveBeenCalledWith("a", "cb");
  });
});
