import { useState } from "react";
import type { CSSProperties } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ThemeStyle } from "./ThemeStyle";
import {
  filmOsSpacingTokens,
  filmOsTypographyTokens,
  paperTheme,
  tlpsV2BrandTokens,
  tlpsV2Theme,
} from "../tokens";
import { Badge, Button, Card, Input } from "../primitives";
import { Checkbox } from "../forms/Checkbox";
import { Toggle } from "../forms/Toggle";
import { ValidationMessage } from "../forms/ValidationMessage";
import { MetricCard } from "../data/MetricCard";
import { BarChart } from "../data/BarChart";
import { SegmentedTabs } from "../navigation/TabVariants";
import { CountBadge, PriorityBadge } from "../status/Indicators";
import { IconButton } from "../actions/IconButton";

const meta = {
  title: "Themes/ThemeStyle",
  component: ThemeStyle,
  tags: ["autodocs"],
} satisfies Meta<typeof ThemeStyle>;

export default meta;
type Story = StoryObj<typeof meta>;

function Sample({ title }: { title: string }) {
  const [agree, setAgree] = useState(true);
  const [notify, setNotify] = useState(false);
  const [tab, setTab] = useState("crew");
  return (
    <div
      style={{
        display: "grid",
        gap: 16,
        padding: 20,
        background: "var(--maataa-color-background-primary, #FBFAF7)",
      }}
    >
      <header style={{ display: "grid", gap: 8 }}>
        <h3
          style={{ margin: 0, fontFamily: "var(--maataa-font-base)", color: tlpsV2BrandTokens.ink }}
        >
          {title}
        </h3>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(6, minmax(0, 1fr))", gap: 8 }}>
          {[
            ["Blue", tlpsV2BrandTokens.action],
            ["Navy", tlpsV2BrandTokens.brand],
            ["Active", tlpsV2BrandTokens.active],
            ["Hero", tlpsV2BrandTokens.hero],
            ["Ink", tlpsV2BrandTokens.ink],
            ["Line", tlpsV2BrandTokens.line],
          ].map(([label, color]) => (
            <div
              key={label}
              style={{ display: "grid", gap: 4, fontSize: 11, color: tlpsV2BrandTokens.muted }}
            >
              <span
                style={{
                  height: 28,
                  borderRadius: 8,
                  background: color,
                  border: `1px solid ${tlpsV2BrandTokens.line}`,
                }}
              />
              <span>{label}</span>
            </div>
          ))}
        </div>
      </header>
      <SegmentedTabs
        label="Project sections"
        value={tab}
        onChange={setTab}
        tabs={[
          { id: "crew", label: "Crew", content: null },
          { id: "budget", label: "Budget", content: null },
          { id: "schedule", label: "Schedule", content: null },
        ]}
      />
      <Card title="Next shoot day" subtitle="Sat 22 Nov · Kabir Nagar">
        <div style={{ display: "grid", gap: 12 }}>
          <Input label="Call time" defaultValue="06:30" />
          <Checkbox checked={agree} onChange={setAgree} label="Send call sheet to crew" />
          <Toggle checked={notify} onChange={setNotify} label="Notify by SMS" />
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            <Badge variant="success">Confirmed</Badge>
            <Badge variant="warning">Draft</Badge>
            <Badge variant="error">Blocked</Badge>
            <PriorityBadge priority="high" />
            <span>
              Messages <CountBadge count={3} noun="unread messages" />
            </span>
          </div>
          <ValidationMessage type="error">Location permit is missing.</ValidationMessage>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <Button>Publish call sheet</Button>
            <Button variant="secondary">Save draft</Button>
            <IconButton icon="⋯" aria-label="More call sheet actions" />
          </div>
        </div>
      </Card>
      <MetricCard
        label="Budget spent"
        value={412000}
        valuePrefix="₹"
        delta={-4.2}
        deltaPeriod="vs plan"
      />
      <BarChart
        title="Spend by department"
        unit="₹ L"
        categories={["Camera", "Art", "Sound", "Locations"]}
        series={[{ label: "Spend", data: [1.2, 1.8, 0.9, 1.5], color: "#1A47D1" }]}
      />
    </div>
  );
}

export const PaperDefault: Story = {
  args: { theme: paperTheme },
  render: () => <Sample title="Default (paper)" />,
};

export const TlpsV2: Story = {
  args: { theme: tlpsV2Theme },
  render: () => (
    <>
      <ThemeStyle theme={tlpsV2Theme} selector=".tlps-v2-sample" />
      <div className="tlps-v2-sample">
        <Sample title="TLPS v2 theme" />
      </div>
    </>
  ),
};

