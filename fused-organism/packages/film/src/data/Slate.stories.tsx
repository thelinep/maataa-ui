import type { Meta, StoryObj } from "@storybook/react-vite";
import { Slate } from "./Slate";

const meta = { title: "Film/Slate", component: Slate, tags: ["autodocs"] } satisfies Meta<typeof Slate>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    production: "Monsoon Wedding",
    roll: "A012",
    scene: "14C",
    take: 3,
    director: "Asha Verma",
    camera: "A",
    date: "21 Nov 2026",
    flags: ["Night", "Sync"],
  },
};
