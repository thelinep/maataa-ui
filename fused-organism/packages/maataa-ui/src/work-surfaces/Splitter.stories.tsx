import type { Meta, StoryObj } from "@storybook/react";
import { Splitter } from "./Splitter";
import { LocaleProvider } from "../i18n/LocaleProvider";

const meta = { title: "Work surfaces/Splitter", component: Splitter } satisfies Meta<typeof Splitter>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Light: Story = { render: () => <Splitter style={{ height: 320 }}><Splitter.Panel defaultSize="36%">People list</Splitter.Panel><Splitter.Panel>Selected person</Splitter.Panel></Splitter> };
export const Dark: Story = { render: () => <div data-theme="dark" style={{ height: 320 }}><Splitter><Splitter.Panel>People list</Splitter.Panel><Splitter.Panel>Selected person</Splitter.Panel></Splitter></div> };
export const Hindi: Story = { render: () => <LocaleProvider locale="hi"><Splitter style={{ height: 320 }}><Splitter.Panel>लोगों की सूची</Splitter.Panel><Splitter.Panel>चुना हुआ व्यक्ति</Splitter.Panel></Splitter></LocaleProvider> };
