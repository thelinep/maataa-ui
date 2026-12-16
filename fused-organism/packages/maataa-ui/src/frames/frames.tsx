"use client";

import { useId, type ReactNode } from "react";
import { Avatar, initialsOf } from "../data/Avatar";
import { FactList, Pill } from "../data/RecordPrimitives";
import { ContextInspector } from "../data/ContextInspector";
import { DataTable } from "../data/DataTable";
import { EmptyState } from "../data/EmptyState";
import { NativeSelect } from "../forms/NativeSelect";
import { Card } from "../primitives/Card";

/*
 * Composable work-surface primitives shared across products. Product-visible strings are caller supplied.
 */

export type Tone = "neutral" | "info" | "success" | "warning" | "danger" | "accent";

export { Avatar, initialsOf, FactList, Pill, Card };

export type Crumb = { label: string; href?: string };

export function FrameHeader({
  eyebrow,
  title,
  lead,
  meta,
  actions,
  chips,
  crumbs,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  lead?: ReactNode;
  meta?: ReactNode[];
  actions?: ReactNode;
  chips?: ReactNode;
  crumbs?: Crumb[];
}) {
  return (
    <header className="frame-header">
      <div className="frame-header-text">
        {crumbs && crumbs.length > 0 && (
          <nav className="frame-crumbs" aria-label="Breadcrumb">
            <ol>
              {crumbs.map((crumb, index) => (
                <li key={`${crumb.label}-${index}`}>
                  {crumb.href ? (
                    <a href={crumb.href}>{crumb.label}</a>
                  ) : (
                    <span aria-current="page">{crumb.label}</span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        )}
        {eyebrow && <p className="frame-eyebrow">{eyebrow}</p>}
        <div className="frame-title-row">
          <p className="frame-title" role="presentation">
            {title}
          </p>
          {chips}
        </div>
        {meta && meta.filter(Boolean).length > 0 && (
          <p className="frame-meta">
            {meta.filter(Boolean).map((item, index) => (
              <span key={index}>{item}</span>
            ))}
          </p>
        )}
        {lead && <p className="frame-lead">{lead}</p>}
      </div>
      {actions && <div className="frame-actions">{actions}</div>}
    </header>
  );
}

export type FrameTab = { id: string; label: ReactNode; count?: number };

/** Underline tabs with counts. Each tab is a button that filters the frame below it. */
export function FrameTabs({
  tabs,
  active,
  onChange,
  label,
}: {
  tabs: FrameTab[];
  active: string;
  onChange: (id: string) => void;
  label: string;
}) {
  return (
    <div className="frame-tabs" role="group" aria-label={label}>
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          className="frame-tab"
          aria-pressed={tab.id === active}
          onClick={() => onChange(tab.id)}
        >
          <span>{tab.label}</span>
          {tab.count !== undefined && <span className="frame-tab-count">{tab.count}</span>}
        </button>
      ))}
    </div>
  );
}

export function FrameToolbar({
  children,
  trailing,
}: {
  children: ReactNode;
  trailing?: ReactNode;
}) {
  return (
    <div className="frame-toolbar">
      <div className="frame-toolbar-main">{children}</div>
      {trailing && <div className="frame-toolbar-trailing">{trailing}</div>}
    </div>
  );
}

export function SearchField({
  label,
  placeholder,
  value,
  onChange,
}: {
  label: string;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const id = useId();
  return (
    <div className="frame-search">
      <label className="sr-only" htmlFor={id}>
        {label}
      </label>
      <svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16">
        <circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
        <path d="m16 16 4.5 4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
      <input
        id={id}
        type="search"
        value={value}
        placeholder={placeholder ?? label}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

export function FilterSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: Array<{ value: string; label: string }>;
  onChange: (value: string) => void;
}) {
  const id = useId();
  return (
    <NativeSelect
      className="frame-filter"
      id={id}
      label={label}
      options={options}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}

export type Column<T> = {
  key: string;
  header: ReactNode;
  render: (row: T) => ReactNode;
  align?: "start" | "end" | "center";
};

/** A data table. Selecting a row is a real button in the first cell, so it works by keyboard. */
export function FrameTable<T extends object>({
  caption,
  columns,
  rows,
  rowKey,
  selectedKey,
  onSelect,
  selectLabel,
  empty,
  rowAttributes,
  className = "",
}: {
  className?: string;
  caption: string;
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  selectedKey?: string | null;
  onSelect?: (key: string) => void;
  selectLabel?: (row: T) => string;
  empty?: ReactNode;
  rowAttributes?: (row: T) => Record<string, string>;
}) {
  return (
    <DataTable<T>
      className={`frame-table ${className}`.trim()}
      caption={caption}
      columns={columns.map((column) => ({
        key: column.key,
        header: column.header,
        align: column.align === "end" ? "right" : column.align === "center" ? "center" : "left",
        render: (_value, row) => column.render(row),
      }))}
      data={rows}
      getRowKey={(row) => rowKey(row)}
      emptyState={empty ?? <EmptyState title="No records" />}
      onRowClick={onSelect ? (row) => onSelect(rowKey(row)) : undefined}
      getRowLabel={selectLabel}
      selectedRowKey={selectedKey}
      rowAttributes={rowAttributes}
    />
  );
}

export function FrameFooter({ children, trailing }: { children: ReactNode; trailing?: ReactNode }) {
  return (
    <div className="frame-footer">
      <div className="frame-footer-stats">{children}</div>
      {trailing}
    </div>
  );
}

/** Right-hand record panel; holds the selected record's facts and its actions at the bottom. */
export function Inspector({
  label,
  header,
  children,
  footer,
}: {
  label: string;
  header?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <ContextInspector
      className="frame-inspector"
      title={label}
      selectedRecordLabel="Selected record"
      footerActions={footer}
    >
      {header && <div className="frame-inspector-head">{header}</div>}
      <div className="frame-inspector-body">{children}</div>
    </ContextInspector>
  );
}

export function Progress({ value, label }: { value: number; label: string }) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <progress className="frame-progress" max={100} value={clamped} aria-label={label}>
      {clamped}%
    </progress>
  );
}

export type Step = {
  id: string;
  label: ReactNode;
  detail?: ReactNode;
  state: "done" | "current" | "todo";
};

export function Stepper({ steps, label }: { steps: Step[]; label: string }) {
  return (
    <ol className="frame-stepper" aria-label={label}>
      {steps.map((step) => (
        <li key={step.id} data-state={step.state}>
          <span className="frame-step-mark" aria-hidden="true">
            {step.state === "done" ? "✓" : ""}
          </span>
          <span className="frame-step-text">
            <strong>{step.label}</strong>
            {step.detail && <small>{step.detail}</small>}
          </span>
        </li>
      ))}
    </ol>
  );
}
