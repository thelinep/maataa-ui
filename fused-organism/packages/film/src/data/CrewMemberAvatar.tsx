import React from "react";
import { Avatar, type AvatarSize } from "@maataa/ui/data";
import { useLocale, useT } from "@maataa/ui/i18n";

export type CrewSpecies = string | { id: string; label: string; icon?: string };
export interface CrewHealthMark {
  label: string;
  state?: "ok" | "watch" | "alert";
  detail?: string;
  date?: Date;
}

interface CrewMemberAvatarProps {
  name: string;
  src?: string;
  species?: CrewSpecies[];
  health?: CrewHealthMark[];
  showHealth?: boolean;
  subtitle?: string;
  size?: AvatarSize;
  compact?: boolean;
}

const speciesIcons: Record<string, string> = {
  human: "🧑",
  dog: "🐕",
  cat: "🐈",
  horse: "🐎",
  cow: "🐄",
  elephant: "🐘",
  camel: "🐪",
  monkey: "🐒",
  bird: "🐦",
  snake: "🐍",
  robot: "🤖",
  alien: "👽",
};

/** Film-specific crew identity presentation; independent of experimental labs. */
export function CrewMemberAvatar({
  name,
  src,
  species = [],
  health = [],
  showHealth = false,
  subtitle,
  size = "lg",
  compact = false,
}: CrewMemberAvatarProps) {
  const t = useT();
  const locale = useLocale();
  const labels = species.map((item) => (typeof item === "string" ? item : item.label));
  const iconFor = (item: CrewSpecies) =>
    typeof item === "string" ? (speciesIcons[item] ?? "•") : (item.icon ?? speciesIcons[item.id] ?? "•");
  const state = showHealth
    ? health.some((mark) => mark.state === "alert")
      ? "alert"
      : health.some((mark) => mark.state === "watch")
        ? "watch"
        : health.length
          ? "ok"
          : undefined
    : undefined;
  const healthLabel = state
    ? t(state === "alert" ? "Needs attention" : state === "watch" ? "Watch" : "OK")
    : "";
  const contents = (
    <>
      <span style={{ position: "relative", display: "inline-flex" }}>
        <Avatar name={name} src={src} size={size} decorative={!compact} />
        {labels.length > 0 && (
          <span
            aria-hidden="true"
            style={{
              position: "absolute",
              right: -5,
              bottom: -5,
              borderRadius: 99,
              padding: "1px 4px",
              background: "white",
              fontSize: 12,
            }}
          >
            {species.map(iconFor).join("")}
          </span>
        )}
      </span>
      {!compact && (
        <span style={{ display: "grid", gap: 4 }}>
          <strong>{name}</strong>
          {subtitle && <span>{subtitle}</span>}
          {labels.length > 0 && <span>{labels.join(" + ")}</span>}
          {showHealth &&
            health.map((mark, index) => (
              <span key={`${mark.label}-${index}`}>
                {healthLabel}: {t(mark.label)}
                {mark.detail ? ` · ${t(mark.detail)}` : ""}
                {mark.date ? ` · ${mark.date.toLocaleDateString(locale)}` : ""}
              </span>
            ))}
        </span>
      )}
    </>
  );
  return compact ? (
    <span
      role="img"
      aria-label={[name, ...labels, healthLabel].filter(Boolean).join(", ")}
      style={{ display: "inline-flex" }}
    >
      {contents}
    </span>
  ) : (
    <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>{contents}</div>
  );
}
