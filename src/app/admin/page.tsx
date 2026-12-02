import type { Metadata } from "next";
import Link from "next/link";
import { Activity, AlertTriangle, Building2, CircleDollarSign, Cpu, Server, Users, Workflow } from "lucide-react";

import { ExecutionsBarChart } from "@/components/charts/executions-bar-chart";
import { RankingBarChart } from "@/components/charts/ranking-bar-chart";
import { TrendAreaChart } from "@/components/charts/trend-area-chart";
import { ActivityList } from "@/components/dashboard/activity-list";
import { DemoBadge, DemoNotice } from "@/components/dashboard/demo-badge";
import { PageHeader } from "@/components/dashboard/page-header";
import { SectionCard } from "@/components/dashboard/section-card";
import { StatCard } from "@/components/dashboard/stat-card";
import { Button } from "@/components/ui/button";
import { formatCompact, formatCurrency, formatNumber, formatPercent } from "@/lib/utils";
import { getAdminOverview } from "@/services/queries";

export const metadata: Metadata = { title: "Visão geral" };

export default async function AdminDashboardPage() {
  const { source, data } = await getAdminOverview();
  const { kpis } = data;
  const isDemo = source === "demo";
  const failureRate = (kpis.failedExecutionsMonth / kpis.executionsMonth) * 100;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Visão geral da plataforma"
        description="Indicadores de clientes, execuções, consumo de IA e saúde operacional do AutoPilot AI."
        badge={isDemo ? <DemoBadge /> : null}
        actions={
          <>
            <Button variant="secondary" asChild>
              <Link href="/admin/logs">Ver logs</Link>
            </Button>
            <Button asChild>
              <Link href="/admin/companies">
                <Building2 /> Empresas
              </Link>
            </Button>
          </>
        }
      />

      {isDemo ? <DemoNotice /> : null}

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard label="Empresas cadastradas" value={formatNumber(kpis.totalCompanies)} hint={`${kpis.activeCompanies} ativas`} icon={Building2} />
        <StatCard label="Usuários" value={formatNumber(kpis.totalUsers)} hint="Em todas as organizações" icon={Users} />
        <StatCard label="Automações executadas (mês)" value={formatCompact(kpis.executionsMonth)} hint={`${formatNumber(kpis.executionsMonth)} execuções`} icon={Workflow} tone="success" />
        <StatCard
          label="Execuções com falha (mês)"
          value={formatNumber(kpis.failedExecutionsMonth)}
          hint={`${formatPercent(failureRate)} do total`}
          icon={AlertTriangle}
          tone="destructive"
        />
        <StatCard label="Consumo de IA (mês)" value={`${formatCompact(kpis.tokensMonth)} tokens`} hint="Entrada + saída" icon={Cpu} />
        <StatCard label="Custo estimado de infraestrutura" value={formatCurrency(kpis.estimatedInfraCost)} hint="Estimativa mensal" icon={Server} tone="warning" />
        <StatCard
          label="Receita recorrente (MRR)"
          value={kpis.mrr === null ? "—" : formatCurrency(kpis.mrr)}
          hint={kpis.mrr === null ? "Sem integração financeira" : "Assinaturas ativas"}
          icon={CircleDollarSign}
        />
        <StatCard label="Empresas ativas" value={formatNumber(kpis.activeCompanies)} hint={`de ${kpis.totalCompanies} cadastradas`} icon={Activity} tone="success" />
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <SectionCard
          className="xl:col-span-2"
          title="Execuções de automações"
          description="Últimos 30 dias, todas as empresas"
        >
          <ExecutionsBarChart data={data.executions} />
        </SectionCard>
        <SectionCard title="Empresas cadastradas" description="Acumulado em 2026">
          <TrendAreaChart id="admin-companies" data={data.companiesGrowth} seriesName="Empresas" height={268} />
        </SectionCard>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <SectionCard title="Consumo de tokens" description="Últimos 30 dias">
          <TrendAreaChart id="admin-tokens" data={data.tokens} seriesName="Tokens" format="compact" />
        </SectionCard>
        <SectionCard title="Uso de IA por empresa" description="Tokens no mês corrente">
          <RankingBarChart data={data.usageByCompany} seriesName="Tokens" />
        </SectionCard>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <SectionCard
          className="xl:col-span-2"
          title="Atividade recente"
          description="Eventos registrados no log de auditoria"
          action={
            <Button variant="ghost" size="sm" asChild>
              <Link href="/admin/logs">Ver tudo</Link>
            </Button>
          }
        >
          <ActivityList
            items={data.recentLogs.map((l) => ({
              id: l.id,
              title: l.target,
              description: `${l.organization} · ${l.actor} · ${l.action}`,
              at: l.at,
              level: l.level,
            }))}
          />
        </SectionCard>
        <SectionCard title="Evolução de receita" description="Requer integração financeira">
          <div className="flex h-full min-h-48 flex-col items-center justify-center rounded-lg border border-dashed border-border-strong px-4 text-center">
            <CircleDollarSign className="size-5 text-muted-foreground" aria-hidden />
            <p className="mt-3 text-sm font-medium">Sem dados de receita</p>
            <p className="mt-1 text-xs text-muted-foreground">
              O gráfico será exibido quando um provedor de pagamentos estiver conectado. Não exibimos receita estimada.
            </p>
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
