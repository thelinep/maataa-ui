import React from "react";
import type { Meta } from "@storybook/react-vite";
import * as AI from "./ai/components";
import * as Markdown from "./ai/ChatMarkdown";
import * as Actions from "./actions/MenuButton";
import * as Assets from "./data/AssetPreview";
import * as Charts from "./data/chartKit";
import * as Documents from "./data/DocumentList";
import * as Details from "./data/RecordHeader";
import * as Qr from "./data/QrCode";
import * as ScrollTables from "./data/ScrollTable";
import * as Ratings from "./data/StarRating";
import * as Navigation from "./navigation/PageNavigation";
import * as Fields from "./forms/fieldKit";
import * as Selects from "./forms/NativeSelect";
import * as Sliders from "./forms/SliderBanks";
import * as Trust from "./trust/components";
import * as A11y from "./surfaces/AccessibilityTools";
import * as Disclosures from "./surfaces/Disclosure";
import * as Marketing from "./surfaces/Marketing";
import * as StatusScreens from "./surfaces/StatusScreen";
import * as Notifications from "./surfaces/NotificationPanel";
import * as StatusBadges from "./status/StatusBadge";
import * as Timeline from "./data/GanttTimeline";
import * as RenderJobs from "./whiteboard/EditorPanels";
import * as Media from "./data/MediaCapture";
import { darkTheme, highContrastTheme, paperTheme } from "./tokens";
import { ThemeStyle } from "./themes/ThemeStyle";

const meta = { title: "Core/Component coverage" } satisfies Meta;
export default meta;

const noop = () => {};
const render =
  (Component: React.ElementType, props: Record<string, unknown> = {}) =>
  () =>
    React.createElement(Component, props);

