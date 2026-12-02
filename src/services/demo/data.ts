/**
 * DADOS DEMONSTRATIVOS
 * --------------------------------------------------------------------------
 * Tudo neste arquivo é fictício e existe apenas para visualizar a interface
 * antes de as integrações reais estarem ativas. Toda tela que consome estes
 * dados exibe o selo "Dados demonstrativos". Nunca misture com dados reais:
 * quando o Supabase estiver configurado, os serviços em src/services passam a
 * ler do banco e este módulo deixa de ser usado.
 */
import type {
  ActivityItem,
  Agent,
  Approval,
  AuditLog,
  Automation,
  Execution,
  IntegrationDefinition,
  Organization,
  PlatformUser,
} from "@/types/domain";

export const IS_DEMO_DATA = true as const;

const MONTHS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

/** Gerador determinístico (sem Math.random) para a renderização ser estável no servidor e no cliente. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

function lastDays(count: number) {
  const base = Date.UTC(2026, 11, 1);
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(base - (count - 1 - i) * 86_400_000);
    return `${String(d.getUTCDate()).padStart(2, "0")}/${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
  });
}

// ---------------------------------------------------------------- Admin
export const demoOrganizations: Organization[] = [
  { id: "org-1", name: "Clínica Sorriso Pleno", segment: "Clínica", plan: "growth", status: "active", membersCount: 8, activeAutomations: 6, tokensThisMonth: 412_000, createdAt: "2026-03-14T12:00:00Z" },
  { id: "org-2", name: "Agência Pixel Norte", segment: "Agência de marketing", plan: "scale", status: "active", membersCount: 15, activeAutomations: 11, tokensThisMonth: 958_000, createdAt: "2026-02-02T12:00:00Z" },
  { id: "org-3", name: "Café Grão Mestre", segment: "Restaurante", plan: "starter", status: "trial", membersCount: 3, activeAutomations: 2, tokensThisMonth: 61_000, createdAt: "2026-11-20T12:00:00Z" },
  { id: "org-4", name: "Loja Casa Viva", segment: "E-commerce", plan: "growth", status: "active", membersCount: 6, activeAutomations: 5, tokensThisMonth: 377_000, createdAt: "2026-05-08T12:00:00Z" },
  { id: "org-5", name: "Studio Fisio+", segment: "Clínica", plan: "starter", status: "suspended", membersCount: 2, activeAutomations: 0, tokensThisMonth: 0, createdAt: "2026-04-19T12:00:00Z" },
  { id: "org-6", name: "Contabilidade Prisma", segment: "Prestador de serviços", plan: "growth", status: "active", membersCount: 9, activeAutomations: 7, tokensThisMonth: 289_000, createdAt: "2026-07-01T12:00:00Z" },
];

export const demoAdminKpis = {
  totalCompanies: demoOrganizations.length,
  activeCompanies: demoOrganizations.filter((o) => o.status === "active").length,
  totalUsers: demoOrganizations.reduce((sum, o) => sum + o.membersCount, 0),
  executionsMonth: 18_426,
  failedExecutionsMonth: 312,
  tokensMonth: demoOrganizations.reduce((sum, o) => sum + o.tokensThisMonth, 0),
  estimatedInfraCost: 1_840,
  mrr: null as number | null, // sem integração financeira: não exibimos receita
};

export const demoCompaniesGrowth = MONTHS.map((month, i) => ({
  label: month,
  value: [0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 6, 6][i],
}));

export const demoExecutionsSeries = (() => {
  const rand = seeded(7);
  return lastDays(30).map((label) => {
    const success = Math.round(480 + rand() * 260);
    const failed = Math.round(4 + rand() * 18);
    return { label, success, failed };
  });
})();

export const demoTokensSeries = (() => {
  const rand = seeded(11);
  return lastDays(30).map((label) => ({ label, value: Math.round(55_000 + rand() * 45_000) }));
})();

export const demoUsageByCompany = demoOrganizations
  .filter((o) => o.tokensThisMonth > 0)
  .map((o) => ({ label: o.name, value: o.tokensThisMonth }))
  .sort((a, b) => b.value - a.value);

export const demoUsers: PlatformUser[] = [
  { id: "u1", name: "Ana Ribeiro", email: "ana@sorrisopleno.example", organization: "Clínica Sorriso Pleno", role: "owner", platformRole: "none", active: true, lastSeenAt: "2026-12-02T14:10:00Z" },
  { id: "u2", name: "Bruno Matos", email: "bruno@pixelnorte.example", organization: "Agência Pixel Norte", role: "admin", platformRole: "none", active: true, lastSeenAt: "2026-12-02T11:42:00Z" },
  { id: "u3", name: "Carla Nunes", email: "carla@pixelnorte.example", organization: "Agência Pixel Norte", role: "member", platformRole: "none", active: true, lastSeenAt: "2026-12-01T19:05:00Z" },
  { id: "u4", name: "Diego Alves", email: "diego@graomestre.example", organization: "Café Grão Mestre", role: "owner", platformRole: "none", active: true, lastSeenAt: "2026-11-30T09:30:00Z" },
  { id: "u5", name: "Elisa Prado", email: "elisa@fisiomais.example", organization: "Studio Fisio+", role: "owner", platformRole: "none", active: false, lastSeenAt: "2026-10-12T16:20:00Z" },
  { id: "u6", name: "Equipe AutoPilot", email: "ops@autopilot.example", organization: "AutoPilot AI", role: "owner", platformRole: "platform_admin", active: true, lastSeenAt: "2026-12-02T17:55:00Z" },
];

export const demoAgents: Agent[] = [
  { id: "a1", name: "Consultor de Processos", description: "Diagnostica processos e sugere oportunidades de automação.", model: "claude-opus-5-5", autonomy: "consultive", tools: ["Base de conhecimento", "Relatórios"], active: true, organizationsUsing: 6 },
  { id: "a2", name: "Arquiteto de Workflows", description: "Prepara fluxos n8n a partir de soluções aprovadas.", model: "claude-opus-5-5", autonomy: "assisted", tools: ["n8n", "Webhooks", "APIs REST"], active: true, organizationsUsing: 4 },
  { id: "a3", name: "Operador de Agenda", description: "Confirma e remarca consultas dentro de regras autorizadas.", model: "claude-opus-5-5", autonomy: "authorized_autonomous", tools: ["Google Calendar", "WhatsApp"], active: false, organizationsUsing: 0 },
];

export const demoAuditLogs: AuditLog[] = [
  { id: "l1", action: "automation.execution.failed", actor: "Sistema", organization: "Loja Casa Viva", target: "Sincronizar pedidos com planilha", level: "error", at: "2026-12-02T17:41:00Z" },
  { id: "l2", action: "approval.approved", actor: "Ana Ribeiro", organization: "Clínica Sorriso Pleno", target: "Lembretes de consulta (lote 02/12)", level: "info", at: "2026-12-02T16:03:00Z" },
  { id: "l3", action: "integration.error", actor: "Sistema", organization: "Agência Pixel Norte", target: "Gmail — token expirado", level: "warning", at: "2026-12-02T13:27:00Z" },
  { id: "l4", action: "organization.suspended", actor: "Equipe AutoPilot", organization: "Studio Fisio+", target: "Conta suspensa por inadimplência", level: "warning", at: "2026-12-01T10:00:00Z" },
  { id: "l5", action: "agent.updated", actor: "Equipe AutoPilot", organization: "AutoPilot AI", target: "Arquiteto de Workflows — instruções", level: "info", at: "2026-11-30T15:12:00Z" },
  { id: "l6", action: "member.invited", actor: "Bruno Matos", organization: "Agência Pixel Norte", target: "carla@pixelnorte.example", level: "info", at: "2026-11-29T11:48:00Z" },
];

// ---------------------------------------------------------------- Cliente
export const demoClientKpis = {
  activeAutomations: 6,
  executionsMonth: 2_184,
  successfulMonth: 2_131,
  failedMonth: 53,
  /** Estimativa: execuções × minutos manuais economizados por tarefa (configurado por automação). */
  hoursSavedEstimate: 96,
  pendingApprovals: 3,
  connectedIntegrations: 0,
};

