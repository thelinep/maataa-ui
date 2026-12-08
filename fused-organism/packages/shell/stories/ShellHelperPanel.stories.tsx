import type { Meta, StoryObj } from "@storybook/react";
import { ShellHelperPanel } from "../src";
const meta = {
  title: "Shell/HelperPanel",
  component: ShellHelperPanel,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "A contextual aside that takes no layout width while closed and becomes a sheet on mobile.",
      },
    },
  },
} satisfies Meta<typeof ShellHelperPanel>;
export default meta;
export const Open: StoryObj<typeof meta> = { args: { open: true, children: <p>Page context and help.</p> } };
