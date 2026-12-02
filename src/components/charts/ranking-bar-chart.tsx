"use client";

import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { formatCompact } from "@/lib/utils";

import { valueFormatters, type ValueFormat } from "./formatters";
import { axisProps, chartColors } from "./chart-theme";
import { ChartTooltip } from "./chart-tooltip";
import { ChartDataTable } from "./data-table-fallback";

/** Ranking horizontal (ex.: consumo de tokens por empresa). */
export function RankingBarChart({
  data,
  seriesName,
  format = "number",
}: {
  data: { label: string; value: number }[];
  seriesName: string;
  format?: ValueFormat;
}) {
  const valueFormatter = valueFormatters[format];
  const height = Math.max(160, data.length * 44);
  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 0, right: 48, bottom: 0, left: 0 }} barCategoryGap="28%">
          <CartesianGrid stroke={chartColors.grid} horizontal={false} />
          <XAxis type="number" {...axisProps} tickFormatter={(v: number) => formatCompact(v)} />
          <YAxis type="category" dataKey="label" {...axisProps} width={140} tick={{ fill: "#94a3b8", fontSize: 11 }} />
          <Tooltip
            cursor={{ fill: "rgba(148,163,184,0.06)" }}
            content={({ active, payload, label }) => (
              <ChartTooltip active={active} payload={payload} label={label} valueFormatter={valueFormatter} />
            )}
          />
          <Bar dataKey="value" name={seriesName} fill={chartColors.primary} radius={[0, 4, 4, 0]}>
            <LabelList
              dataKey="value"
              position="right"
              formatter={(v) => formatCompact(Number(v))}
              style={{ fill: "#94a3b8", fontSize: 11 }}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <ChartDataTable
        caption={seriesName}
        columns={["Item", seriesName]}
        rows={data.map((d) => [d.label, valueFormatter(d.value)])}
      />
    </div>
  );
}
