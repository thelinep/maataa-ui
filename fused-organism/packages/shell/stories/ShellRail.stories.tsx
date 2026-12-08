import type { Meta, StoryObj } from "@storybook/react";
import { ShellRail } from "../src";
const meta = {
  title: "Shell/Rail",
  component: ShellRail,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: { component: "Primary product navigation; keep labels available at icon-only widths." },
    },
  },
} satisfies Meta<typeof ShellRail>;
export default meta;
export const Expanded: StoryObj<typeof meta> = { args: { children: <a href="#home">Home</a> } };
export const Collapsed: StoryObj<typeof meta> = {
  args: {
    collapsed: true,
    children: (
      <a href="#home" aria-label="Home">
        ⌂
      </a>
    ),
  },
};
