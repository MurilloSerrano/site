/** Tokens de gráfico. Paleta validada (CVD e contraste) contra a superfície #151F34. */
export const chartColors = {
  primary: "var(--chart-1)",
  success: "var(--chart-2)",
  failure: "var(--chart-3)",
  grid: "var(--chart-grid)",
  axis: "#94a3b8",
  surface: "#151f34",
} as const;

export const axisProps = {
  stroke: chartColors.axis,
  fontSize: 11,
  tickLine: false,
  axisLine: false,
} as const;
