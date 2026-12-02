"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { formatCompact } from "@/lib/utils";

import { valueFormatters, type ValueFormat } from "./formatters";
import { axisProps, chartColors } from "./chart-theme";
import { ChartTooltip } from "./chart-tooltip";
import { ChartDataTable } from "./data-table-fallback";

/** Série única ao longo do tempo (crescimento, consumo, horas). */
export function TrendAreaChart({
  data,
  seriesName,
  height = 240,
  format = "number",
  color = chartColors.primary,
  id,
}: {
  data: { label: string; value: number }[];
  seriesName: string;
  height?: number;
  format?: ValueFormat;
  color?: string;
  id: string;
}) {
  const valueFormatter = valueFormatters[format];
  const gradientId = `fill-${id}`;
  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.22} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke={chartColors.grid} vertical={false} />
          <XAxis dataKey="label" {...axisProps} minTickGap={24} />
          <YAxis {...axisProps} tickFormatter={(v: number) => formatCompact(v)} width={56} />
          <Tooltip
            cursor={{ stroke: chartColors.axis, strokeOpacity: 0.35, strokeDasharray: "3 3" }}
            content={({ active, payload, label }) => (
              <ChartTooltip active={active} payload={payload} label={label} valueFormatter={valueFormatter} />
            )}
          />
          <Area
            type="monotone"
            dataKey="value"
            name={seriesName}
            stroke={color}
            strokeWidth={2}
            fill={`url(#${gradientId})`}
            activeDot={{ r: 4, strokeWidth: 2, stroke: chartColors.surface }}
          />
        </AreaChart>
      </ResponsiveContainer>
      <ChartDataTable
        caption={seriesName}
        columns={["Período", seriesName]}
        rows={data.map((d) => [d.label, valueFormatter(d.value)])}
      />
    </div>
  );
}