export const demoClientExecutions = (() => {
  const rand = seeded(23);
  return lastDays(14).map((label) => {
    const success = Math.round(120 + rand() * 60);
    const failed = Math.round(rand() * 7);
    return { label, success, failed };
  });
})();

export const demoHoursSaved = MONTHS.slice(6).map((label, i) => ({ label, value: [18, 31, 44, 58, 79, 96][i] }));

export const demoAutomations: Automation[] = [
  { id: "au1", name: "Lembrete de consulta 24h antes", description: "Envia lembrete aos pacientes com consulta no dia seguinte e registra confirmações.", status: "active", tools: ["Google Calendar", "WhatsApp", "n8n"], lastRunAt: "2026-12-02T17:00:00Z", runs: 1_204, successRate: 98.6, requiresApproval: false },
  { id: "au2", name: "Triagem de leads do site", description: "Classifica leads recebidos pelo formulário e cria tarefas no CRM.", status: "active", tools: ["Webhook", "CRM", "Claude"], lastRunAt: "2026-12-02T16:48:00Z", runs: 486, successRate: 96.1, requiresApproval: false },
  { id: "au3", name: "Relatório semanal de faturamento", description: "Consolida o faturamento da semana em uma planilha e envia por e-mail à gestão.", status: "active", tools: ["Google Sheets", "Gmail"], lastRunAt: "2026-11-30T08:00:00Z", runs: 48, successRate: 100, requiresApproval: true },
  { id: "au4", name: "Reativação de pacientes inativos", description: "Prepara mensagens para pacientes sem retorno há mais de 6 meses.", status: "paused", tools: ["CRM", "WhatsApp"], lastRunAt: "2026-11-18T10:00:00Z", runs: 212, successRate: 91.5, requiresApproval: true },
  { id: "au5", name: "Sincronizar pedidos com planilha", description: "Copia novos pedidos do e-commerce para a planilha de estoque.", status: "error", tools: ["API REST", "Google Sheets"], lastRunAt: "2026-12-02T17:41:00Z", runs: 234, successRate: 84.2, requiresApproval: false },
  { id: "au6", name: "Pesquisa de satisfação pós-atendimento", description: "Rascunho criado pelo assistente, aguardando configuração.", status: "draft", tools: ["WhatsApp", "Google Sheets"], lastRunAt: null, runs: 0, successRate: null, requiresApproval: true },
];

