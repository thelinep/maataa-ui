import React from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Modal } from "./Modal";
import { Drawer } from "./Drawer";
import { Sheet } from "./Sheet";
import { Popover } from "./Popover";
import { ConfirmDialog } from "./ConfirmDialog";
import { CommandPalette } from "./CommandPalette";
import { FullScreenModal } from "./Containers";

describe("controlled overlay open API", () => {
  it.each([
    ["Modal", (onOpenChange: (open: boolean) => void) => <Modal open onOpenChange={onOpenChange} title="Modern modal">Body</Modal>],
    ["Drawer", (onOpenChange: (open: boolean) => void) => <Drawer open onOpenChange={onOpenChange} title="Modern drawer">Body</Drawer>],
    ["Sheet", (onOpenChange: (open: boolean) => void) => <Sheet open onOpenChange={onOpenChange} title="Modern sheet">Body</Sheet>],
    ["ConfirmDialog", (onOpenChange: (open: boolean) => void) => <ConfirmDialog open onOpenChange={onOpenChange} onConfirm={() => undefined} title="Confirm?" message="Do it?" />],
    ["CommandPalette", (onOpenChange: (open: boolean) => void) => <CommandPalette open onOpenChange={onOpenChange} commands={[]} title="Commands" />],
    ["FullScreenModal", (onOpenChange: (open: boolean) => void) => <FullScreenModal open onOpenChange={onOpenChange} title="Editor">Body</FullScreenModal>],
  ] as const)("%s uses open/onOpenChange", async (_name, make) => {
    const onOpenChange = vi.fn();
    render(make(onOpenChange));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    await userEvent.keyboard("{Escape}");
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("Popover uses open/onOpenChange", async () => {
    const onOpenChange = vi.fn();
    render(<Popover open onOpenChange={onOpenChange} content="Details"><button>Open details</button></Popover>);
    expect(screen.getByRole("dialog")).toHaveTextContent("Details");
    await userEvent.keyboard("{Escape}");
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("keeps isOpen and onClose working as deprecated aliases", async () => {
    const onClose = vi.fn();
    render(<Modal isOpen onClose={onClose} title="Legacy modal">Body</Modal>);
    expect(screen.getByRole("dialog", { name: "Legacy modal" })).toBeInTheDocument();
    await userEvent.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledOnce();
  });
});
