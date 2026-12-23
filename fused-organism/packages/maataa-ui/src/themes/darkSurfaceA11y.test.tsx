import React from "react";
import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import axe from "axe-core";
import { Badge } from "../primitives/Badge";
import { TagInput } from "../forms/TagInput";
import { Toast } from "../surfaces/Toast";
import { UndoSnackbar } from "../surfaces/UndoSnackbar";
import { ThemeStyle } from "./ThemeStyle";
import { darkTheme } from "../tokens";

describe("dark theme semantic surfaces", () => {
  it("keeps warning badges, toast actions, undo and lists accessible", async () => {
    render(<>
      <ThemeStyle theme={darkTheme} />
      <Badge variant="warning">Review</Badge>
      <Toast id="warning" message="Check the item" type="warning" duration={0} onClose={() => undefined} action={{ label: "Review", onClick: () => undefined }} />
      <UndoSnackbar message="Item removed" onUndo={() => undefined} onDismiss={() => undefined} />
      <TagInput label="Departments" value={["Camera"]} onChange={() => undefined} />
    </>);
    const results = await axe.run(document.body);
    expect(results.violations.filter(({ id }) => id === "color-contrast").map(({ id }) => id)).toEqual([]);
  });
});
