/**
 * @maataa/ui/trust/components
 * Display components for trust and compliance data supplied by an application.
 */

import { useT } from "../i18n/LocaleProvider";
import React from "react";
import { colorTokens } from "../tokens";
import type { DataPrivacyRequest } from "./types";

// =============================================================================
// Component Props Types
// =============================================================================

export interface RoleManagementPanelProps {
  userId: string;
  currentRoles: string[];
}

export interface MFASetupPanelProps {
  userId: string;
}

export interface AuditLogViewerProps {
  events: Array<{ id: string; timestamp: Date; action: string; status: string }>;
  isLoading?: boolean;
  error?: string;
}

export interface ComplianceStatusDashboardProps {
  frameworks?: string[];
  statuses?: Record<string, "reported-compliant" | "attention-needed" | "unknown">;
  compact?: boolean;
}

export interface PrivacyRequestManagerProps {
  userId: string;
  requests?: DataPrivacyRequest[];
  onRequestSubmit?: (type: string) => void;
  onRequestAction?: (requestId: string, action: "open") => void;
}

export interface SessionManagerProps {
  sessions: Array<{ id: string; createdAt: Date; browser: string }>;
  onRevoke?: (sessionId: string) => void;
}

// =============================================================================
// Components
// =============================================================================

/**
 * RoleManagementPanel
 * Manage user roles and permissions
 */
export const RoleManagementPanel: React.FC<RoleManagementPanelProps> = ({
  userId,
  currentRoles,
}) => {
  const t = useT();
  return (
    <div
      style={{
        padding: "16px",
        border: `1px solid ${colorTokens.border.primary}`,
        borderRadius: "8px",
      }}
    >
      <h3>{t("Role Management")}</h3>
      <p>{t("User: {userId}", { userId })}</p>
      <div>
        <strong>{t("Current Roles:")}</strong>
        <ul>
          {currentRoles.map((role) => (
            <li key={role}>{role}</li>
          ))}
        </ul>
      </div>
      <p style={{ fontSize: "12px", color: colorTokens.text.secondary }}>
        {t("Display only. Connect an authoritative identity service before enabling role changes.")}
      </p>
    </div>
  );
};

/**
 * MFASetupPanel
 * Configure multi-factor authentication
 */
export const MFASetupPanel: React.FC<MFASetupPanelProps> = ({ userId }) => {
  const t = useT();
  return (
    <div
      style={{
        padding: "16px",
        border: `1px solid ${colorTokens.border.primary}`,
        borderRadius: "8px",
      }}
    >
      <h3>{t("MFA Setup")}</h3>
      <p>{t("User: {userId}", { userId })}</p>
      <p>
        Authentication setup is not connected. Use your organization’s identity provider to
        configure MFA.
      </p>
    </div>
  );
};

/**
 * AuditLogViewer
 * Display and filter audit events
 */
