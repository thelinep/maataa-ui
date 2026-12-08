import type { Meta, StoryObj } from "@storybook/react";
import { ShellBottomBar } from "../src";
const meta = {
  title: "Shell/BottomBar",
  component: ShellBottomBar,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Five mobile destinations with safe-area padding; suppress while the on-screen keyboard is open.",
      },
    },
  },
} satisfies Meta<typeof ShellBottomBar>;
export default meta;
export const FiveDestinations: StoryObj<typeof meta> = {
  args: {
    items: ["Today", "Scenes", "Tasks", "Schedule", "More"].map((label) => ({ id: label, label, href: "#" })),
  },
};
