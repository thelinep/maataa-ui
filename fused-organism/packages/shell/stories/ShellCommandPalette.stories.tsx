import type { Meta, StoryObj } from "@storybook/react";
import { ShellCommandPalette } from "../src";
const meta = {
  title: "Shell/CommandPalette",
  component: ShellCommandPalette,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component: "A keyboard-launched dialog with a labelled listbox of product-supplied destinations.",
      },
    },
  },
} satisfies Meta<typeof ShellCommandPalette>;
export default meta;
export const Open: StoryObj<typeof meta> = {
  args: { open: true, onClose() {}, items: [{ id: "home", label: "Home", href: "#home" }] },
};
