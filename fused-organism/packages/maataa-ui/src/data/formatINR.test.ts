import { describe, expect, it } from "vitest";
import { formatINR } from "./formatINR";

describe("formatINR", () => {
  it("uses full Indian grouping by default", () => {
    expect(formatINR(412000)).toBe("₹4,12,000");
    expect(formatINR(412345.67, { maximumFractionDigits: 2 })).toBe("₹4,12,345.67");
  });

  it("uses L and Cr compact units without western K notation", () => {
    expect(formatINR(412000, { compact: true })).toBe("₹4.12 L");
    expect(formatINR(32000000, { compact: true })).toBe("₹3.2 Cr");
  });

  it("keeps negative amounts visibly negative", () => {
    expect(formatINR(-412000, { compact: true })).toBe("−₹4.12 L");
  });
});
