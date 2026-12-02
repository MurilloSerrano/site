"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { formatCompact, formatNumber } from "@/lib/utils";

import { ChartLegend } from "./chart-legend";
import { axisProps, chartColors } from "./chart-theme";
import { ChartTooltip } from "./chart-tooltip";
import { ChartDataTable } from "./data-table-fallback";

/** Execuções empilhadas: sucesso × falha, com legenda (identidade nunca só por cor). */
export function ExecutionsBarChart({
  data,
  height = 260,
}: {
  data: { label: string; success: number; failed: number }[];
  height?: number;
}) {
  return (
    <div className="space-y-3">
      <ChartLegend
        items={[
          { label: "Bem-sucedidas", color: chartColors.primary },
          { label: "Falhas", color: chartColors.failure },
        ]}
      />
      <div style={{ height }} className="w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 4, right: 8, bottom: 0, left: 0 }} barCategoryGap="22%">
            <CartesianGrid stroke={chartColors.grid} vertical={false} />
            <XAxis dataKey="label" {...axisProps} minTickGap={20} />
            <YAxis {...axisProps} tickFormatter={(v: number) => formatCompact(v)} width={56} />
            <Tooltip
              cursor={{ fill: "rgba(148,163,184,0.06)" }}
              content={({ active, payload, label }) => <ChartTooltip active={active} payload={payload} label={label} />}
            />
            <Bar
              dataKey="success"
              name="Bem-sucedidas"
              stackId="exec"
              fill={chartColors.primary}
              stroke={chartColors.surface}
              strokeWidth={1}
            />
            <Bar
              dataKey="failed"
              name="Falhas"
              stackId="exec"
              fill={chartColors.failure}
              radius={[4, 4, 0, 0]}
              stroke={chartColors.surface}
              strokeWidth={1}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <ChartDataTable
        caption="Execuções por dia"
        columns={["Dia", "Bem-sucedidas", "Falhas"]}
        rows={data.map((d) => [d.label, formatNumber(d.success), formatNumber(d.failed)])}
      />
    </div>
  );
}
