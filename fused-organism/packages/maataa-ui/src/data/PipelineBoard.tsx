/**
 * @maataa/ui/data/PipelineBoard
 * Applicants (or anything) moving through stages, with a keyboard way to move
 */

import { useT } from "../i18n/LocaleProvider";
import React, { useState } from "react";
import { Avatar } from "./Avatar";
import { VisuallyHidden } from "../primitives/VisuallyHidden";
import { colorTokens, spacingTokens, typographyTokens } from "../tokens";
import { MenuButton } from "../actions/MenuButton";

export interface PipelineStage {
  id: string;
  label: string;
}

export interface PipelineCard {
  id: string;
  title: string;
  subtitle?: string;
  stage: string;
  /** Optional permitted move targets; also constrains drag-and-drop transitions. */
  moveTargets?: string[];
  /** Shown as an avatar when it's a person */
  person?: boolean;
}

export interface PipelineBoardProps {
  stages: PipelineStage[];
  cards: PipelineCard[];
  onMove: (cardId: string, toStage: string) => void;
  onOpen?: (card: PipelineCard) => void;
  /** @default 'Pipeline' */
  label?: string;
}

/**
 * PipelineBoard
 * Columns are labelled lists with counts. Each card has an accessible
 * "Move to" menu, so moving never needs a mouse drag; drag and drop also works. The move is
 * announced ("Asha Rao moved to Callbacks").
 */
export function PipelineBoard({
  stages,
  cards,
  onMove,
  onOpen,
  label: labelProp,
}: PipelineBoardProps) {
  const t = useT();
  const label = labelProp ?? t("Pipeline");
  const [msg, setMsg] = useState("");
  const [dragging, setDragging] = useState<string | null>(null);
  const canMove = (c: PipelineCard, to: string) =>
    c.moveTargets ? c.moveTargets.includes(to) : c.stage !== to;
  const move = (c: PipelineCard, to: string) => {
    if (!canMove(c, to)) return;
    onMove(c.id, to);
    setMsg(
      t("{title} moved to {stage}", {
        title: c.title,
        stage: stages.find((s) => s.id === to)?.label ?? to,
      })
    );
  };
  return (
    <section aria-label={label}>
      <VisuallyHidden role="status">{msg}</VisuallyHidden>
      <div
        role="region"
        aria-label={label}
        tabIndex={0}
        style={{
          display: "grid",
          gridAutoFlow: "column",
          gridAutoColumns: "minmax(220px, 1fr)",
          gap: spacingTokens.sm,
          overflowX: "auto",
          position: "relative",
          paddingBottom: spacingTokens.xs,
        }}
      >
        {stages.map((st) => {
          const mine = cards.filter((c) => c.stage === st.id);
          return (
            <div
              key={st.id}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                const c = cards.find((x) => x.id === dragging);
                if (c) move(c, st.id);
                setDragging(null);
              }}
              style={{
                background: colorTokens.background.secondary,
                borderRadius: 8,
                padding: spacingTokens.sm,
                minHeight: 160,
              }}
            >
              <h3
                id={`col-${st.id}`}
                style={{
                  margin: `0 0 ${spacingTokens.sm}`,
                  fontSize: typographyTokens.fontSize.sm,
                  display: "flex",
                  justifyContent: "space-between",
                }}
              >
                {st.label}
                <span style={{ color: colorTokens.text.secondary, fontWeight: 400 }}>
                  {mine.length}{" "}
                  <VisuallyHidden>{mine.length === 1 ? "card" : "cards"}</VisuallyHidden>
                </span>
              </h3>
              <ul
                aria-labelledby={`col-${st.id}`}
                style={{
                  listStyle: "none",
                  margin: 0,
                  padding: 0,
                  display: "flex",
                  flexDirection: "column",
                  gap: spacingTokens.xs,
                }}
              >
                {mine.map((c) => (
                  <li
                    key={c.id}
                    draggable
                    onDragStart={() => setDragging(c.id)}
                    style={{
                      background: colorTokens.background.primary,
                      border: `1px solid ${colorTokens.border.primary}`,
                      borderRadius: 6,
                      padding: spacingTokens.sm,
                      display: "flex",
                      flexDirection: "column",
                      gap: spacingTokens.xs,
                      cursor: "grab",
                    }}
                  >
                    <div style={{ display: "flex", gap: spacingTokens.sm, alignItems: "center" }}>
                      {c.person && <Avatar name={c.title} size="sm" decorative />}
                      <div style={{ minWidth: 0 }}>
                        {onOpen ? (
                          <button
                            type="button"
                            onClick={() => onOpen(c)}
                            style={{
                              background: "none",
                              border: "none",
                              padding: 0,
                              font: "inherit",
                              fontWeight: 600,
                              color: colorTokens.text.primary,
                              cursor: "pointer",
                              textAlign: "left",
                            }}
                          >
                            {c.title}
                          </button>
                        ) : (
                          <strong>{c.title}</strong>
                        )}
                        {c.subtitle && (
                          <div
                            style={{
                              fontSize: typographyTokens.fontSize.xs,
                              color: colorTokens.text.secondary,
                            }}
                          >
                            {c.subtitle}
                          </div>
                        )}
                      </div>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: spacingTokens.xs,
                      }}
                    >
                      <span
                        aria-label={t("Status: {stage}", { stage: st.label })}
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          minHeight: 24,
                          padding: `0 ${spacingTokens.xs}`,
                          borderRadius: 999,
                          background: colorTokens.background.tertiary,
                          color: colorTokens.text.secondary,
                          fontSize: typographyTokens.fontSize.xs,
                          fontWeight: 600,
                        }}
                      >
                        {st.label}
                      </span>
                      {stages.length > 1 && (
                        <MenuButton
                          label="⋯"
                          ariaLabel={t("Actions for {title}", { title: c.title })}
                          menuLabel={t("Move {title}", { title: c.title })}
                          align="end"
                          showChevron={false}
                          buttonStyle={{
                            minWidth: 44,
                            minHeight: 44,
                            padding: 0,
                            border: `1px solid ${colorTokens.border.control}`,
                            background: colorTokens.background.primary,
                            color: colorTokens.text.primary,
                          }}
                          items={stages
                            .filter((s) => canMove(c, s.id))
                            .map((s) => ({
                              id: s.id,
                              label: t("Move to {stage}", { stage: s.label }),
                              onSelect: () => move(c, s.id),
                            }))}
                        />
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}
PipelineBoard.displayName = "PipelineBoard";