export const demoExecutions: Execution[] = [
  { id: "ex1", automation: "Sincronizar pedidos com planilha", status: "failed", startedAt: "2026-12-02T17:41:00Z", durationMs: 4_210, error: "API do e-commerce respondeu 401 (credencial inválida)." },
  { id: "ex2", automation: "Lembrete de consulta 24h antes", status: "success", startedAt: "2026-12-02T17:00:00Z", durationMs: 12_480 },
  { id: "ex3", automation: "Triagem de leads do site", status: "success", startedAt: "2026-12-02T16:48:00Z", durationMs: 2_930 },
  { id: "ex4", automation: "Relatório semanal de faturamento", status: "awaiting_approval", startedAt: "2026-12-02T15:00:00Z", durationMs: null },
  { id: "ex5", automation: "Triagem de leads do site", status: "success", startedAt: "2026-12-02T14:12:00Z", durationMs: 3_120 },
  { id: "ex6", automation: "Lembrete de consulta 24h antes", status: "success", startedAt: "2026-12-01T17:00:00Z", durationMs: 11_870 },
];

export const demoApprovals: Approval[] = [
  {
    id: "ap1",
    title: "Enviar relatório semanal de faturamento",
    description: "O e-mail com a planilha consolidada será enviado para a gestão.",
    automation: "Relatório semanal de faturamento",
    requestedBy: "AutoPilot AI",
    requestedAt: "2026-12-02T15:00:00Z",
    status: "pending",
    risk: "medium",
    payload: { Destinatários: "gestao@empresa.example", Anexo: "faturamento-sem48.xlsx", Linhas: 312 },
  },
  {
    id: "ap2",
    title: "Reativar 38 pacientes inativos",
    description: "Mensagens de WhatsApp com convite para retorno. Contém dados pessoais (nome e telefone).",
    automation: "Reativação de pacientes inativos",
    requestedBy: "AutoPilot AI",
    requestedAt: "2026-12-02T11:20:00Z",
    status: "pending",
    risk: "high",
    payload: { Canal: "WhatsApp", Destinatários: 38, Modelo: "convite_retorno_v2", "Dados pessoais": "Nome, telefone" },
  },
  {
    id: "ap3",
    title: "Criar automação: pesquisa de satisfação",
    description: "Ativar o fluxo proposto pelo assistente após cada atendimento concluído.",
    automation: "Pesquisa de satisfação pós-atendimento",
    requestedBy: "Ana Ribeiro",
    requestedAt: "2026-12-01T18:30:00Z",
    status: "pending",
    risk: "low",
    payload: { Gatilho: "Atendimento concluído", Ferramentas: "WhatsApp, Google Sheets" },
  },
  {
    id: "ap4",
    title: "Lembretes de consulta (lote 02/12)",
    description: "Envio de 42 lembretes de consulta.",
    automation: "Lembrete de consulta 24h antes",
    requestedBy: "AutoPilot AI",
    requestedAt: "2026-12-02T15:55:00Z",
    status: "approved",
    risk: "medium",
    payload: { Destinatários: 42 },
    decidedBy: "Ana Ribeiro",
    decidedAt: "2026-12-02T16:03:00Z",
  },
  {
    id: "ap5",
    title: "Excluir contatos duplicados do CRM",
    description: "Remoção de 17 registros duplicados.",
    automation: "Triagem de leads do site",
    requestedBy: "AutoPilot AI",
    requestedAt: "2026-11-28T10:00:00Z",
    status: "rejected",
    risk: "high",
    payload: { Registros: 17 },
    decidedBy: "Ana Ribeiro",
    decidedAt: "2026-11-28T10:40:00Z",
  },
];

