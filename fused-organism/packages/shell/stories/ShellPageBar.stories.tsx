import type { Meta, StoryObj } from "@storybook/react";
import { ShellPageBar } from "../src";
const meta = {
  title: "Shell/PageBar",
  component: ShellPageBar,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "The single page h1, breadcrumbs and actions. Overflow actions move into a disclosure menu.",
      },
    },
  },
} satisfies Meta<typeof ShellPageBar>;
export default meta;
export const Default: StoryObj<typeof meta> = {
  args: {
    title: "Workspace overview",
    actions: [
      { id: "save", label: "Save", primary: true, onSelect() {} },
      { id: "share", label: "Share", onSelect() {} },
    ],
  },
};
