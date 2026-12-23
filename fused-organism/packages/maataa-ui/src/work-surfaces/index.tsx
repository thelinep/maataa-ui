import React, { useId, useState, useSyncExternalStore } from "react";
import { Button } from "../primitives/Button";
import { colorTokens, spacingTokens } from "../tokens";
export { Splitter, SplitterPanel, type SplitterProps, type SplitterPanelProps, type SplitterOrientation } from "./Splitter";

const NARROW_QUERY = "(max-width: 1099px)";

function subscribeToViewport(onChange: () => void) {
  if (typeof window === "undefined" || !window.matchMedia) return () => undefined;
  const query = window.matchMedia(NARROW_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function getNarrowSnapshot() {
  return typeof window !== "undefined" && typeof window.matchMedia === "function"
    ? window.matchMedia(NARROW_QUERY).matches
    : false;
}

function useNarrowViewport() {
  return useSyncExternalStore(subscribeToViewport, getNarrowSnapshot, () => false);
}

const frameStyle: React.CSSProperties = {
  display: "grid",
  minWidth: 0,
  gap: spacingTokens.md,
  alignItems: "start",
};

const panelStyle: React.CSSProperties = {
  minWidth: 0,
  padding: spacingTokens.md,
  border: `1px solid ${colorTokens.border.primary}`,
  background: colorTokens.background.primary,
};

const visuallyHiddenStyle: React.CSSProperties = {
  position: "absolute",
  width: "1px",
  height: "1px",
  padding: 0,
  margin: "-1px",
  overflow: "hidden",
  clip: "rect(0, 0, 0, 0)",
  whiteSpace: "nowrap",
  border: 0,
};

export interface ListInspectorTemplateProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "title"
> {
  list: React.ReactNode;
  inspector: React.ReactNode;
  listTitle: React.ReactNode;
  inspectorTitle: React.ReactNode;
  listLabel: string;
  inspectorLabel: string;
  openInspectorLabel: string;
  backLabel: string;
  /** Hide the default narrow-screen open-inspector action when list rows open details directly. */
  showOpenInspectorButton?: boolean;
  /** Pass true after the parent selects a record to show its details on narrow screens. */
  mobileDetailOpen?: boolean;
  onMobileDetailOpenChange?: (open: boolean) => void;
}

/** Responsive list and selected-record surface. It owns presentation only, never data or access policy. */
export function ListInspectorTemplate({
  list,
  inspector,
  listTitle,
  inspectorTitle,
  listLabel,
  inspectorLabel,
  openInspectorLabel,
  backLabel,
  showOpenInspectorButton = true,
  mobileDetailOpen,
  onMobileDetailOpenChange,
  className,
  style,
  ...props
}: ListInspectorTemplateProps) {
  const narrow = useNarrowViewport();
  const inspectorHeadingId = `${useId()}-inspector-title`;
  const inspectorLabelId = `${useId()}-inspector-label`;
  const [localOpen, setLocalOpen] = useState(false);
  const detailOpen = mobileDetailOpen ?? localOpen;
  const setDetailOpen = (open: boolean) => {
    setLocalOpen(open);
    onMobileDetailOpenChange?.(open);
  };

  return (
    <div
      {...props}
      className={className}
      data-work-surface="list-inspector"
      style={{
        ...frameStyle,
        gridTemplateColumns: narrow ? "minmax(0, 1fr)" : "minmax(0, 1fr) minmax(280px, 340px)",
        ...style,
      }}
    >
      {(!narrow || !detailOpen) && (
        <section aria-label={listLabel} style={{ ...panelStyle, width: "100%" }}>
          <h2>{listTitle}</h2>
          {list}
          {narrow && !detailOpen && showOpenInspectorButton && (
            <Button variant="secondary" type="button" onClick={() => setDetailOpen(true)}>
              {openInspectorLabel}
            </Button>
          )}
        </section>
      )}
      {(!narrow || detailOpen) && (
        <section
          aria-labelledby={`${inspectorLabelId} ${inspectorHeadingId}`}
          style={{ ...panelStyle, width: "100%" }}
        >
          {narrow && (
            <Button variant="secondary" type="button" onClick={() => setDetailOpen(false)}>
              {backLabel}
            </Button>
          )}
          <span id={inspectorLabelId} style={visuallyHiddenStyle}>
            {inspectorLabel}
          </span>
          <h2 id={inspectorHeadingId}>{inspectorTitle}</h2>
          {inspector}
        </section>
      )}
    </div>
  );
}

export interface DocumentTemplateProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  document: React.ReactNode;
  inspector?: React.ReactNode;
  title: React.ReactNode;
  inspectorTitle?: React.ReactNode;
  documentLabel: string;
  inspectorLabel: string;
  inspectorToggleLabel: string;
  closeInspectorLabel: string;
  actions?: React.ReactNode;
  /** A parent can open the context panel when a document selection changes. */
  mobileInspectorOpen?: boolean;
  onMobileInspectorOpenChange?: (open: boolean) => void;
  /** Remove the document panel frame on narrow screens when the document itself is the canvas. */
  mobileEdgeToEdge?: boolean;
  /** Hide the template title on narrow screens when the app page bar already names the document. */
  mobileHideDocumentHeader?: boolean;
}

/** Document-first work surface with an optional, closable context panel. */
export function DocumentTemplate({
  document,
  inspector,
  title,
  inspectorTitle,
  documentLabel,
  inspectorLabel,
  inspectorToggleLabel,
  closeInspectorLabel,
  actions,
  mobileInspectorOpen,
  onMobileInspectorOpenChange,
  mobileEdgeToEdge = false,
  mobileHideDocumentHeader = false,
  className,
  style,
  ...props
}: DocumentTemplateProps) {
  const narrow = useNarrowViewport();
  const edgeToEdge = narrow && mobileEdgeToEdge;
  const inspectorHeadingId = `${useId()}-inspector-title`;
  const inspectorLabelId = `${useId()}-inspector-label`;
  const [localInspectorOpen, setLocalInspectorOpen] = useState(false);
  const inspectorOpen = mobileInspectorOpen ?? localInspectorOpen;
  const setInspectorOpen = (open: boolean) => {
    setLocalInspectorOpen(open);
    onMobileInspectorOpenChange?.(open);
  };

  return (
    <div
      {...props}
      className={className}
      data-work-surface="document"
      data-mobile-edge-to-edge={edgeToEdge ? "true" : undefined}
      style={{
        ...frameStyle,
        gap: edgeToEdge ? 0 : frameStyle.gap,
        gridTemplateColumns:
          narrow || !inspector ? "minmax(0, 1fr)" : "minmax(0, 1fr) minmax(280px, 340px)",
        ...style,
      }}
    >
      <section
        aria-label={documentLabel}
        data-mobile-edge-to-edge={edgeToEdge ? "true" : undefined}
        style={{
          ...panelStyle,
          ...(edgeToEdge ? { padding: 0, border: 0, background: "transparent" } : {}),
          width: "100%",
        }}
      >
        <header
          data-mobile-hidden={narrow && mobileHideDocumentHeader ? "true" : undefined}
          style={{
            display: narrow && mobileHideDocumentHeader ? "none" : "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: spacingTokens.md,
            flexWrap: "wrap",
          }}
        >
          <h2>{title}</h2>
          <div style={{ display: "flex", gap: spacingTokens.sm, flexWrap: "wrap" }}>
            {actions}
            {narrow && inspector && (
              <Button
                variant="secondary"
                type="button"
                onClick={() => setInspectorOpen(!inspectorOpen)}
              >
                {inspectorOpen ? closeInspectorLabel : inspectorToggleLabel}
              </Button>
            )}
          </div>
        </header>
        {document}
      </section>
      {inspector && (!narrow || inspectorOpen) && (
        <aside
          aria-labelledby={`${inspectorLabelId} ${inspectorHeadingId}`}
          style={{ ...panelStyle, width: "100%" }}
        >
          <span id={inspectorLabelId} style={visuallyHiddenStyle}>
            {inspectorLabel}
          </span>
          <h2 id={inspectorHeadingId}>{inspectorTitle ?? inspectorLabel}</h2>
          {inspector}
        </aside>
      )}
    </div>
  );
}

export interface BoardTimelineTemplateProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "title"
> {
  board: React.ReactNode;
  inspector: React.ReactNode;
  title: React.ReactNode;
  inspectorTitle: React.ReactNode;
  boardLabel: string;
  inspectorLabel: string;
  inspectorToggleLabel: string;
  closeInspectorLabel: string;
  actions?: React.ReactNode;
}

/** Board/timeline-first surface. On narrow screens the canvas stays primary and details are toggled. */
export function BoardTimelineTemplate({
  board,
  inspector,
  title,
  inspectorTitle,
  boardLabel,
  inspectorLabel,
  inspectorToggleLabel,
  closeInspectorLabel,
  actions,
  className,
  style,
  ...props
}: BoardTimelineTemplateProps) {
  const narrow = useNarrowViewport();
  const inspectorHeadingId = `${useId()}-inspector-title`;
  const inspectorLabelId = `${useId()}-inspector-label`;
  const [inspectorOpen, setInspectorOpen] = useState(false);

  return (
    <div
      {...props}
      className={className}
      data-work-surface="board-timeline"
      style={{
        ...frameStyle,
        gridTemplateColumns: narrow ? "minmax(0, 1fr)" : "minmax(0, 1fr) minmax(280px, 340px)",
        ...style,
      }}
    >
      <section aria-label={boardLabel} style={{ ...panelStyle, width: "100%" }}>
        <header
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: spacingTokens.md,
            flexWrap: "wrap",
          }}
        >
          <h2>{title}</h2>
          <div style={{ display: "flex", gap: spacingTokens.sm, flexWrap: "wrap" }}>
            {actions}
            {narrow && (
              <Button
                variant="secondary"
                type="button"
                onClick={() => setInspectorOpen((open) => !open)}
              >
                {inspectorOpen ? closeInspectorLabel : inspectorToggleLabel}
              </Button>
            )}
          </div>
        </header>
        {board}
      </section>
      {(!narrow || inspectorOpen) && (
        <aside
          aria-labelledby={
            inspectorTitle ? `${inspectorLabelId} ${inspectorHeadingId}` : inspectorHeadingId
          }
          style={{ ...panelStyle, width: "100%" }}
        >
          {inspectorTitle && (
            <span id={inspectorLabelId} style={visuallyHiddenStyle}>
              {inspectorLabel}
            </span>
          )}
          <h2 id={inspectorHeadingId}>{inspectorTitle}</h2>
          {inspector}
        </aside>
      )}
    </div>
  );
}
