import type { Meta, StoryObj } from "@storybook/react";
import { ShellSkipLink } from "../src";
const meta = {
  title: "Shell/SkipLink",
  component: ShellSkipLink,
  tags: ["autodocs"],
  parameters: {
    docs: { description: { component: "First keyboard stop; sends focus/navigation to the main landmark." } },
  },
} satisfies Meta<typeof ShellSkipLink>;
export default meta;
export const Default: StoryObj<typeof meta> = {};
