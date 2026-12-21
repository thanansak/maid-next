/**
 * Centralized chart color palette
 *
 * Uses CSS custom properties defined in globals.css so both
 * light-mode and dark-mode are handled automatically.
 *
 * Usage:
 *   import { CHART_COLORS } from "@/lib/chart-colors";
 *   fill={CHART_COLORS[i % CHART_COLORS.length]}
 */
export const CHART_COLORS = [
  "var(--color-chart-1)",
  "var(--color-chart-2)",
  "var(--color-chart-3)",
  "var(--color-chart-4)",
  "var(--color-chart-5)",
  "var(--color-chart-6)",
  "var(--color-chart-7)",
  "var(--color-chart-8)",
] as const;

export type ChartColorPalette = readonly string[];
