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
  it("keeps semantic badges, toast actions, undo and list components accessible", async () => {
    render(<>
      <ThemeStyle theme={darkTheme} />
      <Badge tone="danger">Error badge</Badge>
      <Badge tone="info">Info badge</Badge>
      <Badge tone="warning">Warning badge</Badge>
      <Toast id="error" message="Check the error" type="error" duration={0} onClose={() => undefined} />
      <Toast id="info" message="Check the info" type="info" duration={0} onClose={() => undefined} />
      <Toast id="warning" message="Check the warning" type="warning" duration={0} onClose={() => undefined} action={{ label: "Review", onClick: () => undefined }} />
      <UndoSnackbar message="Item removed" onUndo={() => undefined} onDismiss={() => undefined} />
      <TagInput label="Departments" value={["Camera"]} onChange={() => undefined} />
    </>);
    const results = await axe.run(document.body);
    expect(results.violations.filter(({ id }) => id === "color-contrast").map(({ id }) => id)).toEqual([]);
  });
});
