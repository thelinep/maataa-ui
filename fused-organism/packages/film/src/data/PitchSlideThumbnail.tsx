import { useT } from "@maataa/ui/i18n";
import React from "react";
import { colorTokens } from "@maataa/ui/tokens";
import { VisuallyHidden } from "@maataa/ui/primitives";

export interface PitchSlideThumbnailProps {
  number: number;
  title: string;
  src?: string;
  current?: boolean;
  viewedSeconds?: number;
  onOpen?: () => void;
}

/* ───────────────────────── PitchSlideThumbnail ───────────────────────── */

/** Slide thumbnail with number and title; current slide is marked. */
export function PitchSlideThumbnail({
  number,
  title,
  src,
  current,
  viewedSeconds,
  onOpen,
}: PitchSlideThumbnailProps) {
  const t = useT();
  const body = (
    <>
      <span
        aria-hidden="true"
        style={{
          display: "block",
          aspectRatio: "16 / 9",
          borderRadius: 6,
          background: src
            ? `center / cover url(${src})`
            : `linear-gradient(135deg, ${colorTokens.background.tertiary}, ${colorTokens.border.primary})`,
          outline: current
            ? `3px solid ${colorTokens.interactive.primary}`
            : `1px solid ${colorTokens.border.primary}`,
        }}
      />
      <span style={{ display: "flex", gap: 6, marginTop: 4, fontSize: 12 }}>
        <strong>{number}</strong>
        <span style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {title}
        </span>
        {viewedSeconds != null && <span style={{ color: colorTokens.text.secondary }}>{viewedSeconds}s</span>}
      </span>
    </>
  );
  const name =
    viewedSeconds != null
      ? t("Slide {number}: {title}, viewed {seconds} seconds", {
          number,
          title,
          seconds: viewedSeconds,
        })
      : t("Slide {number}: {title}", { number, title });
  return onOpen ? (
    <button
      type="button"
      aria-current={current ? "true" : undefined}
      onClick={onOpen}
      style={{
        width: 180,
        padding: 0,
        border: 0,
        background: "transparent",
        textAlign: "left",
        font: "inherit",
        color: colorTokens.text.primary,
        cursor: "pointer",
      }}
    >
      {/* Named by its content: the spoken summary, with the visual shorthand ("12s") hidden */}
      <VisuallyHidden>{name}</VisuallyHidden>
      <span aria-hidden="true">{body}</span>
    </button>
  ) : (
    <figure aria-label={name} style={{ margin: 0, width: 180 }}>
      {body}
    </figure>
  );
}