export const FilmOsKit: Story = {
  args: { theme: tlpsV2Theme },
  render: () => (
    <>
      <ThemeStyle theme={tlpsV2Theme} />
      <main
        className="film-os-kit"
        style={{
          width: 900,
          height: 844,
          boxSizing: "border-box",
          padding: 40,
          display: "flex",
          flexDirection: "column",
          gap: 28,
          background: tlpsV2BrandTokens.page,
          color: tlpsV2BrandTokens.ink,
          fontFamily: "var(--maataa-font-base)",
        }}
      >
        <header style={{ display: "grid", gap: 8 }}>
          <h1 style={{ margin: 0, fontSize: 28, fontWeight: 800, letterSpacing: "-0.02em" }}>
            Shell kit
          </h1>
          <p
            style={{
              margin: 0,
              fontSize: 14,
              color: tlpsV2BrandTokens.muted,
            }}
          >
            One palette, three button styles, one radius scale. Everything in the shell uses only
            these.
          </p>
        </header>
        <section aria-label="Film OS colors and status">
          <h2 style={kitSectionTitle}>COLOUR</h2>
          <div
            style={{ display: "grid", gridTemplateColumns: "repeat(6, minmax(0, 1fr))", gap: 12 }}
          >
            {[
              ["Blue", tlpsV2BrandTokens.action],
              ["Navy", tlpsV2BrandTokens.brand],
              ["Blue tint", tlpsV2BrandTokens.active],
              ["Ink", tlpsV2BrandTokens.ink],
              ["Muted", tlpsV2BrandTokens.muted],
              ["Line", tlpsV2BrandTokens.line],
            ].map(([label, color]) => (
              <div
                key={label}
                style={{ display: "flex", flexDirection: "column", gap: 8, fontSize: 12 }}
              >
                <span
                  style={{
                    height: 48,
                    border: `1px solid ${tlpsV2BrandTokens.line}`,
                    borderRadius: 8,
                    background: color,
                  }}
                />
                <strong>{label}</strong>
                <span style={{ color: tlpsV2BrandTokens.muted }}>{color}</span>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12 }}>
            <Badge variant="success" size="sm">
              Locked / done
            </Badge>
            <Badge variant="warning" size="sm">
              Draft / waiting
            </Badge>
            <Badge variant="error" size="sm">
              Blocked / due
            </Badge>
            <Badge variant="info" size="sm">
              Info / INT
            </Badge>
            <Badge variant="default" size="sm">
              Neutral
            </Badge>
          </div>
        </section>
        <section>
          <h2 style={kitSectionTitle}>BUTTONS — ONLY THREE</h2>
          <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
            <Button size="sm">Primary · one per page</Button>
            <Button size="sm" variant="secondary">
              Secondary
            </Button>
            <Button size="sm" variant="ghost">
              Ghost
            </Button>
            <IconButton icon="⋯" aria-label="More actions, 36px visual in a 44px target" />
            <span style={{ ...filmOsTypographyTokens.body, color: tlpsV2BrandTokens.muted }}>
              Icon buttons: 36 px visual, 44 px touch area
            </span>
          </div>
        </section>
        <section
          style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 20 }}
        >
          <div>
            <h2 style={kitSectionTitle}>TYPE · INTER</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <span style={{ fontSize: 28, fontWeight: 800, letterSpacing: "-0.02em" }}>
                Empty-state title 28/800
              </span>
              <span style={{ fontSize: 24, fontWeight: 700, letterSpacing: "-0.02em" }}>
                Page title 24/700
              </span>
              <span style={{ fontSize: 17, fontWeight: 700 }}>Panel title 17/700</span>
              <span style={{ fontSize: 14 }}>Body and table 14/400</span>
              <span style={{ fontSize: 12, fontWeight: 600, color: tlpsV2BrandTokens.muted }}>
                LABEL 12/600
              </span>
            </div>
          </div>
          <div>
            <h2 style={kitSectionTitle}>SHAPE AND SPACE</h2>
            <ul
              style={{
                margin: 0,
                paddingLeft: 16,
                fontSize: 14,
                lineHeight: "24px",
                color: tlpsV2Theme.colors.text.secondary,
              }}
            >
              <li>Radius 8 controls · 10 cards · 50% avatars</li>
              <li>
                Spacing on a 4px grid:{" "}
                {Object.values(filmOsSpacingTokens)
                  .map((value) => value.replace("px", ""))
                  .join(" · ")}
              </li>
              <li>Hairline borders, no heavy black outlines</li>
              <li>Top bar 48px · page bar 44px · rail 240px or 64px</li>
              <li>Page title 20px / 700 · one status chip · compact action row</li>
              <li>Helper panel 340px; desktop content shifts to make room</li>
            </ul>
          </div>
        </section>
        <section>
          <h2 style={kitSectionTitle}>SHELL RULES</h2>
          <ul
            style={{
              margin: 0,
              paddingLeft: 16,
              fontSize: 14,
              lineHeight: "24px",
              color: "#2B3350",
            }}
          >
            <li>Top bar right side: Ask TLPS, notifications, helper, account.</li>
            <li>
              Mobile top bar: menu, production, search, account. Alerts live in the bottom bar.
            </li>
            <li>Page bar: one 44px row with a 20px / 700 title, one status chip and actions.</li>
            <li>Breadcrumb and context appear in the title tooltip and accessible description.</li>
            <li>Grouped navigation opens only the group containing the current page.</li>
            <li>Empty pages explain the next step and offer one primary action.</li>
          </ul>
        </section>
      </main>
    </>
  ),
};

const kitSectionTitle: CSSProperties = {
  margin: "0 0 12px",
  fontSize: 12,
  fontWeight: 700,
  color: "#4A5168",
  letterSpacing: ".04em",
};

export const SideBySide: Story = {
  args: { theme: tlpsV2Theme },
  render: () => (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
      <Sample title="Default (paper)" />
      <>
        <ThemeStyle theme={tlpsV2Theme} selector=".tlps-v2-side" />
        <div className="tlps-v2-side">
          <Sample title="TLPS v2 theme" />
        </div>
      </>
    </div>
  ),
};
