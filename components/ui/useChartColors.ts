"use client";

import { useTheme } from "next-themes";

// Theme-aware palette for Recharts (SVG attributes can't read CSS vars).
export function useChartColors() {
  const { resolvedTheme } = useTheme();
  const dark = resolvedTheme === "dark";
  return {
    dark,
    grid: dark ? "#1E293B" : "#E2E8F0",
    axis: dark ? "#94A3B8" : "#64748B",
    tooltipBg: dark ? "#0F172A" : "#FFFFFF",
    tooltipBorder: dark ? "#1E293B" : "#E2E8F0",
    tooltipText: dark ? "#F8FAFC" : "#0F172A",
    // Semantic series colors (Clean Fintech palette)
    seriesA: "#2563EB", // Royal Blue — federal income tax / from-state
    seriesB: "#7C3AED", // Violet — state & local tax
    seriesC: "#CBD5E1", // Slate — W-2 baseline
    accent: "#059669", // Emerald — net take-home
    amber: "#D97706", // Amber — FICA / warnings
    teal: "#0D9488", // Teal — pre-tax deductions
    mutedBar: dark ? "#334155" : "#CBD5E1",
  };
}

export type ChartColors = ReturnType<typeof useChartColors>;

export const chartTooltipStyle = (c: ChartColors) => ({
  borderRadius: 12,
  border: `1px solid ${c.tooltipBorder}`,
  backgroundColor: c.tooltipBg,
  color: c.tooltipText,
  fontSize: 12,
});
