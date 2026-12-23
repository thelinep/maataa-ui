/**
 * @maataa/ui/data/AreaChart
 * A line chart with a soft fill wash under each series
 */

import { useT } from "../i18n/LocaleProvider";
import React, { useState } from "react";
import { useResponsiveChartWidth } from "./useResponsiveChartWidth";
import { chartTokens, colorTokens, typographyTokens } from "../tokens";
import type { ChartSeries } from "./LineChart";
import { ChartTooltip, type ChartTooltipState } from "./ChartTooltip";
import { Legend } from "./Legend";
import { buildAreaPath, buildLinePath, niceTicks } from "./chartUtils";

export interface AreaChartProps {
  /** One or more series, each with one value per `categories` entry. */
  series: ChartSeries[];

  /** X-axis category labels, same length as each series' `data`. */
  categories: string[];

  width?: number;
  height?: number;

  /** Formats a raw value for the tooltip and y-axis ticks. */
  valueFormatter?: (value: number) => string;

  className?: string;
  style?: React.CSSProperties;
}

const PADDING = { top: 16, right: 16, bottom: 28, left: 44 };

/**
 * AreaChart
 * An `LineChart` with a soft ~10%-opacity fill wash under each series'
 * line, down to the baseline — the fill is a wash, never a saturated
 * block, so overlapping series stay legible.
 *
 * @example
 * ```tsx
 * <AreaChart
 *   categories={["Mon", "Tue", "Wed", "Thu", "Fri"]}
 *   series={[{ label: "Sessions", data: [120, 180, 150, 220, 300] }]}
 * />
 * ```
 */
export const AreaChart = React.forwardRef<SVGSVGElement, AreaChartProps>(
  (
    { series, categories, width: widthProp, height = 240, valueFormatter = String, className, style },
    ref
  ) => {
    const t = useT();
    const [containerRef, width] = useResponsiveChartWidth(widthProp);
    const [tooltip, setTooltip] = useState<ChartTooltipState | null>(null);

    const plotWidth = width - PADDING.left - PADDING.right;
    const plotHeight = height - PADDING.top - PADDING.bottom;

    const maxValue = Math.max(1, ...series.flatMap((s) => s.data));
    const ticks = niceTicks(maxValue);
    const scaleMax = ticks[ticks.length - 1] || 1;

    const xFor = (i: number) =>
      PADDING.left +
      (categories.length > 1 ? (i / (categories.length - 1)) * plotWidth : plotWidth / 2);
    const yFor = (value: number) => PADDING.top + plotHeight - (value / scaleMax) * plotHeight;
    const baselineY = PADDING.top + plotHeight;

    const coloredSeries = series.map((s, i) => ({
      ...s,
      color:
        s.color ??
        (series.length > 1
          ? chartTokens.categorical[i % chartTokens.categorical.length]
          : chartTokens.single),
    }));

    const handleHover = (e: React.MouseEvent, categoryIndex: number) => {
      setTooltip({
        x: e.clientX,
        y: e.clientY - 12,
        title: categories[categoryIndex],
        rows: coloredSeries.map((s) => ({
          label: s.label,
          value: valueFormatter(s.data[categoryIndex] ?? 0),
          color: s.color,
        })),
      });
    };

    return (
      <div ref={containerRef} role="region" aria-label={t("Area chart")} tabIndex={0} className={className} style={{ minWidth: 0, width: "100%", ...style }}>
        <svg
          ref={ref}
          width={width}
          height={height}
          style={{ display: "block", maxWidth: "100%" }}
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={t("Area chart with {count} series over {count2} categories", {
            count: series.length,
            count2: categories.length,
          })}
        >
          {ticks.map((tick) => {
            const y = yFor(tick);
            return (
              <g key={tick}>
                <line
                  x1={PADDING.left}
                  x2={width - PADDING.right}
                  y1={y}
                  y2={y}
                  stroke={chartTokens.grid}
                  strokeWidth={1}
                />
                <text
                  x={PADDING.left - 8}
                  y={y}
                  textAnchor="end"
                  dominantBaseline="middle"
                  fontSize={typographyTokens.fontSize.xs}
                  fill={colorTokens.text.secondary}
                >
                  {valueFormatter(tick)}
                </text>
              </g>
            );
          })}

          {categories.map((cat, i) => (
            <text
              key={cat}
              x={xFor(i)}
              y={height - PADDING.bottom + 18}
              textAnchor="middle"
              fontSize={typographyTokens.fontSize.xs}
              fill={colorTokens.text.secondary}
            >
              {cat}
            </text>
          ))}

          {coloredSeries.map((s) => {
            const points = s.data.map((v, i) => ({ x: xFor(i), y: yFor(v) }));
            return (
              <g key={s.label}>
                <path
                  d={buildAreaPath(points, baselineY)}
                  fill={s.color}
                  fillOpacity={chartTokens.areaOpacity}
                  stroke="none"
                />
                <path
                  d={buildLinePath(points)}
                  fill="none"
                  stroke={s.color}
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
            );
          })}

          {categories.map((cat, i) => {
            const bandWidth =
              categories.length > 1 ? plotWidth / (categories.length - 1) : plotWidth;
            return (
              <rect
                key={cat}
                x={xFor(i) - bandWidth / 2}
                y={PADDING.top}
                width={bandWidth}
                height={plotHeight}
                fill="transparent"
                onMouseMove={(e) => handleHover(e, i)}
                onMouseLeave={() => setTooltip(null)}
              />
            );
          })}
        </svg>
        {series.length > 1 && (
          <Legend items={coloredSeries.map((s) => ({ label: s.label, color: s.color }))} />
        )}
        <ChartTooltip state={tooltip} />
      </div>
    );
  }
);

AreaChart.displayName = "AreaChart";