export const AuditLogViewer: React.FC<AuditLogViewerProps> = ({ events, isLoading, error }) => {
  const t = useT();
  if (isLoading) {
    return <div style={{ padding: "16px" }}>{t("Loading events...")}</div>;
  }

  if (error) {
    return (
      <div
        style={{
          padding: "16px",
          backgroundColor: colorTokens.semantic.error.bg,
          border: `1px solid ${colorTokens.semantic.error.text}`,
          borderRadius: "4px",
        }}
      >
        Error: {error}
      </div>
    );
  }

  return (
    <div
      style={{
        padding: "16px",
        border: `1px solid ${colorTokens.border.primary}`,
        borderRadius: "8px",
      }}
    >
      <h3>{t("Audit Log")}</h3>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12px" }}>
        <thead>
          <tr style={{ borderBottom: `2px solid ${colorTokens.border.primary}` }}>
            <th style={{ padding: "8px", textAlign: "left" }}>{t("Timestamp")}</th>
            <th style={{ padding: "8px", textAlign: "left" }}>{t("Action")}</th>
            <th style={{ padding: "8px", textAlign: "left" }}>{t("Status")}</th>
          </tr>
        </thead>
        <tbody>
          {events.slice(0, 10).map((event) => (
            <tr
              key={event.id}
              style={{ borderBottom: `1px solid ${colorTokens.border.secondary}` }}
            >
              <td style={{ padding: "8px" }}>{event.timestamp.toLocaleString()}</td>
              <td style={{ padding: "8px" }}>{event.action}</td>
              <td
                style={{
                  padding: "8px",
                  color:
                    event.status === "success"
                      ? colorTokens.semantic.success.text
                      : colorTokens.semantic.error.text,
                }}
              >
                {event.status}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p style={{ fontSize: "12px", color: colorTokens.text.tertiary, marginTop: "8px" }}>
        {t("Showing 10 of {count} events", { count: events.length })}
      </p>
    </div>
  );
};

/**
 * ComplianceStatusDashboard
 * Display compliance status across frameworks
 */
export const ComplianceStatusDashboard: React.FC<ComplianceStatusDashboardProps> = ({
  frameworks = ["GDPR", "HIPAA", "SOC2"],
  statuses = {},
  compact,
}) => {
  const t = useT();
  return (
    <div
      style={{
        padding: "16px",
        border: `1px solid ${colorTokens.border.primary}`,
        borderRadius: "8px",
      }}
    >
      <h3>{t("Compliance Status")}</h3>
      {frameworks.map((framework) => {
        const status = statuses[framework] ?? "unknown";
        const label =
          status === "reported-compliant"
            ? "Reported compliant"
            : status === "attention-needed"
              ? t("Attention needed")
              : t("Not connected");
        return (
          <div
            key={framework}
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              paddingBottom: "8px",
              marginBottom: "8px",
              borderBottom: `1px solid ${colorTokens.border.secondary}`,
            }}
          >
            <span>{framework}</span>
            <span
              role="status"
              aria-label={`${framework}: ${label}`}
              style={{
                fontSize: "12px",
                color:
                  status === "reported-compliant"
                    ? colorTokens.semantic.success.text
                    : status === "attention-needed"
                      ? colorTokens.semantic.error.text
                      : colorTokens.text.secondary,
              }}
            >
              {label}
            </span>
          </div>
        );
      })}
      {!compact && (
        <p style={{ fontSize: "12px", color: colorTokens.text.secondary }}>
          Statuses are supplied by your application; this display does not certify compliance.
        </p>
      )}
    </div>
  );
};

/**
 * PrivacyRequestManager
 * Handle GDPR and privacy requests
 */
export const PrivacyRequestManager: React.FC<PrivacyRequestManagerProps> = ({
  userId,
  requests = [],
  onRequestSubmit,
  onRequestAction,
}) => {
  const t = useT();
  return (
    <section
      style={{
        padding: "16px",
        border: `1px solid ${colorTokens.border.primary}`,
        borderRadius: "8px",
      }}
    >
      <h3>{t("Privacy Requests")}</h3>
      <p>{t("User: {userId}", { userId })}</p>
      <div
        aria-label={t("Privacy request actions")}
        style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}
      >
        {(["access", "deletion", "portability"] as const).map((type) => (
          <button key={type} type="button" onClick={() => onRequestSubmit?.(type)}>
            {t(type === "deletion" ? "Deletion" : type === "access" ? "Access" : "Portability")}
          </button>
        ))}
      </div>
      {requests.length === 0 ? (
        <p role="status" style={{ color: colorTokens.text.secondary }}>
          {t("No privacy requests yet")}
        </p>
      ) : (
        <div style={{ overflowX: "auto", marginTop: "12px" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <th scope="col">{t("Type")}</th>
                <th scope="col">{t("Status")}</th>
                <th scope="col">{t("Date")}</th>
                <th scope="col">{t("Action")}</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((request) => (
                <tr key={request.id}>
                  <td>
                    {t(
                      {
                        access: "Access",
                        deletion: "Deletion",
                        portability: "Portability",
                        rectification: "Rectification",
                        restriction: "Restriction",
                        objection: "Objection",
                      }[request.requestType]
                    )}
                  </td>
                  <td>
                    {t(
                      {
                        pending: "Pending",
                        in_progress: "In progress",
                        completed: "Completed",
                        denied: "Denied",
                      }[request.status]
                    )}
                  </td>
                  <td>
                    <time dateTime={request.submittedAt.toISOString()}>
                      {request.submittedAt.toLocaleDateString()}
                    </time>
                  </td>
                  <td>
                    <button type="button" onClick={() => onRequestAction?.(request.id, "open")}>
                      {t("Open request")}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};

/**
 * SessionManager
 * Manage user sessions and active logins
 */
export const SessionManager: React.FC<SessionManagerProps> = ({ sessions, onRevoke }) => {
  const t = useT();
  return (
    <div
      style={{
        padding: "16px",
        border: `1px solid ${colorTokens.border.primary}`,
        borderRadius: "8px",
      }}
    >
      <h3>{t("Active Sessions")}</h3>
      {sessions.length === 0 ? (
        <p>{t("No active sessions")}</p>
      ) : (
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12px" }}>
          <thead>
            <tr style={{ borderBottom: `2px solid ${colorTokens.border.primary}` }}>
              <th style={{ padding: "8px", textAlign: "left" }}>{t("Started")}</th>
              <th style={{ padding: "8px", textAlign: "left" }}>{t("Browser")}</th>
              <th style={{ padding: "8px", textAlign: "left" }}>{t("Action")}</th>
            </tr>
          </thead>
          <tbody>
            {sessions.map((session) => (
              <tr
                key={session.id}
                style={{ borderBottom: `1px solid ${colorTokens.border.secondary}` }}
              >
                <td style={{ padding: "8px" }}>{session.createdAt.toLocaleString()}</td>
                <td style={{ padding: "8px" }}>{session.browser}</td>
                <td style={{ padding: "8px" }}>
                  <button
                    onClick={() => onRevoke?.(session.id)}
                    style={{
                      padding: "4px 8px",
                      backgroundColor: colorTokens.interactive.error,
                      color: colorTokens.text.inverse,
                      border: "none",
                      borderRadius: "4px",
                      cursor: "pointer",
                    }}
                  >
                    {t("Revoke")}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};
