import React from "react";
import { renderToString } from "react-dom/server";
import { render, screen, fireEvent } from "@testing-library/react";
import { vi } from "vitest";
import { NativeSelect } from "./NativeSelect";
import { FieldShell } from "./FieldShell";
import { declaredStyle } from "../test-utils/declaredStyle";

describe("NativeSelect", () => {
  it("is a real <select> linked to its label", () => {
    render(
      <NativeSelect label="Status">
        <option value="planned">Planned</option>
        <option value="done">Done</option>
      </NativeSelect>
    );
    const select = screen.getByLabelText("Status");
    expect(select.tagName).toBe("SELECT");
    expect(screen.getByRole("combobox", { name: "Status" })).toBe(select);
  });

  it("supports defaultValue and submits with the form", () => {
    const { container } = render(
      <form>
        <NativeSelect label="Status" name="state" defaultValue="done">
          <option value="planned">Planned</option>
          <option value="done">Done</option>
        </NativeSelect>
      </form>
    );
    const form = container.querySelector("form") as HTMLFormElement;
    expect(new FormData(form).get("state")).toBe("done");
    fireEvent.change(screen.getByLabelText("Status"), { target: { value: "planned" } });
    expect(new FormData(form).get("state")).toBe("planned");
  });

  it("renders options and a placeholder from props", () => {
    render(
      <NativeSelect
        label="Member"
        placeholder="Unassigned"
        options={[
          { value: "a", label: "Alex" },
          { value: "b", label: "Bea", disabled: true },
        ]}
      />
    );
    const options = screen.getAllByRole("option") as HTMLOptionElement[];
    expect(options.map((o) => [o.value, o.textContent])).toEqual([
      ["", "Unassigned"],
      ["a", "Alex"],
      ["b", "Bea"],
    ]);
    expect(options[2].disabled).toBe(true);
  });

  it("calls onChange with the native event, as a <select> does", () => {
    let received = "";
    const onChange = vi.fn((event: React.ChangeEvent<HTMLSelectElement>) => {
      received = event.target.value;
    });
    render(
      <NativeSelect label="Status" value="planned" onChange={onChange}>
        <option value="planned">Planned</option>
        <option value="done">Done</option>
      </NativeSelect>
    );
    fireEvent.change(screen.getByLabelText("Status"), { target: { value: "done" } });
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(received).toBe("done");
  });

  it("announces errors and links help text", () => {
    const { rerender } = render(
      <NativeSelect label="Role" helperText="Pick one">
        <option>x</option>
      </NativeSelect>
    );
    const select = screen.getByLabelText("Role");
    expect(select.getAttribute("aria-describedby")).toBe(`${select.id}-help`);
    rerender(
      <NativeSelect label="Role" error="Required">
        <option>x</option>
      </NativeSelect>
    );
    expect(select).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("alert")).toHaveTextContent("Required");
  });

  it("takes its id and description from a surrounding FieldShell", () => {
    render(
      <FieldShell label="Department" htmlFor="dept" helperText="Where they work">
        <NativeSelect id="dept">
          <option>Camera</option>
        </NativeSelect>
      </FieldShell>
    );
    expect(screen.getByLabelText("Department").tagName).toBe("SELECT");
  });

  it("matches Input's label size and removes the platform arrow", () => {
    const { container } = render(
      <NativeSelect label="Status">
        <option>x</option>
      </NativeSelect>
    );
    expect(declaredStyle(container.querySelector("label")).fontSize).toBe("14px");
    const style = declaredStyle(container.querySelector("select"));
    expect(style.appearance).toBe("none");
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });

  it("uses a neutral 1px border while focused and opts into the shared focus ring", () => {
    render(
      <NativeSelect label="Status">
        <option value="planned">Planned</option>
      </NativeSelect>
    );
    const select = screen.getByRole("combobox", { name: "Status" });
    expect(declaredStyle(select).border).toMatch(/^1px solid var\(--maataa-color-border-control/);
    fireEvent.focus(select);
    expect(declaredStyle(select).border).toMatch(/^1px solid var\(--maataa-color-border-control/);
    expect(select).toHaveAttribute("data-maataa-control");
  });

  it("server-renders without inline style attributes", () => {
    const html = renderToString(
      <NativeSelect label="Status" defaultValue="b">
        <option value="a">A</option>
        <option value="b">B</option>
      </NativeSelect>
    );
    expect(html).not.toMatch(/style="/);
    expect(html).toMatch(/<select[^>]*class="m-/);
  });
});
