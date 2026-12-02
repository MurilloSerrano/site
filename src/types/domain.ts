/**
 * Tipos de domínio do AutoPilot AI.
 * Espelham as tabelas em supabase/migrations. Quando o Supabase estiver
 * configurado, gere os tipos oficiais com `npm run db:types` e substitua
 * estes por aliases dos tipos gerados.
 */

export type OrganizationRole = "owner" | "admin" | "member" | "viewer";
export type PlatformRole = "none" | "platform_admin" | "platform_support";

export type OrganizationStatus = "active" | "trial" | "suspended";
export type PlanTier = "starter" | "growth" | "scale" | "enterprise";

export type AutomationStatus = "active" | "paused" | "draft" | "error";
export type ExecutionStatus = "success" | "failed" | "running" | "awaiting_approval";
export type ApprovalStatus = "pending" | "approved" | "rejected" | "expired";
export type IntegrationStatus = "connected" | "not_connected" | "error" | "planned";
export type AutonomyLevel = "consultive" | "assisted" | "authorized_autonomous";
export type LogLevel = "info" | "warning" | "error";

export interface Organization {
  id: string;
  name: string;
  segment: string;
  plan: PlanTier;
  status: OrganizationStatus;
  membersCount: number;
  activeAutomations: number;
  tokensThisMonth: number;
  createdAt: string;
}

export interface PlatformUser {
  id: string;
  name: string;
  email: string;
  organization: string;
  role: OrganizationRole;
  platformRole: PlatformRole;
  active: boolean;
  lastSeenAt: string;
}

export interface Agent {
  id: string;
  name: string;
  description: string;
  model: string;
  autonomy: AutonomyLevel;
  tools: string[];
  active: boolean;
  organizationsUsing: number;
}

export interface Automation {
  id: string;
  name: string;
  description: string;
  status: AutomationStatus;
  tools: string[];
  lastRunAt: string | null;
  runs: number;
  successRate: number | null;
  requiresApproval: boolean;
  organization?: string;
}

export interface Execution {
  id: string;
  automation: string;
  status: ExecutionStatus;
  startedAt: string;
  durationMs: number | null;
  error?: string;
  organization?: string;
}

export interface Approval {
  id: string;
  title: string;
  description: string;
  automation: string;
  requestedBy: string;
  requestedAt: string;
  status: ApprovalStatus;
  risk: "low" | "medium" | "high";
  payload: Record<string, string | number>;
  decidedBy?: string;
  decidedAt?: string;
}

export interface IntegrationDefinition {
  key: string;
  name: string;
  category: "Mensageria" | "Produtividade" | "CRM" | "Agenda" | "Automação" | "Desenvolvedor";
  description: string;
  status: IntegrationStatus;
  sensitiveData?: boolean;
}

export interface ActivityItem {
  id: string;
  title: string;
  description: string;
  at: string;
  level: LogLevel;
  actor?: string;
}

export interface AuditLog {
  id: string;
  action: string;
  actor: string;
  organization: string;
  target: string;
  level: LogLevel;
  at: string;
  ip?: string;
}
