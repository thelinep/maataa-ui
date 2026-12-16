import { describe, expect, it } from "vitest";
import * as client from "./client";

describe("MAATAA explicit client entry", () => {
  it("exports the named data and work-surface components without a star barrel", () => {
    expect(client.ContextInspector).toBeTypeOf("function");
    expect(client.Avatar).toBeTypeOf("object");
    expect(client.Checklist).toBeTypeOf("object");
    expect(client.DataTable).toBeTypeOf("object");
    expect(client.DocumentTemplate).toBeTypeOf("function");
    expect(client.EmptyState).toBeTypeOf("object");
    expect(client.PersonRow).toBeTypeOf("object");
    expect(client.ListInspectorTemplate).toBeTypeOf("function");
    expect(client.BoardTimelineTemplate).toBeTypeOf("function");
  });
});
