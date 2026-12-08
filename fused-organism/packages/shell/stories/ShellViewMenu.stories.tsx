import type { Meta, StoryObj } from "@storybook/react";
import { ShellViewMenu } from "../src";
const meta = {
  title: "Shell/ViewMenu",
  component: ShellViewMenu,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component: "A native button disclosure for switching the rail, top-menu and compact shell modes.",
      },
    },
  },
} satisfies Meta<typeof ShellViewMenu>;
export default meta;
export const Rail: StoryObj<typeof meta> = { args: { mode: "rail", onChange() {} } };
