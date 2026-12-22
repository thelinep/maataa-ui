import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { PrivacyRequestManager } from "./components";
import type { DataPrivacyRequest } from "./types";

describe("PrivacyRequestManager", () => {
  it("shows the empty state and sends request actions to the supplied callback", () => {
    const onRequestSubmit = vi.fn();
    render(<PrivacyRequestManager userId="user-1" onRequestSubmit={onRequestSubmit} />);

    expect(screen.getByRole("status")).toHaveTextContent("No privacy requests yet");
    fireEvent.click(screen.getByRole("button", { name: "Access" }));
    expect(onRequestSubmit).toHaveBeenCalledWith("access");
    expect(screen.getByText("User: user-1")).toBeInTheDocument();
  });

  it("lists request type, status and date and delegates opening to the application", () => {
    const request: DataPrivacyRequest = {
      id: "request-1",
      requestType: "deletion",
      userId: "user-1",
      requestedBy: "user-1",
      submittedAt: new Date("2026-12-20T10:00:00.000Z"),
      status: "in_progress",
    };
    const onRequestAction = vi.fn();
    render(
      <PrivacyRequestManager
        userId="user-1"
        requests={[request]}
        onRequestAction={onRequestAction}
      />
    );

    const row = screen.getByRole("row", { name: /Deletion In progress/ });
    expect(within(row).getByText("In progress")).toBeInTheDocument();
    expect(within(row).getByText((_, element) => element?.tagName === "TIME")).toHaveAttribute(
      "datetime",
      request.submittedAt.toISOString()
    );
    fireEvent.click(within(row).getByRole("button", { name: "Open request" }));
    expect(onRequestAction).toHaveBeenCalledWith("request-1", "open");
  });
});
