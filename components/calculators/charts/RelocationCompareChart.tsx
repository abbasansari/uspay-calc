"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { fmtUSD } from "@/lib/taxEngine";
import { chartTooltipStyle, type ChartColors } from "@/components/ui/useChartColors";

export interface RelocationDatum {
  name: string;
  [stateCode: string]: string | number;
}

// From-state vs to-state comparison — grouped bars keyed by state code.
// Lazy-loaded via next/dynamic so recharts stays out of the initial chunk.
export default function RelocationCompareChart({
  data,
  fromCode,
  toCode,
  colors,
}: {
  data: RelocationDatum[];
  fromCode: string;
  toCode: string;
  colors: ChartColors;
}) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ left: -16, right: 8, top: 4, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={colors.grid} />
        <XAxis dataKey="name" tick={{ fontSize: 11, fill: colors.axis }} axisLine={false} tickLine={false} />
        <YAxis tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} tick={{ fontSize: 11, fill: colors.axis }} axisLine={false} tickLine={false} />
        <Tooltip formatter={(value: number) => fmtUSD(value)} contentStyle={chartTooltipStyle(colors)} />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        <Bar dataKey={fromCode} name={fromCode} fill={colors.seriesA} radius={[4, 4, 0, 0]} />
        <Bar dataKey={toCode} name={toCode} fill={colors.seriesB} radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