export const AnomalyAlerts = {
  render: render(AI.AnomalyAlerts, {
    anomalies: [{ id: "a1", severity: "high", description: "Unusual activity detected" }],
    onDismiss: noop,
  }),
};
export const AssetGrid = {
  render: render(Assets.AssetGrid, {
    assets: [{ id: "asset-1", name: "Storyboard frame", kind: "image", size: 1024 }],
    onOpen: noop,
    selected: [],
  }),
};
export const AuditLogViewer = {
  render: render(Trust.AuditLogViewer, {
    events: [
      {
        id: "event-1",
        timestamp: new Date("2026-12-01T10:00:00Z"),
        action: "Workspace updated",
        status: "success",
      },
    ],
  }),
};
export const ChartFigure = {
  render: render(Charts.ChartFigure, {
    title: "Weekly progress",
    summary: "Completed work increased this week.",
    table: {
      columns: ["Week", "Completed"],
      rows: [
        ["Week 1", 4],
        ["Week 2", 7],
      ],
    },
    children: React.createElement(
      "svg",
      { "aria-hidden": true, width: 240, height: 120 },
      React.createElement("rect", { x: 20, y: 20, width: 160, height: 60, fill: "#146b63" })
    ),
  }),
};
export const CleanDownloadButton = {
  render: render(Documents.CleanDownloadButton, {
    name: "call-sheet.pdf",
    scan: "clean",
    onDownload: noop,
  }),
};
export const CodeBlock = {
  render: render(Markdown.CodeBlock, { code: "const scenes = 12;", lang: "ts" }),
};
export const ComplianceStatusDashboard = { render: render(Trust.ComplianceStatusDashboard, {}) };
export const DetailList = {
  render: render(Details.DetailList, {
    items: [
      { label: "Production", value: "Monsoon Window" },
      { label: "Status", value: "In progress" },
    ],
  }),
};
export const Disclosure = {
  render: render(Disclosures.Disclosure, {
    summary: "Production notes",
    children: React.createElement("p", null, "A short, expandable note."),
  }),
};
export const EmbeddingVisualization = {
  render: render(AI.EmbeddingVisualization, {
    embeddings: [
      { id: "scene-a", x: 0.2, y: 0.35 },
      { id: "scene-b", x: 0.7, y: 0.6 },
    ],
    onNodeClick: noop,
  }),
};
export const FeatureCard = {
  render: render(Marketing.FeatureCard, {
    title: "Collaborative planning",
    description: "Keep the production team aligned.",
  }),
};
export const FieldFrame = {
  render: render(Fields.FieldFrame, {
    label: "Production title",
    hint: "Use the working title.",
    children: ({ id }: { id: string }) =>
      React.createElement("input", { id, defaultValue: "Monsoon Window" }),
  }),
};
export const InfiniteList = {
  render: render(Navigation.InfiniteList, {
    label: "Recent scenes",
    items: [{ id: "scene-1", title: "First light" }],
    total: 1,
    getKey: (item: { id: string }) => item.id,
    renderItem: (item: { title: string }) => item.title,
    onLoadMore: noop,
  }),
};
export const LegendList = {
  render: render(Charts.LegendList, {
    items: [
      { label: "Completed", color: "#146b63" },
      { label: "Planned", color: "#8b8b80" },
    ],
  }),
};
export const MFASetupPanel = { render: render(Trust.MFASetupPanel, { userId: "story-user" }) };
export const MenuPopup = {
  render: render(Actions.MenuPopup, {
    id: "story-menu",
    label: "Scene actions",
    items: [
      { id: "edit", label: "Edit scene", onSelect: noop },
      { id: "archive", label: "Archive", onSelect: noop, disabled: true },
    ],
    onClose: noop,
  }),
};
export const MilestoneMarker = {
  render: render(Timeline.MilestoneMarker, {
    milestone: { id: "m1", name: "Table read", date: new Date("2026-12-15T12:00:00Z") },
  }),
};
export const MLInsightsPanel = {
  render: render(AI.MLInsightsPanel, {
    title: "Schedule insights",
    insights: [{ id: "i1", label: "On-time scenes", value: 0.84 }],
  }),
};
export const ModeSwitch = {
  render: render(A11y.ModeSwitch, {
    label: "Simplified mode",
    description: "Use a reduced set of controls.",
    checked: false,
    onChange: noop,
  }),
};
export const NativeSelect = {
  render: render(Selects.NativeSelect, {
    label: "Production status",
    options: [
      { value: "planned", label: "Planned" },
      { value: "active", label: "Active" },
    ],
    defaultValue: "active",
  }),
};
export const NotFoundScreen = { render: render(StatusScreens.NotFoundScreen, {}) };
export const NotificationDetail = {
  render: render(Notifications.NotificationDetail, {
    item: {
      id: "n1",
      type: "schedule",
      title: "Call sheet updated",
      body: "The 12 December call sheet changed.",
      at: new Date("2026-12-09T08:00:00Z"),
      read: false,
      actor: "Production office",
    },
    onBack: noop,
  }),
};
export const OnboardingCompleteScreen = {
  render: render(StatusScreens.OnboardingCompleteScreen, {}),
};
export const PredictionChart = {
  render: render(AI.PredictionChart, {
    predictions: [6, 8, 9],
    historical: [3, 4, 5],
    confidence: 0.8,
  }),
};
export const PrivacyRequestManager = {
  render: render(Trust.PrivacyRequestManager, { userId: "story-user", onRequestSubmit: noop }),
};
export const QrCode = {
  render: render(Qr.QrCode, {
    value: "https://example.invalid/crew/story",
    label: "Fictional crew profile QR",
  }),
};
export const QuarantinePanel = {
  render: render(Documents.QuarantinePanel, {
    name: "untrusted-document.pdf",
    finding: "Example detection",
    onDelete: noop,
  }),
};
export const RecommendationCards = {
  render: render(AI.RecommendationCards, {
    recommendations: [
      {
        id: "r1",
        title: "Review scene timing",
        description: "Two scenes have overlapping setup windows.",
        score: 0.82,
      },
    ],
    onAccept: noop,
    onDismiss: noop,
  }),
};
export const RecommendationCardsThemeProof = {
  render: () => (
    <div style={{ display: "grid", gap: 20, padding: 20 }}>
      <ThemeStyle theme={paperTheme} selector=".recommendation-theme-light" />
      <ThemeStyle theme={darkTheme} selector=".recommendation-theme-dark" />
      <ThemeStyle theme={highContrastTheme} selector=".recommendation-theme-high-contrast" />
      {[
        ["light", "Light"],
        ["dark", "Dark"],
        ["high-contrast", "High contrast"],
      ].map(([theme, title]) => (
        <section
          key={theme}
          className={`recommendation-theme-${theme}`}
          data-testid={`recommendation-theme-${theme}`}
          style={{ padding: 16, backgroundColor: "var(--maataa-color-background-primary)", color: "var(--maataa-color-text-primary)" }}
        >
          <h2>{title}</h2>
          <AI.RecommendationCards
            recommendations={[{
              id: "r1",
              title: "Review scene timing",
              description: "Two scenes have overlapping setup windows.",
              score: 0.82,
            }]}
            onAccept={noop}
            onDismiss={noop}
          />
        </section>
      ))}
    </div>
  ),
};
export const RenderProgressRow = {
  render: render(RenderJobs.RenderProgressRow, {
    job: {
      id: "job-1",
      name: "Storyboard preview",
      preset: "Preview",
      state: "rendering",
      percent: 48,
      eta: 42,
    },
    onCancel: noop,
  }),
};
export const RoleManagementPanel = {
  render: render(Trust.RoleManagementPanel, { userId: "story-user", currentRoles: ["Producer"] }),
};
export const ScannerFailureNotice = {
  render: render(Documents.ScannerFailureNotice, { name: "script-draft.pdf", onRetry: noop }),
};
export const ScrollTable = {
  render: render(ScrollTables.ScrollTable, {
    label: "Scene schedule",
    children: React.createElement(
      "table",
      null,
      React.createElement("caption", null, "Scene schedule"),
      React.createElement(
        "tbody",
        null,
        React.createElement(
          "tr",
          null,
          React.createElement("th", null, "Scene 1"),
          React.createElement("td", null, "Studio")
        )
      )
    ),
  }),
};
export const ScrollToTop = { render: render(Navigation.ScrollToTop, { threshold: -1 }) };
export const SessionManager = {
  render: render(Trust.SessionManager, {
    sessions: [
      {
        id: "session-1",
        createdAt: new Date("2026-12-09T08:00:00Z"),
        browser: "Storybook preview",
      },
    ],
    onRevoke: noop,
  }),
};
export const SliderBank = {
  render: render(Sliders.SliderBank, {
    legend: "Color balance",
    params: [{ id: "warmth", label: "Warmth", min: -100, max: 100, neutral: 0, unit: "%" }],
    values: { warmth: 12 },
    onChange: noop,
  }),
};
export const StarRating = { render: render(Ratings.StarRating, { value: 4.5, count: 12 }) };
export const StatusBadge = { render: render(StatusBadges.StatusBadge, { state: "ready" }) };
export const VoiceCommandButton = { render: render(Media.VoiceCommandButton, { onCommand: noop }) };

