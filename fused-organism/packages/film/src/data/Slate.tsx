import { useT } from "@maataa/ui/i18n";
import React, { useEffect, useRef, useState } from "react";

const mono = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

/* ───────────────────────── Slate ───────────────────────── */

export interface SlateProps {
  production: string;
  roll: string;
  scene: string;
  take: number;
  director?: string;
  camera?: string;
  date?: string;
  /** e.g. "MOS", "Night", "Sync" */
  flags?: string[];
  /** Flash the clapper (respects reduced motion) */
  clapKey?: number;
}

/**
 * Slate
 * Digital clapperboard for the start of a take. Rendered as a description
 * list, so it reads as "Scene 14C, Take 3" etc.
 */
export function Slate({ production, roll, scene, take, director, camera, date, flags, clapKey }: SlateProps) {
  const tx = useT();
  const [flash, setFlash] = useState(false);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return undefined;
    }
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return undefined;
    setFlash(true);
    const t = setTimeout(() => setFlash(false), 180);
    return () => clearTimeout(t);
  }, [clapKey]);
  const cell = (label: string, value: React.ReactNode, big?: boolean) => (
    <div
      style={{
        borderRight: "2px solid #FFFFFF",
        borderBottom: "2px solid #FFFFFF",
        padding: "6px 10px",
      }}
    >
      <dt style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: 1, opacity: 0.85 }}>{label}</dt>
      <dd
        style={{
          margin: 0,
          fontSize: big ? 40 : 18,
          fontWeight: 800,
          fontFamily: mono,
          lineHeight: 1.1,
        }}
      >
        {value}
      </dd>
    </div>
  );
  return (
    <figure
      aria-label={tx("Slate: scene {scene}, take {take}", { scene, take })}
      style={{
        margin: 0,
        maxWidth: 520,
        borderRadius: 8,
        overflow: "hidden",
        background: flash ? "#FFFFFF" : "#141414",
        color: "#FFFFFF",
        border: "3px solid #141414",
      }}
    >
      <div
        aria-hidden="true"
        style={{
          height: 26,
          background: "repeating-linear-gradient(-45deg, #FFFFFF 0 18px, #141414 18px 36px)",
          transform: flash ? "rotate(0)" : "rotate(-4deg)",
          transformOrigin: "left bottom",
          transition: "transform 120ms",
        }}
      />
      <dl
        style={{
          margin: 0,
          display: "grid",
          gridTemplateColumns: "1fr 1fr 1fr",
          borderTop: "2px solid #FFFFFF",
          borderLeft: "2px solid #FFFFFF",
          visibility: flash ? "hidden" : "visible",
        }}
      >
        <div
          style={{
            gridColumn: "1 / -1",
            borderRight: "2px solid #FFFFFF",
            borderBottom: "2px solid #FFFFFF",
            padding: "6px 10px",
          }}
        >
          <dt style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: 1, opacity: 0.85 }}>
            {tx("Production")}
          </dt>
          <dd style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>{production}</dd>
        </div>
        {cell("Roll", roll, true)}
        {cell("Scene", scene, true)}
        {cell("Take", take, true)}
        {director && cell("Director", director)}
        {camera && cell("Camera", camera)}
        {date && cell("Date", date)}
        {flags && flags.length > 0 && (
          <div
            style={{
              gridColumn: "1 / -1",
              borderRight: "2px solid #FFFFFF",
              borderBottom: "2px solid #FFFFFF",
              padding: "6px 10px",
            }}
          >
            <dt
              style={{
                position: "absolute",
                width: 1,
                height: 1,
                overflow: "hidden",
                clip: "rect(0 0 0 0)",
              }}
            >
              {tx("Notes")}
            </dt>
            <dd style={{ margin: 0, display: "flex", gap: 8 }}>
              {flags.map((f) => (
                <span
                  key={f}
                  style={{
                    padding: "2px 10px",
                    borderRadius: 4,
                    background: "#F5D547",
                    color: "#141414",
                    fontWeight: 800,
                  }}
                >
                  {f}
                </span>
              ))}
            </dd>
          </div>
        )}
      </dl>
    </figure>
  );
}
