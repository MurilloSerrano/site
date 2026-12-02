import { formatCompact, formatCurrency, formatNumber } from "@/lib/utils";

/**
 * Formatos serializáveis: páginas (Server Components) passam o nome do
 * formato, e o gráfico (Client Component) resolve a função localmente.
 */
export type ValueFormat = "number" | "compact" | "hours" | "currency";

export const valueFormatters: Record<ValueFormat, (v: number) => string> = {
  number: formatNumber,
  compact: formatCompact,
  hours: (v) => `${formatNumber(v)} h`,
  currency: formatCurrency,
};
