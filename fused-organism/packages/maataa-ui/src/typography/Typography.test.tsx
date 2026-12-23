import { describe, expect, it } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { LocaleProvider } from "../i18n/LocaleProvider";
import { Heading } from "./Heading";
import { Text } from "./Text";
import { Kbd } from "./Kbd";
import axe from "axe-core";
import { ThemeStyle } from "../themes/ThemeStyle";
import { darkTheme, highContrastTheme, paperTheme } from "../tokens";

describe("typography primitives", () => {
  it("keeps heading level semantic when visual size changes", () => {
    render(<Heading level={3} size="5xl">Section</Heading>);
    expect(screen.getByRole("heading", { level: 3 })).toHaveStyle({ fontSize: "32px" });
  });
  it("renders the requested text element and line clamp", () => {
    render(<Text as="label" truncate={{ lines: 2 }}>A long label</Text>);
    expect(screen.getByText("A long label").tagName).toBe("LABEL");
    expect(screen.getByText("A long label")).toHaveStyle({ WebkitLineClamp: "2" });
  });
  it("uses taller line-height for Hindi content", async () => {
    render(<LocaleProvider locale="hi"><Text>हिन्दी पाठ</Text></LocaleProvider>);
    await waitFor(() => expect(screen.getByText("हिन्दी पाठ")).toHaveStyle({ lineHeight: "1.65" }));
  });
  it("renders platform-specific shortcut symbols without runtime inference", () => {
    const { rerender } = render(<Kbd keys={["Command", "K"]} platform="mac" />);
    expect(screen.getByText("⌘+K")).toHaveAttribute("aria-label", "⌘+K");
    rerender(<Kbd keys={["Ctrl", "K"]} platform="other" />);
    expect(screen.getByText("Ctrl+K")).toHaveAttribute("aria-label", "Ctrl+K");
  });
  it.each([paperTheme, darkTheme, highContrastTheme])("has no axe violations in %s theme", async (theme) => {
    const { container, unmount } = render(<><ThemeStyle theme={theme} /><Heading level={2}>Section</Heading><Text>Readable text</Text><Kbd keys={["Ctrl", "K"]} /></>);
    const result = await axe.run(container);
    expect(result.violations.map(({ id }) => id)).toEqual([]);
    unmount();
  });
});
