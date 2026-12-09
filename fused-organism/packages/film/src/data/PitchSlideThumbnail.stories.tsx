import type { Meta, StoryObj } from "@storybook/react-vite";
import { PitchSlideThumbnail } from "./PitchSlideThumbnail";

const meta = {
  title: "Film/PitchSlideThumbnail",
  component: PitchSlideThumbnail,
  tags: ["autodocs"],
} satisfies Meta<typeof PitchSlideThumbnail>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
  args: { number: 3, title: "Market", current: true, viewedSeconds: 42, onOpen: () => {} },
};
