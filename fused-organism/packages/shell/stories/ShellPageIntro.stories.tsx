import type { Meta, StoryObj } from "@storybook/react";
import type { ComponentType } from "react";
import { ShellPageIntro, ShellProvider } from "../src";
const meta = {
  title: "Shell/PageIntro",
  component: ShellPageIntro,
  decorators: [
    (Story: ComponentType) => (
      <ShellProvider
        user={{ id: "demo", name: "Asha" }}
        preferences={{ mode: "rail", railCollapsed: false, helperOpen: false, pageIntrosEnabled: true }}
      >
        <Story />
      </ShellProvider>
    ),
  ],
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component: "A brief, dismissible page orientation dialog controlled by the product preference store.",
      },
    },
  },
} satisfies Meta<typeof ShellPageIntro>;
export default meta;
export const Intro: StoryObj<typeof meta> = {
  args: {
    intro: {
      id: "workspace",
      kicker: "WORKSPACE",
      title: "Organize your work",
      lead: "A short orientation to this page.",
      points: ["Find recent work", "Switch context"],
    },
  },
};
