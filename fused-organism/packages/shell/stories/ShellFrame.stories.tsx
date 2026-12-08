import type { Meta, StoryObj } from "@storybook/react";
import type { ComponentType } from "react";
import { ShellFrame, ShellProvider } from "../src";
const meta = {
  title: "Shell/Frame",
  component: ShellFrame,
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
        component:
          "Composes the page bar, primary navigation, main landmark and helper aside. Keep one h1 in the page title.",
      },
    },
  },
} satisfies Meta<typeof ShellFrame>;
export default meta;
export const Film: StoryObj<typeof meta> = {
  args: {
    navModel: {
      areas: [
        {
          id: "film",
          label: "Film",
          groups: [{ id: "work", items: [{ id: "today", label: "Today", href: "#today" }] }],
        },
      ],
    },
    pageTitle: "Production workspace",
    children: <p>Sample work surface</p>,
  },
};
