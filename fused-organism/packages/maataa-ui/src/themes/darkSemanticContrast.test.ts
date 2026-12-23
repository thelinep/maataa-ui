import { describe, expect, it } from "vitest";
import { darkTheme } from "../tokens";

function channel(hex: string, offset: number) {
  const value = Number.parseInt(hex.slice(offset, offset + 2), 16) / 255;
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

function luminance(hex: string) {
  return 0.2126 * channel(hex, 1) + 0.7152 * channel(hex, 3) + 0.0722 * channel(hex, 5);
}

function compositeTint(background: string, tint: string) {
  const parts = tint.match(/^rgba\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)$/);
  if (!parts) throw new Error(`Expected an rgba tint, received ${tint}`);
  const alpha = Number(parts[4]);
  const base = [1, 3, 5].map((offset) => Number.parseInt(background.slice(offset, offset + 2), 16));
  const rgb = [Number(parts[1]), Number(parts[2]), Number(parts[3])];
  return rgb.map((value, index) => (value * alpha + base[index] * (1 - alpha)) / 255);
}

function rgbLuminance(rgb: number[]) {
  const channels = rgb.map((value) =>
    value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  );
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrast(foreground: string, background: number[]) {
  const a = luminance(foreground);
  const b = rgbLuminance(background);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

describe("dark theme semantic text contrast", () => {
  it("keeps error and info text at 4.5:1 or above over tinted dark surfaces", () => {
    const darkBackgrounds = ["#04080E", "#0B1420", "#152030"];
    for (const tone of ["error", "info"] as const) {
      const pair = darkTheme.colors.semantic[tone];
      for (const background of darkBackgrounds) {
        const renderedTint = compositeTint(background, pair.bg);
        expect(contrast(pair.text, renderedTint), `${tone} on ${background}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
});
