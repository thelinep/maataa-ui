import React from "react";
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { StatusBadge } from "./StatusBadge";

describe("StatusBadge", () => {
  it("keeps readiness labels and accepts a generic tone with product-owned text", () => {
    const { rerender } = render(<StatusBadge state="ready" />);
    expect(screen.getByText("ready")).toBeInTheDocument();
    rerender(<StatusBadge tone="danger">Rejected</StatusBadge>);
    expect(screen.getByText("Rejected")).toBeInTheDocument();
  });
});
