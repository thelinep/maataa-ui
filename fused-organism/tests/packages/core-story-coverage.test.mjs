import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

const storyPath = path.resolve(
  import.meta.dirname,
  "../../packages/maataa-ui/src/CoreComponentCoverage.stories.tsx",
);
const storySource = fs.readFileSync(storyPath, "utf8");

test("previously unstoried core components have a Storybook entry", () => {
  const components = [
    "AnomalyAlerts",
    "AssetGrid",
    "AuditLogViewer",
    "ChartFigure",
    "CleanDownloadButton",
    "CodeBlock",
    "ComplianceStatusDashboard",
    "DetailList",
    "Disclosure",
    "EmbeddingVisualization",
    "FeatureCard",
    "FieldFrame",
    "InfiniteList",
    "LegendList",
    "MFASetupPanel",
    "MenuPopup",
    "MilestoneMarker",
    "MLInsightsPanel",
    "ModeSwitch",
    "NativeSelect",
    "NotFoundScreen",
    "NotificationDetail",
    "OnboardingCompleteScreen",
    "PredictionChart",
    "PrivacyRequestManager",
    "QrCode",
    "QuarantinePanel",
    "RecommendationCards",
    "RenderProgressRow",
    "RoleManagementPanel",
    "ScannerFailureNotice",
    "ScrollTable",
    "ScrollToTop",
    "SessionManager",
    "SliderBank",
    "StarRating",
    "StatusBadge",
    "VoiceCommandButton",
  ];

  for (const component of components) {
    assert.match(
      storySource,
      new RegExp(`export const ${component}\\s*=`),
      `${component} is missing its coverage story`,
    );
  }
});
