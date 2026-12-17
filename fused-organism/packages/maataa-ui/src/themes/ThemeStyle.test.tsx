import { render, screen } from "@testing-library/react";
import { ThemeStyle } from "./ThemeStyle";
import {
  colorTokens,
  darkTheme,
  filmOsSpacingTokens,
  filmOsTypographyTokens,
  paperColorPalette,
  paperTheme,
  radiusTokens,
  themeToCss,
  themeToCssVariables,
  tlpsV2Theme,
  tlpsV2BrandTokens,
  typographyTokens,
} from "../tokens";
import { declaredStyle } from "../test-utils/declaredStyle";

describe("themeable tokens", () => {
  it("are CSS variables that fall back to the default palette", () => {
    expect(colorTokens.text.primary).toBe(
      `var(--maataa-color-text-primary, ${paperColorPalette.text.primary})`
    );
    expect(colorTokens.semantic.success.bg).toBe(
      "var(--maataa-color-semantic-success-bg, #C7E9C0)"
    );
    expect(radiusTokens.md).toBe("var(--maataa-radius-md, 6px)");
    expect(typographyTokens.fontFamily.mono).toMatch(/^var\(--maataa-font-mono, /);
  });

  it("maps every color token of a theme to a variable", () => {
    const vars = themeToCssVariables(tlpsV2Theme);
    expect(vars["--maataa-color-text-primary"]).toBe("#0E1630");
    expect(vars["--maataa-color-interactive-primary"]).toBe("#1A47D1");
    expect(vars["--maataa-color-border-control"]).toBe("#DCDFE6");
    expect(vars["--maataa-color-semantic-error-text"]).toBe("#B8361A");
    expect(vars["--maataa-radius-md"]).toBe("8px");
    expect(vars["--maataa-radius-lg"]).toBe("10px");
    expect(vars["--maataa-font-base"]).toMatch(/^['\"]?Inter/);
    expect(vars["--maataa-chart-single"]).toBe("#1A47D1");
    // Same set of color variables as the defaults, so nothing is left unthemed
    const names = (t: typeof paperTheme) =>
      Object.keys(themeToCssVariables(t)).filter((n) => n.startsWith("--maataa-color-"));
    expect(names(tlpsV2Theme).sort()).toEqual(names(paperTheme).sort());
    expect(names(darkTheme).sort()).toEqual(names(paperTheme).sort());
  });

  it("exposes the Film OS palette, spacing, and type scale", () => {
    expect(tlpsV2BrandTokens).toMatchObject({
      action: "#1A47D1",
      brand: "#14275E",
      active: "#EAF0FD",
      hero: "#EEF2FB",
      page: "#FBFAF7",
      surface: "#FFFFFF",
      ink: "#0E1630",
      muted: "#4A5168",
      line: "#DCDFE6",
      chip: "#EEF0F4",
    });
    expect(Object.values(filmOsSpacingTokens)).toEqual(["8px", "12px", "16px", "20px", "28px"]);
    expect(filmOsTypographyTokens.pageTitle).toEqual({
      fontSize: "24px",
      fontWeight: 700,
      lineHeight: 1.25,
    });
  });

  it("builds a CSS rule for a selector", () => {
    const css = themeToCss(tlpsV2Theme, ".tlps");
    expect(css.startsWith(".tlps{")).toBe(true);
    expect(css).toContain("--maataa-color-background-primary:#FBFAF7;");
    expect(css).toContain("color-scheme:light;");
    expect(css).toContain("font-family:'Inter Variable', Inter,");
    expect(css).toContain("color:#0E1630;");
    expect(css).toContain("background-color:#FBFAF7;");
  });
});

describe("ThemeStyle", () => {
  it("sets Inter as the computed font for the root and common content controls", () => {
    const { container } = render(
      <>
        <ThemeStyle theme={tlpsV2Theme} />
        <button>Action</button>
        <input aria-label="Name" />
        <h1>Page</h1>
        <h2>Section</h2>
        <h3>Panel</h3>
      </>
    );
    const elements = [
      document.body,
      container.querySelector("button"),
      container.querySelector("input"),
      ...container.querySelectorAll("h1,h2,h3"),
    ];
    for (const element of elements) {
      expect(getComputedStyle(element as Element).fontFamily).toMatch(/^['\"]?Inter/);
    }
    expect(getComputedStyle(document.body).backgroundColor).toBe("rgb(251, 250, 247)");
  });

  it("writes the theme into a style element", () => {
    const { container } = render(<ThemeStyle theme={tlpsV2Theme} />);
    const style = container.querySelector("style[data-maataa-theme-style='tlps-v2']");
    expect(style?.textContent).toContain(themeToCss(tlpsV2Theme));
    expect(style?.textContent).toContain("font-family:'Inter Variable', Inter");
    expect(style?.textContent).toContain("button,input,select,textarea,h1,h2,h3");
    expect(style?.textContent).toContain(":root body{background-color:#FBFAF7 !important;}");
  });

  it("themes components that read the tokens", () => {
    render(
      <>
        <ThemeStyle theme={tlpsV2Theme} />
        <p style={{ color: colorTokens.text.primary }}>Ink</p>
      </>
    );
    expect(declaredStyle(screen.getByText("Ink")).color).toBe(colorTokens.text.primary);
  });

  it("scopes to a selector and passes a nonce", () => {
    const { container } = render(<ThemeStyle theme={darkTheme} selector="#panel" nonce="abc" />);
    const style = container.querySelector("style")!;
    expect(style.textContent!.startsWith("#panel{")).toBe(true);
    expect(style.getAttribute("nonce")).toBe("abc");
  });
});

describe("TLPS v2 theme contrast (WCAG 2.2 AA)", () => {
  const lum = (hex: string) =>
    [1, 3, 5]
      .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
      .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i]!, 0);
  const ratio = (a: string, b: string) => {
    const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
    return (hi! + 0.05) / (lo! + 0.05);
  };
  const { text, background, border, interactive, semantic } = tlpsV2Theme.colors;
  const surfaces = [background.primary, background.secondary, background.tertiary];

  it.each([
    ["text.primary", text.primary, 4.5],
    ["text.secondary", text.secondary, 4.5],
    ["text.tertiary", text.tertiary, 4.5],
    ["interactive.primary", interactive.primary, 4.5],
    ["interactive.success", interactive.success, 4.5],
    ["interactive.warning", interactive.warning, 4.5],
    ["interactive.error", interactive.error, 4.5],
    ["interactive.info", interactive.info, 4.5],
  ])("%s on every background", (_, color, min) => {
    for (const bg of surfaces) expect(ratio(color, bg)).toBeGreaterThanOrEqual(min);
  });

  it("uses the specified 1px hairline token and blue focus color", () => {
    expect(border.control).toBe("#DCDFE6");
    expect(interactive.primary).toBe("#1A47D1");
  });

  it("keeps semantic text readable on its fill, and inverse text on ink", () => {
    for (const pair of Object.values(semantic))
      expect(ratio(pair.text, pair.bg)).toBeGreaterThanOrEqual(4.5);
    expect(ratio(text.inverse, interactive.primary)).toBeGreaterThanOrEqual(4.5);
    expect(ratio(text.inverse, background.inverse)).toBeGreaterThanOrEqual(4.5);
  });
});
