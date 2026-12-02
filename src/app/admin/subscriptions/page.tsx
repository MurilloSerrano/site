import type { Metadata } from "next";
import { CreditCard } from "lucide-react";

import { DemoBadge } from "@/components/dashboard/demo-badge";
import { EmptyState } from "@/components/dashboard/empty-state";
import { PageHeader } from "@/components/dashboard/page-header";
import { SectionCard } from "@/components/dashboard/section-card";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { PLAN_LABELS, PLANS } from "@/config/plans";
import { formatCompact, formatNumber } from "@/lib/utils";
import { listOrganizations } from "@/services/queries";

export const metadata: Metadata = { title: "Assinaturas" };

const limit = (v: number | null, fmt = formatNumber) => (v === null ? "Sob medida" : fmt(v));

export default async function SubscriptionsPage() {
  const { source, data } = await listOrganizations();
  return (
    <div className="space-y-6">
      <PageHeader
        title="Assinaturas"
        description="Planos, limites de uso e distribuição de clientes. Cobrança e receita dependem de um provedor de pagamentos."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {PLANS.map((plan) => {
          const count = data.filter((o) => o.plan === plan.tier).length;
          return (
            <Card key={plan.tier} className="p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold">{PLAN_LABELS[plan.tier]}</h2>
                <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  {count} empresas {source === "demo" ? <DemoBadge label="demo" /> : null}
                </span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">{plan.description}</p>
              <dl className="mt-4 space-y-2 text-sm">
                {[
                  ["Usuários", limit(plan.limits.members)],
                  ["Automações", limit(plan.limits.automations)],
                  ["Execuções/mês", limit(plan.limits.executions, formatCompact)],
                  ["Tokens de IA/mês", limit(plan.limits.monthlyTokens, formatCompact)],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-3">
                    <dt className="text-muted-foreground">{k}</dt>
                    <dd className="font-medium tabular-nums">{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-4 border-t border-border pt-3">
                <Badge variant="outline">Preço a definir</Badge>
              </div>
            </Card>
          );
        })}
      </div>

      <SectionCard title="Cobranças e receita" description="Provedor de pagamentos não conectado">
        <EmptyState
          icon={CreditCard}
          title="Nenhum provedor de pagamentos conectado"
          description="Quando um provedor (ex.: Stripe, Asaas ou Pagar.me) for integrado, faturas, MRR e inadimplência aparecerão aqui. A plataforma nunca executa pagamentos por conta própria."
        />
      </SectionCard>
    </div>
  );
}
