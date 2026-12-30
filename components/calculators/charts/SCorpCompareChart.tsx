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

export interface ScenarioDatum {
  name: string;
  "W-2 Employee": number;
  "1099 Sole Prop": number;
  "S-Corp": number;
}

// W-2 vs sole prop vs S-Corp comparison — grouped bars. Lazy-loaded via
// next/dynamic so recharts stays out of the initial calculator chunk.
export default function SCorpCompareChart({
  data,
  colors,
}: {
  data: ScenarioDatum[];
  colors: ChartColors;
}) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ left: -16, right: 8, top: 4, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={colors.grid} />
        <XAxis dataKey="name" tick={{ fontSize: 11, fill: colors.axis }} axisLine={false} tickLine={false} />
        <YAxis tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} tick={{ fontSize: 11, fill: colors.axis }} axisLine={false} tickLine={false} />
        <Tooltip
          formatter={(value: number) => fmtUSD(value)}
          contentStyle={chartTooltipStyle(colors)}
        />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        <Bar dataKey="W-2 Employee" fill={colors.mutedBar} radius={[4, 4, 0, 0]} />
        <Bar dataKey="1099 Sole Prop" fill={colors.amber} radius={[4, 4, 0, 0]} />
        <Bar dataKey="S-Corp" fill={colors.accent} radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
