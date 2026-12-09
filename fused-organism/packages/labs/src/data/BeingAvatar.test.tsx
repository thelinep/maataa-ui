import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { BeingAvatar } from "./BeingAvatar";

describe("BeingAvatar", () => {
  it("names species, and keeps health hidden unless allowed", () => {
    const { rerender } = render(
      <BeingAvatar name="Moti" species={["dog"]} health={[{ label: "Vet check", state: "watch" }]} />,
    );
    expect(screen.getByRole("list", { name: "Species" })).toHaveTextContent("Dog");
    expect(screen.queryByText("Vet check")).not.toBeInTheDocument();
    rerender(
      <BeingAvatar
        name="Moti"
        species={["dog"]}
        health={[{ label: "Vet check", state: "watch" }]}
        showHealth
      />,
    );
    expect(screen.getByRole("list", { name: "Health" })).toHaveTextContent("Vet check · Watch");
  });

  it("shows hybrid species, a condition for characters and hit points for games", () => {
    const { rerender } = render(
      <BeingAvatar name="Vyom" species={["human", "robot"]} variant="character" vitality={35} />,
    );
    expect(screen.getByRole("meter", { name: "Condition" })).toHaveAttribute("aria-valuetext", "Badly hurt");
    expect(screen.getByRole("list", { name: "Species" })).toHaveTextContent(/Human.*Robot/);
    rerender(<BeingAvatar name="Vyom" species={["robot"]} variant="game" vitality={80} />);
    expect(screen.getByText("80 / 100 HP")).toBeInTheDocument();
  });

  it("puts everything in one name when compact", () => {
    render(
      <BeingAvatar
        name="Moti"
        species={["dog"]}
        health={[{ label: "Fit", state: "ok" }]}
        showHealth
        compact
      />,
    );
    expect(screen.getByRole("img", { name: "Moti, Dog, health: OK" })).toBeInTheDocument();
  });
});