export const EmptyAnomalyAlerts = { render: render(AI.AnomalyAlerts, { anomalies: [] }) };
export const EmptyAssetGrid = { render: render(Assets.AssetGrid, { assets: [], onOpen: noop }) };
export const LoadingAuditLog = {
  render: render(Trust.AuditLogViewer, { events: [], isLoading: true }),
};
export const EmptyMLInsights = { render: render(AI.MLInsightsPanel, { insights: [] }) };
export const DisabledNativeSelect = {
  render: render(Selects.NativeSelect, {
    label: "Production status",
    options: [
      { value: "planned", label: "Planned" },
      { value: "active", label: "Active" },
    ],
    disabled: true,
  }),
};
export const EmptyRecommendationCards = {
  render: render(AI.RecommendationCards, { recommendations: [] }),
};
export const HeldDownload = {
  render: render(Documents.CleanDownloadButton, {
    name: "held-document.pdf",
    scan: "scanning",
    onDownload: noop,
  }),
};
export const ScannerFailure = {
  render: render(Documents.ScannerFailureNotice, {
    name: "held-document.pdf",
    onRetry: noop,
    retrying: false,
  }),
};
export const EmptyDetails = { render: render(Details.DetailList, { items: [] }) };
export const EmptySessions = {
  render: render(Trust.SessionManager, { sessions: [], onRevoke: noop }),
};
