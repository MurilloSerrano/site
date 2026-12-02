import type { Metadata } from "next";
import { CheckCircle2, CircleDashed, Database, Sparkles, Workflow } from "lucide-react";

import { PageHeader } from "@/components/dashboard/page-header";
import { SectionCard } from "@/components/dashboard/section-card";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { providerStatus } from "@/lib/env.server";
import { listIntegrations } from "@/services/queries";

export const metadata: Metadata = { title: "Integrações" };
export const dynamic = "force-dynamic";

const PROVIDERS = [
  { key: "supabase", name: "Supabase", description: "Banco PostgreSQL, autenticação e RLS.", icon: Database, envs: ["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_ANON_KEY", "SUPABASE_SERVICE_ROLE_KEY"] },
  { key: "anthropic", name: "Claude API (Anthropic)", description: "Inteligência do assistente e dos diagnósticos.", icon: Sparkles, envs: ["ANTHROPIC_API_KEY", "ANTHROPIC_MODEL"] },
  { key: "n8n", name: "n8n", description: "Execução dos workflows de automação.", icon: Workflow, envs: ["N8N_BASE_URL", "N8N_API_KEY", "N8N_WEBHOOK_SECRET"] },
] as const;

export default async function AdminIntegrationsPage() {
  const status = providerStatus();
  const { data: catalog } = await listIntegrations();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Integrações"
        description="Estado real dos provedores da plataforma e catálogo de integrações oferecidas às empresas."
        badge={<Badge variant="success">Status real</Badge>}
      />

      <div className="grid gap-4 lg:grid-cols-3">
        {PROVIDERS.map((p) => {
          const ok = status[p.key];
          const Icon = p.icon;
          return (
            <Card key={p.key} className="p-5">
              <div className="flex items-start justify-between gap-3">
                <span className="flex size-10 items-center justify-center rounded-lg bg-muted text-foreground">
                  <Icon className="size-5" aria-hidden />
                </span>
                {ok ? (
                  <Badge variant="success">
                    <CheckCircle2 /> Configurado
                  </Badge>
                ) : (
                  <Badge variant="secondary">
                    <CircleDashed /> Não configurado
                  </Badge>
                )}
              </div>
              <h2 className="mt-4 text-sm font-semibold">{p.name}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{p.description}</p>
              <div className="mt-4 space-y-1 border-t border-border pt-3">
                <p className="text-[11px] font-medium text-muted-foreground">Variáveis de ambiente (servidor)</p>
                {p.envs.map((e) => (
                  <code key={e} className="block font-mono text-[11px] text-foreground/80">
                    {e}
                  </code>
                ))}
              </div>
            </Card>
          );
        })}
      </div>

      <SectionCard title="Catálogo para empresas" description="Integrações disponíveis ou planejadas no painel do cliente">
        <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
          {catalog.map((i) => (
            <li key={i.key} className="flex items-center justify-between gap-3 rounded-lg border border-border px-3 py-2.5">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{i.name}</p>
                <p className="text-xs text-muted-foreground">{i.category}</p>
              </div>
              <Badge variant={i.status === "planned" ? "default" : "secondary"}>
                {i.status === "planned" ? "Planejada" : "Disponível para configurar"}
              </Badge>
            </li>
          ))}
        </ul>
      </SectionCard>
    </div>
  );
}
