import type { Metadata } from "next";
import { CheckCircle2, Cpu, ListChecks, Timer, XCircle, Zap } from "lucide-react";

import { ExecutionsBarChart } from "@/components/charts/executions-bar-chart";
import { TrendAreaChart } from "@/components/charts/trend-area-chart";
import { DemoBadge, DemoNotice } from "@/components/dashboard/demo-badge";
import { PageHeader } from "@/components/dashboard/page-header";
import { PlannedAction } from "@/components/dashboard/planned-feature";
import { SectionCard } from "@/components/dashboard/section-card";
import { StatCard } from "@/components/dashboard/stat-card";
import { Badge } from "@/components/ui/badge";
import { formatCompact, formatNumber, formatPercent } from "@/lib/utils";
import { getReportMetrics } from "@/services/queries";

export const metadata: Metadata = { title: "Relatórios" };

const Measured = () => <Badge variant="success">Medido</Badge>;
const Estimated = () => <Badge variant="warning">Estimado</Badge>;

export default async function ReportsPage() {
  const { source, data } = await getReportMetrics();
  const m = data.metrics;
  const isDemo = source === "demo";

  return (
    <div className="space-y-6">
      <PageHeader
        title="Relatórios"
        description="Resultados das automações. Valores medidos vêm dos registros de execução; estimativas são sinalizadas."
        badge={isDemo ? <DemoBadge /> : null}
        actions={<PlannedAction reason="Exportação em PDF/CSV será habilitada com dados reais.">Exportar</PlannedAction>}
      />
      {isDemo ? <DemoNotice /> : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard label="Execuções" value={formatNumber(m.executions)} icon={Zap} footnote={<Measured />} />
        <StatCard label="Taxa de sucesso" value={formatPercent(m.successRate)} icon={CheckCircle2} tone="success" footnote={<Measured />} />
        <StatCard label="Falhas" value={formatNumber(m.failures)} icon={XCircle} tone="destructive" footnote={<Measured />} />
        <StatCard label="Tarefas automatizadas" value={formatNumber(m.tasksAutomated)} icon={ListChecks} footnote={<Measured />} />
        <StatCard
          label="Tempo economizado"
          value={`${formatNumber(m.hoursSavedEstimate)} h`}
          icon={Timer}
          tone="success"
          footnote={
            <span className="flex items-center gap-1.5">
              <Estimated /> baseado no tempo manual informado por automação
            </span>
          }
        />
        <StatCard label="Consumo de IA" value={`${formatCompact(m.tokensMonth)} tokens`} icon={Cpu} footnote={<Measured />} />
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <SectionCard title="Execuções" description="Últimos 14 dias" action={<Measured />}>
          <ExecutionsBarChart data={data.executions} />
        </SectionCard>
        <SectionCard title="Evolução do tempo economizado" description="Horas por mês" action={<Estimated />}>
          <TrendAreaChart id="report-hours" data={data.hoursSaved} seriesName="Horas" format="hours" height={292} />
        </SectionCard>
      </div>
      <SectionCard title="Consumo de IA" description="Tokens por dia, últimos 14 dias" action={<Measured />}>
        <TrendAreaChart id="report-tokens" data={data.tokens} seriesName="Tokens" format="compact" />
      </SectionCard>
    </div>
  );
}
