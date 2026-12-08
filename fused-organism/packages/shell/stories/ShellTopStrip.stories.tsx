import type { Meta, StoryObj } from "@storybook/react";
import { ShellTopStrip } from "../src";
const meta = {
  title: "Shell/TopStrip",
  component: ShellTopStrip,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Horizontal navigation variant. At desktop widths it stays on one line and scrolls horizontally when needed.",
      },
    },
  },
} satisfies Meta<typeof ShellTopStrip>;
export default meta;
export const Default: StoryObj<typeof meta> = {
  args: {
    children: (
      <nav aria-label="Primary navigation">
        <a href="#overview">Overview</a>
      </nav>
    ),
  },
};
