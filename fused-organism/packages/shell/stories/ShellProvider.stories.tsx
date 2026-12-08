import type { Meta, StoryObj } from "@storybook/react";
import { ShellProvider } from "../src";
const meta = {
  title: "Shell/Provider",
  component: ShellProvider,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component: "Receives user and server-resolved preferences; product supplies the persistence adapter.",
      },
    },
  },
} satisfies Meta<typeof ShellProvider>;
export default meta;
export const Default: StoryObj<typeof meta> = {
  args: {
    user: { id: "demo", name: "Asha" },
    preferences: { mode: "rail", railCollapsed: false, helperOpen: false, pageIntrosEnabled: true },
    children: <p>Shell state is available to descendants.</p>,
  },
};
