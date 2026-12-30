"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { fmtUSD } from "@/lib/taxEngine";
import { chartTooltipStyle, type ChartColors } from "@/components/ui/useChartColors";

export interface VestBreakdownDatum {
  name: string;
  fed: number;
  state: number;
  fica: number;
  kept: number;
}

// RSU vest breakdown — horizontal stacked bar. Lazy-loaded via next/dynamic
// so recharts stays out of the initial calculator chunk.
export default function RsuVestChart({
  data,
  colors,
}: {
  data: VestBreakdownDatum[];
  colors: ChartColors;
}) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} layout="vertical" margin={{ left: 8, right: 16, top: 4, bottom: 4 }}>
        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke={colors.grid} />
        <XAxis type="number" tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} tick={{ fontSize: 11, fill: colors.axis }} axisLine={false} tickLine={false} />
        <YAxis type="category" dataKey="name" hide />
        <Tooltip
          cursor={{ fill: "rgba(148,163,184,0.08)" }}
          formatter={(value: number, name: string) => [fmtUSD(value), name]}
          contentStyle={chartTooltipStyle(colors)}
        />
        <Bar dataKey="fed" name="Federal" stackId="a" fill={colors.seriesA} radius={[0, 0, 0, 0]} />
        <Bar dataKey="state" name="State" stackId="a" fill={colors.seriesB} />
        <Bar dataKey="fica" name="FICA" stackId="a" fill={colors.amber} />
        <Bar dataKey="kept" name="Kept" stackId="a" fill={colors.accent} radius={[0, 6, 6, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
