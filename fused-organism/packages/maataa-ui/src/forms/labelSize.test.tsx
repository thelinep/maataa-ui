import React from "react";
import { render } from "@testing-library/react";
import { Input } from "../primitives";
import { FieldShell } from "./FieldShell";
import { PasswordInput } from "./PasswordInput";
import { MFAChallenge } from "./MFAChallenge";
import { declaredStyle } from "../test-utils/declaredStyle";

// Field labels must not inherit their size from the host page: a form that
// mixes MAATAA fields would otherwise show labels of different sizes.
describe("form label size", () => {
  it("is the same explicit size for Input, FieldShell, PasswordInput and MFAChallenge", () => {
    const { container } = render(
      <>
        <Input id="a" label="Work email" />
        <FieldShell label="Name" htmlFor="b">
          <input id="b" />
        </FieldShell>
        <PasswordInput id="c" label="Password" value="" onChange={() => {}} />
        <MFAChallenge onSubmit={() => {}} />
      </>
    );
    const sizes = Array.from(container.querySelectorAll("label")).map(
      (label) => declaredStyle(label).fontSize
    );
    expect(sizes.length).toBeGreaterThanOrEqual(4);
    for (const size of sizes) expect(size).toBe("14px");
  });
});
