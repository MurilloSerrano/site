import type { Metadata } from "next";
import { Cpu, Server, Workflow } from "lucide-react";

import { ExecutionsBarChart } from "@/components/charts/executions-bar-chart";
import { RankingBarChart } from "@/components/charts/ranking-bar-chart";
import { TrendAreaChart } from "@/components/charts/trend-area-chart";
import { DemoBadge, DemoNotice } from "@/components/dashboard/demo-badge";
import { PageHeader } from "@/components/dashboard/page-header";
import { SectionCard } from "@/components/dashboard/section-card";
import { StatCard } from "@/components/dashboard/stat-card";
import { formatCompact, formatCurrency, formatNumber } from "@/lib/utils";
import { getAdminOverview } from "@/services/queries";

export const metadata: Metadata = { title: "Consumo" };

export default async function UsagePage() {
  const { source, data } = await getAdminOverview();
  const isDemo = source === "demo";
  return (
    <div className="space-y-6">
      <PageHeader
        title="Consumo de recursos"
        description="Tokens de IA, execuções e custos estimados por período e por empresa."
        badge={isDemo ? <DemoBadge /> : null}
      />
      {isDemo ? <DemoNotice /> : null}
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Tokens no mês" value={formatCompact(data.kpis.tokensMonth)} icon={Cpu} />
        <StatCard label="Execuções no mês" value={formatNumber(data.kpis.executionsMonth)} icon={Workflow} />
        <StatCard label="Custo estimado" value={formatCurrency(data.kpis.estimatedInfraCost)} hint="Estimativa — não é fatura" icon={Server} tone="warning" />
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <SectionCard title="Tokens por dia" description="Últimos 30 dias">
          <TrendAreaChart id="usage-tokens" data={data.tokens} seriesName="Tokens" format="compact" />
        </SectionCard>
        <SectionCard title="Tokens por empresa" description="Mês corrente">
          <RankingBarChart data={data.usageByCompany} seriesName="Tokens" />
        </SectionCard>
      </div>
      <SectionCard title="Execuções por dia" description="Últimos 30 dias">
        <ExecutionsBarChart data={data.executions} />
      </SectionCard>
    </div>
  );
}
