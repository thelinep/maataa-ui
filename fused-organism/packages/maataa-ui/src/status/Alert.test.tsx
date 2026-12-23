import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Alert } from "./Alert";
import { LocaleProvider } from "../i18n/LocaleProvider";
import axe from "axe-core";
import { ThemeStyle } from "../themes/ThemeStyle";
import { darkTheme, highContrastTheme, paperTheme } from "../tokens";
import { en } from "../i18n/messages/en";

describe("Alert", () => {
  it("includes the dismiss label in the English catalog", () => {
    expect(en["Dismiss alert"]).toBe("Dismiss alert");
  });
  it.each([["info", "status"], ["success", "status"], ["warning", "status"], ["danger", "alert"]] as const)(
    "%s uses role=%s and a default icon", (tone, role) => {
      render(<Alert tone={tone}>Message</Alert>);
      expect(screen.getByRole(role)).toHaveTextContent("Message");
      expect(screen.getByRole(role).querySelector('[aria-hidden="true"]')).toBeTruthy();
    }
  );

  it("supports a custom icon and optional action", () => {
    render(<Alert tone="info" icon={<span>Custom icon</span>} action={<button>Retry</button>}>Offline</Alert>);
    expect(screen.getByText("Custom icon")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Retry" })).toBeInTheDocument();
  });

  it("dismiss button has an accessible localized name and calls the callback", async () => {
    const onDismiss = vi.fn();
    const user = userEvent.setup();
    render(<LocaleProvider locale="hi"><Alert tone="warning" onDismiss={onDismiss}>Check</Alert></LocaleProvider>);
    const dismiss = await screen.findByRole("button", { name: "अलर्ट हटाएँ" });
    await user.click(dismiss);
    expect(onDismiss).toHaveBeenCalledOnce();
  });

  it.each([paperTheme, darkTheme, highContrastTheme])("has no axe violations in %s theme", async (theme) => {
    const { unmount } = render(<><ThemeStyle theme={theme} /><Alert tone="danger" title="Action needed" onDismiss={() => undefined}>Review the request.</Alert></>);
    const result = await axe.run(document.body);
    expect(result.violations.map(({ id }) => id)).toEqual([]);
    unmount();
  });
});
