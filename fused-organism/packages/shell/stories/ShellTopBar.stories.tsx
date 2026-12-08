import type { Meta, StoryObj } from "@storybook/react";
import { ShellTopBar } from "../src";
const meta = {
  title: "Shell/TopBar",
  component: ShellTopBar,
  tags: ["autodocs"],
  parameters: {
    docs: { description: { component: "Global brand and workspace controls; keep it to one 48px header." } },
  },
} satisfies Meta<typeof ShellTopBar>;
export default meta;
export const Default: StoryObj<typeof meta> = { args: { brand: "MAATAA" } };
