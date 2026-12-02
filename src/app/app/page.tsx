import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, Clock, Plug, Sparkles, Timer, Workflow, XCircle, Zap } from "lucide-react";

import { ExecutionsBarChart } from "@/components/charts/executions-bar-chart";
import { TrendAreaChart } from "@/components/charts/trend-area-chart";
import { ActivityList } from "@/components/dashboard/activity-list";
import { DemoBadge, DemoNotice } from "@/components/dashboard/demo-badge";
import { PageHeader } from "@/components/dashboard/page-header";
import { SectionCard } from "@/components/dashboard/section-card";
import { StatCard } from "@/components/dashboard/stat-card";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { formatDateTime, formatNumber, formatPercent } from "@/lib/utils";
import { getClientOverview, listIntegrations } from "@/services/queries";

export const metadata: Metadata = { title: "Visão geral" };

export default async function ClientDashboardPage() {
  const [{ source, data }, integrations] = await Promise.all([getClientOverview(), listIntegrations()]);
  const { kpis } = data;
  const isDemo = source === "demo";
  const successRate = (kpis.successfulMonth / kpis.executionsMonth) * 100;
  const connected = integrations.data.filter((i) => i.status === "connected").length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Visão geral"
        description="Acompanhe suas automações, aprovações pendentes e o tempo economizado pela sua equipe."
        badge={isDemo ? <DemoBadge /> : null}
        actions={
          <>
            <Button variant="secondary" asChild>
              <Link href="/app/diagnostics">Novo diagnóstico</Link>
            </Button>
            <Button asChild>
              <Link href="/app/assistant">
                <Sparkles /> Falar com o assistente
              </Link>
            </Button>
          </>
        }
      />

      {isDemo ? <DemoNotice /> : null}

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard label="Automações ativas" value={formatNumber(kpis.activeAutomations)} icon={Workflow} />
        <StatCard label="Execuções no mês" value={formatNumber(kpis.executionsMonth)} hint={`${formatPercent(successRate)} de sucesso`} icon={Zap} />
        <StatCard label="Bem-sucedidas" value={formatNumber(kpis.successfulMonth)} icon={CheckCircle2} tone="success" />
        <StatCard label="Falhas" value={formatNumber(kpis.failedMonth)} icon={XCircle} tone="destructive" />
        <StatCard
          label="Horas economizadas"
          value={`${formatNumber(kpis.hoursSavedEstimate)} h`}
          icon={Timer}
          tone="success"
          footnote={
            <span className="flex items-center gap-1.5">
              <Badge variant="outline">Estimativa</Badge> execuções × tempo manual por tarefa
            </span>
          }
        />
        <StatCard
          label="Aguardando aprovação"
          value={formatNumber(kpis.pendingApprovals)}
          icon={Clock}
          tone="warning"
          hint={
            <Link href="/app/approvals" className="text-primary-light hover:underline">
              Revisar agora
            </Link>
          }
        />
        <StatCard
          label="Integrações conectadas"
          value={formatNumber(connected)}
          hint={connected === 0 ? "Nenhuma conexão real ainda" : "Conexões ativas"}
          icon={Plug}
          footnote={<span>Status real, não demonstrativo</span>}
        />
        <StatCard label="Taxa de sucesso" value={formatPercent(successRate)} icon={CheckCircle2} tone="success" hint="Últimos 30 dias" />
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <SectionCard className="xl:col-span-2" title="Desempenho das automações" description="Execuções nos últimos 14 dias">
          <ExecutionsBarChart data={data.executions} />
        </SectionCard>
        <SectionCard title="Horas economizadas" description="Estimativa acumulada por mês">
          <TrendAreaChart id="client-hours" data={data.hoursSaved} seriesName="Horas" format="hours" height={268} />
        </SectionCard>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <SectionCard
          className="xl:col-span-2"
          title="Automações em destaque"
          description="Taxa de sucesso das automações em operação"
          action={
            <Button variant="ghost" size="sm" asChild>
              <Link href="/app/automations">Ver todas</Link>
            </Button>
          }
        >
          <ul className="divide-y divide-border">
            {data.topAutomations.map((a) => (
              <li key={a.id} className="flex flex-col gap-3 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate text-sm font-medium">{a.name}</p>
                    <StatusBadge status={a.status} />
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {formatNumber(a.runs)} execuções · última {a.lastRunAt ? formatDateTime(a.lastRunAt) : "—"}
                  </p>
                </div>
                <div className="flex w-full items-center gap-3 sm:w-48">
                  <Progress
                    value={a.successRate ?? 0}
                    label={`Taxa de sucesso de ${a.name}`}
                    indicatorClassName={(a.successRate ?? 0) < 90 ? "bg-warning" : "bg-primary"}
                  />
                  <span className="w-12 text-right text-xs font-medium tabular-nums">
                    {a.successRate === null ? "—" : formatPercent(a.successRate)}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </SectionCard>

        <SectionCard title="Atividade recente" description="Últimos eventos da sua empresa">
          <ActivityList items={data.activity} />
        </SectionCard>
      </div>
    </div>
  );
}
