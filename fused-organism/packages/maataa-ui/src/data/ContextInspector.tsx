import React, { useId } from "react";
import { Button } from "../primitives/Button";
import { spacingTokens, colorTokens } from "../tokens";
import { FactList, type FactItem } from "./RecordPrimitives";
import { Tabs, type TabItem } from "../navigation/Tabs";

export interface ContextInspectorLink {
  id: string;
  label: React.ReactNode;
  href: string;
}

export interface ContextInspectorProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  title: React.ReactNode;
  status?: React.ReactNode;
  facts?: FactItem[];
  tabs?: TabItem[];
  activeTab?: string;
  onTabChange?: (tabId: string) => void;
  relatedLinks?: ContextInspectorLink[];
  footerActions?: React.ReactNode;
  selectedRecordLabel?: string;
  backLabel?: string;
  onBack?: () => void;
}

/**
 * Reusable, presentation-only selected-record context. Parent layouts own its width and placement;
 * the `data-context-inspector` hook lets responsive hosts present it as a side column or card.
 */
export function ContextInspector({
  title,
  status,
  facts = [],
  tabs,
  activeTab,
  onTabChange,
  relatedLinks = [],
  footerActions,
  selectedRecordLabel = "Selected record",
  backLabel,
  onBack,
  children,
  className,
  style,
  ...props
}: ContextInspectorProps) {
  const id = useId();
  const titleId = `${id}-title`;
  return (
    <aside
      {...props}
      aria-labelledby={titleId}
      className={["maataa-context-inspector", className].filter(Boolean).join(" ")}
      data-context-inspector
      style={{
        minWidth: 0,
        display: "flex",
        flexDirection: "column",
        gap: spacingTokens.md,
        padding: spacingTokens.md,
        border: `1px solid ${colorTokens.border.secondary}`,
        background: colorTokens.background.primary,
        ...style,
      }}
    >
      <header
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(0, 1fr) auto",
          gap: spacingTokens.sm,
        }}
      >
        <div style={{ minWidth: 0 }}>
          <p style={{ margin: 0, color: colorTokens.text.secondary, fontSize: "0.75rem" }}>
            {selectedRecordLabel}
          </p>
          <h2 id={titleId} style={{ margin: `${spacingTokens.xs} 0 0`, overflowWrap: "anywhere" }}>
            {title}
          </h2>
        </div>
        {status && <div>{status}</div>}
        {onBack && backLabel && (
          <div style={{ gridColumn: "1 / -1" }}>
            <Button variant="secondary" size="sm" onClick={onBack} aria-label={backLabel}>
              {backLabel}
            </Button>
          </div>
        )}
      </header>
      {facts.length > 0 && <FactList items={facts} />}
      {tabs && tabs.length > 0 && (
        <Tabs
          aria-label={`${selectedRecordLabel} details`}
          tabs={tabs}
          activeTab={activeTab}
          onChange={onTabChange}
          variant="line"
        />
      )}
      {relatedLinks.length > 0 && (
        <nav aria-label="Related links">
          <ul
            style={{
              display: "grid",
              gap: spacingTokens.xs,
              margin: 0,
              padding: 0,
              listStyle: "none",
            }}
          >
            {relatedLinks.map((link) => (
              <li key={link.id}>
                <a href={link.href}>{link.label}</a>
              </li>
            ))}
          </ul>
        </nav>
      )}
      {children}
      {footerActions && (
        <footer style={{ display: "flex", flexWrap: "wrap", gap: spacingTokens.sm }}>
          {footerActions}
        </footer>
      )}
    </aside>
  );
}
