import "server-only";

import * as demo from "@/services/demo/data";

/**
 * Camada de leitura usada pelas páginas.
 * Cada função devolve `{ source, data }`: as telas exibem o selo de dados
 * demonstrativos sempre que `source === "demo"`.
 *
 * Primeira entrega: todas as leituras vêm do módulo demonstrativo.
 * Próxima etapa: quando houver sessão autenticada, consultar o Supabase
 * (sob RLS) e devolver `source: "database"`.
 */
export type DataSource = "demo" | "database" | "catalog";
export interface Result<T> {
  source: DataSource;
  data: T;
}

const fromDemo = <T,>(data: T): Result<T> => ({ source: "demo", data });

// ------------------------------------------------------------------ Admin
export async function getAdminOverview() {
  return fromDemo({
    kpis: demo.demoAdminKpis,
    companiesGrowth: demo.demoCompaniesGrowth,
    executions: demo.demoExecutionsSeries,
    tokens: demo.demoTokensSeries,
    usageByCompany: demo.demoUsageByCompany,
    recentLogs: demo.demoAuditLogs.slice(0, 5),
  });
}

export const listOrganizations = async () => fromDemo(demo.demoOrganizations);
export const listPlatformUsers = async () => fromDemo(demo.demoUsers);
export const listAgents = async () => fromDemo(demo.demoAgents);
export const listAuditLogs = async () => fromDemo(demo.demoAuditLogs);
export const listPlatformAutomations = async () =>
  fromDemo(
    demo.demoAutomations.map((a, i) => ({ ...a, organization: demo.demoOrganizations[i % 4].name })),
  );
export const listPlatformExecutions = async () =>
  fromDemo(demo.demoExecutions.map((e, i) => ({ ...e, organization: demo.demoOrganizations[i % 4].name })));

// ---------------------------------------------------------------- Cliente
export async function getClientOverview() {
  return fromDemo({
    kpis: demo.demoClientKpis,
    executions: demo.demoClientExecutions,
    hoursSaved: demo.demoHoursSaved,
    activity: demo.demoActivity,
    pendingApprovals: demo.demoApprovals.filter((a) => a.status === "pending"),
    topAutomations: demo.demoAutomations.filter((a) => a.status !== "draft").slice(0, 4),
  });
}

export const listAutomations = async () => fromDemo(demo.demoAutomations);
export const listExecutions = async () => fromDemo(demo.demoExecutions);
export const listApprovals = async () => fromDemo(demo.demoApprovals);
export const listConversations = async () => fromDemo(demo.demoConversations);
export const getReportMetrics = async () =>
  fromDemo({ metrics: demo.demoReportMetrics, executions: demo.demoClientExecutions, hoursSaved: demo.demoHoursSaved, tokens: demo.demoTokensSeries.slice(-14) });

/** Catálogo de integrações: o status reflete o estado real (nenhuma conexão é simulada). */
export const listIntegrations = async () => ({ source: "catalog" as DataSource, data: demo.integrationCatalog });