export const demoActivity: ActivityItem[] = [
  { id: "ac1", title: "Falha na sincronização de pedidos", description: "A API do e-commerce recusou a credencial.", at: "2026-12-02T17:41:00Z", level: "error" },
  { id: "ac2", title: "Lembretes de consulta enviados", description: "42 mensagens entregues após aprovação.", at: "2026-12-02T16:05:00Z", level: "info", actor: "Ana Ribeiro" },
  { id: "ac3", title: "Nova aprovação pendente", description: "Reativar 38 pacientes inativos.", at: "2026-12-02T11:20:00Z", level: "warning" },
  { id: "ac4", title: "Diagnóstico concluído", description: "4 oportunidades de automação identificadas.", at: "2026-12-01T18:22:00Z", level: "info", actor: "AutoPilot AI" },
];

export const integrationCatalog: IntegrationDefinition[] = [
  { key: "n8n", name: "n8n", category: "Automação", description: "Orquestra os workflows criados pelo AutoPilot AI.", status: "not_connected" },
  { key: "webhooks", name: "Webhooks", category: "Desenvolvedor", description: "Receba e envie eventos assinados para qualquer sistema.", status: "not_connected" },
  { key: "custom_api", name: "API personalizada", category: "Desenvolvedor", description: "Conecte APIs REST próprias com autenticação segura.", status: "not_connected" },
  { key: "whatsapp", name: "WhatsApp Business", category: "Mensageria", description: "Mensagens de confirmação, lembretes e atendimento.", status: "planned", sensitiveData: true },
  { key: "gmail", name: "Gmail", category: "Produtividade", description: "Envio de e-mails e leitura de caixas autorizadas.", status: "planned", sensitiveData: true },
  { key: "google_calendar", name: "Google Calendar", category: "Agenda", description: "Agendamentos, confirmações e remarcações.", status: "planned" },
  { key: "google_sheets", name: "Google Sheets", category: "Produtividade", description: "Leitura e escrita em planilhas para relatórios.", status: "planned" },
  { key: "crm", name: "CRMs", category: "CRM", description: "HubSpot, RD Station, Pipedrive e outros.", status: "planned", sensitiveData: true },
  { key: "scheduling", name: "Sistemas de agendamento", category: "Agenda", description: "Plataformas de agenda para clínicas e serviços.", status: "planned", sensitiveData: true },
];

export const demoConversations = [
  { id: "c1", title: "Reduzir faltas em consultas", updatedAt: "2026-12-02T16:20:00Z" },
  { id: "c2", title: "Organizar leads do Instagram", updatedAt: "2026-12-01T10:05:00Z" },
  { id: "c3", title: "Relatório de faturamento", updatedAt: "2026-11-28T14:40:00Z" },
];

export const demoReportMetrics = {
  executions: 2_184,
  successRate: 97.6,
  failures: 53,
  tasksAutomated: 1_942,
  hoursSavedEstimate: 96,
  tokensMonth: 412_000,
};
