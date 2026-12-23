import type { Meta, StoryObj } from "@storybook/react";
import { Heading } from "./Heading";
import { Text } from "./Text";
import { Kbd } from "./Kbd";
import { LocaleProvider } from "../i18n/LocaleProvider";

const meta = { title: "Typography/Heading, Text and Kbd", component: Heading } satisfies Meta<typeof Heading>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Light: Story = { render: () => <div><Heading level={1}>Workspace</Heading><Text>Readable interface text</Text><Kbd keys={["Command", "K"]} platform="mac" /></div> };
export const Dark: Story = { render: () => <div data-theme="dark"><Heading level={2}>Dark theme</Heading><Text tone="secondary">Semantic text colors</Text></div> };
export const Hindi: Story = { render: () => <LocaleProvider locale="hi"><div><Heading level={2}>कार्यस्थल</Heading><Text>देवनागरी में पाठ की पंक्ति ऊँचाई पर्याप्त है।</Text></div></LocaleProvider> };
