import type { Meta, StoryObj } from "@storybook/react";
import { Alert } from "./Alert";
import { LocaleProvider } from "../i18n/LocaleProvider";

const meta = { title: "Status/Alert", component: Alert } satisfies Meta<typeof Alert>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Tones: Story = { render: () => <div style={{ display: "grid", gap: 12 }}>
  <Alert tone="info" title="Information">A Hindi-ready status message.</Alert>
  <Alert tone="success">Saved.</Alert><Alert tone="warning">Review this item.</Alert>
  <Alert tone="danger" title="Action needed" onDismiss={() => undefined}>The request could not be completed.</Alert>
</div> };
export const Dark: Story = { render: () => <div data-theme="dark" style={{ display: "grid", gap: 12 }}>
  <Alert tone="info">Information</Alert><Alert tone="success">Saved.</Alert>
  <Alert tone="warning">Review this item.</Alert><Alert tone="danger">Action needed.</Alert>
</div> };
export const Hindi: Story = { render: () => <LocaleProvider locale="hi"><Alert tone="info" title="जानकारी">सभी बदलाव सहेजे गए।</Alert></LocaleProvider> };
