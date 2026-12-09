import { describe, expect, it } from "vitest";
import { multiply4, perspective4 } from "./math3d";

describe("spatial math", () => {
  it("keeps identity multiplication stable and builds perspective matrices", () => {
    const identity = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
    expect(multiply4(identity, identity)).toEqual(identity);
    const projection = perspective4(Math.PI / 2, 16 / 9, 0.1, 100);
    expect(projection).toHaveLength(16);
    expect(projection.every(Number.isFinite)).toBe(true);
  });
});
