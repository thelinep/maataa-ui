import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { PitchSlideThumbnail } from "./PitchSlideThumbnail";

describe("PitchSlideThumbnail", () => {
  it("announces viewing progress and activates the slide", async () => {
    const user = userEvent.setup();
    const onOpen = vi.fn();
    render(<PitchSlideThumbnail number={3} title="Market" viewedSeconds={42} onOpen={onOpen} />);
    const button = screen.getByRole("button", { name: "Slide 3: Market, viewed 42 seconds" });
    await user.click(button);
    expect(onOpen).toHaveBeenCalledOnce();
  });
});
