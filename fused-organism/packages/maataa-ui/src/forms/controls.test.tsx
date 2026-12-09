import React from "react";
import { renderToString } from "react-dom/server";
import { render, screen, fireEvent } from "@testing-library/react";
import { Input, Button } from "../primitives";
import { NativeSelect } from "./NativeSelect";
import { PasswordInput } from "./PasswordInput";
import { Textarea } from "./Textarea";
import { Checkbox } from "./Checkbox";
import { Disclosure } from "../surfaces/Disclosure";
import { declaredStyle } from "../test-utils/declaredStyle";
import { getRegisteredCss } from "../style-engine";

// One control family: same height, same focus ring, same radius.
describe("control consistency", () => {
  it("gives single-line controls and buttons the 44px control height", () => {
    const { container } = render(
      <>
        <Input label="Name" />
        <NativeSelect label="Status">
          <option>A</option>
        </NativeSelect>
        <PasswordInput label="Password" value="" onChange={() => {}} />
        <Button>Save</Button>
      </>
    );
    const input = container.querySelector("input[type=text], input:not([type])") as HTMLElement;
    expect(declaredStyle(input).height).toBe("44px");
    expect(declaredStyle(container.querySelector("select")).height).toBe("44px");
    expect(declaredStyle(container.querySelector("input[type=password]")).height).toBe("44px");
    const save = screen.getByRole("button", { name: "Save" });
    expect(declaredStyle(save).minHeight).toBe("44px");
    // The password reveal button matches the field height.
    expect(declaredStyle(screen.getByRole("button", { name: /show/i })).height).toBe("44px");
  });

  it("marks every control for the shared focus ring", () => {
    const { container } = render(
      <>
        <Input label="Name" />
        <NativeSelect label="Status">
          <option>A</option>
        </NativeSelect>
        <Textarea label="Notes" />
        <Button>Save</Button>
      </>
    );
    expect(container.querySelectorAll("[data-maataa-control]").length).toBe(4);
    expect(getRegisteredCss()).toMatch(/\[data-maataa-control\]:focus-visible\{outline:2px solid/);
  });

  it("shows disabled buttons as inactive rather than dimmed", () => {
    render(<Button disabled>Publish</Button>);
    const style = declaredStyle(screen.getByRole("button", { name: "Publish" }));
    expect(style.opacity).toBe("");
    expect(style.cursor).toBe("not-allowed");
    expect(style.getPropertyValue("border")).toMatch(/^1px solid/);
  });

  it("gives secondary buttons a visible edge", () => {
    render(<Button variant="secondary">Edit</Button>);
    expect(
      declaredStyle(screen.getByRole("button", { name: "Edit" })).getPropertyValue("border")
    ).toMatch(/^1px solid/);
  });

  it("drops the chevron and fixed height for a multiple NativeSelect", () => {
    const { container } = render(
      <NativeSelect label="Cast" multiple>
        <option>A</option>
        <option>B</option>
      </NativeSelect>
    );
    expect(container.querySelector("svg")).toBeNull();
    expect(declaredStyle(container.querySelector("select")).height).toBe("");
  });
});

describe("uncontrolled Checkbox", () => {
  it("works in a plain form: defaultChecked, toggling, submit value and reset", () => {
    const { container } = render(
      <form>
        <Checkbox id="c" name="consent" label="I agree" defaultChecked />
      </form>
    );
    const form = container.querySelector("form") as HTMLFormElement;
    const box = screen.getByLabelText("I agree") as HTMLInputElement;
    expect(new FormData(form).get("consent")).toBe("on");
    fireEvent.click(box);
    expect(box.checked).toBe(false);
    expect(new FormData(form).get("consent")).toBeNull();
    fireEvent.reset(form);
    expect(box.checked).toBe(true);
  });

  it("keeps native required validation", () => {
    render(
      <form>
        <Checkbox id="r" name="terms" label="Accept" required />
      </form>
    );
    const box = screen.getByLabelText("Accept") as HTMLInputElement;
    expect(box.required).toBe(true);
    expect(box.checkValidity()).toBe(false);
    fireEvent.click(box);
    expect(box.checkValidity()).toBe(true);
  });
});

describe("Disclosure", () => {
  it("is a native details element with a 44px summary", () => {
    const { container } = render(
      <Disclosure summary="Edit location">
        <p>Form</p>
      </Disclosure>
    );
    const details = container.querySelector("details") as HTMLDetailsElement;
    const summary = container.querySelector("summary") as HTMLElement;
    expect(details.open).toBe(false);
    expect(summary.textContent).toContain("Edit location");
    expect(declaredStyle(summary).minHeight).toBe("44px");
  });

  it("honours defaultOpen and renders on the server without inline styles", () => {
    const html = renderToString(
      <Disclosure summary="Add" defaultOpen>
        <p>Form</p>
      </Disclosure>
    );
    expect(html).toMatch(/<details[^>]*open/);
    expect(html).not.toMatch(/style="/);
  });
});

describe("required marker", () => {
  it("marks required Input, NativeSelect, PasswordInput and Textarea the same way, hidden from assistive tech", () => {
    const { container } = render(
      <>
        <Input label="Name" required />
        <NativeSelect label="Status" required>
          <option>A</option>
        </NativeSelect>
        <PasswordInput label="Password" value="" onChange={() => {}} required />
        <Textarea label="Message" required />
        <Input label="Optional" />
      </>
    );
    const labels = Array.from(container.querySelectorAll("label"));
    const marked = labels.filter(
      (label) => label.querySelector('span[aria-hidden="true"]')?.textContent === "*"
    );
    expect(marked.map((label) => label.firstChild?.textContent)).toEqual([
      "Name",
      "Status",
      "Password",
      "Message",
    ]);
    expect(screen.getByRole("textbox", { name: "Name" })).toBeRequired();
    expect(screen.getByRole("textbox", { name: "Optional" })).not.toBeRequired();
  });
});
