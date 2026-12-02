import type { PlanTier } from "@/types/domain";

/**
 * Catálogo de planos (rascunho comercial). Valores e limites são
 * provisórios e devem ser definidos pelo proprietário antes da venda.
 */
export const PLAN_LABELS: Record<PlanTier, string> = {
  starter: "Starter",
  growth: "Growth",
  scale: "Scale",
  enterprise: "Enterprise",
};

export const PLANS: {
  tier: PlanTier;
  description: string;
  limits: { members: number | null; automations: number | null; monthlyTokens: number | null; executions: number | null };
}[] = [
  { tier: "starter", description: "Para pequenos negócios começando a automatizar.", limits: { members: 3, automations: 5, monthlyTokens: 200_000, executions: 2_000 } },
  { tier: "growth", description: "Para equipes com vários processos automatizados.", limits: { members: 10, automations: 20, monthlyTokens: 1_000_000, executions: 10_000 } },
  { tier: "scale", description: "Para operações com alto volume e integrações.", limits: { members: 30, automations: 60, monthlyTokens: 3_000_000, executions: 50_000 } },
  { tier: "enterprise", description: "Limites e contratos sob medida.", limits: { members: null, automations: null, monthlyTokens: null, executions: null } },
];
