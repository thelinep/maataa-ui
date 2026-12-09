import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Slate } from "./Slate";

describe("Slate", () => {
  it("reads as a described figure", () => {
    render(<Slate production="Monsoon Wedding" roll="A012" scene="14C" take={3} flags={["Night"]} />);
    expect(screen.getByRole("figure", { name: "Slate: scene 14C, take 3" })).toBeInTheDocument();
    expect(screen.getByText("Take").nextSibling).toHaveTextContent("3");
  });
});
