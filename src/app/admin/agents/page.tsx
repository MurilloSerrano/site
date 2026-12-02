import type { Metadata } from "next";
import { Bot, Plus, ShieldCheck, Wrench } from "lucide-react";

import { AUTONOMY_LABELS } from "@/components/dashboard/autonomy";
import { DemoBadge } from "@/components/dashboard/demo-badge";
import { PageHeader } from "@/components/dashboard/page-header";
import { PlannedAction } from "@/components/dashboard/planned-feature";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { listAgents } from "@/services/queries";

export const metadata: Metadata = { title: "Agentes" };

export default async function AgentsPage() {
  const { source, data } = await listAgents();
  return (
    <div className="space-y-6">
      <PageHeader
        title="Agentes"
        description="Configure os agentes de IA: instruções, ferramentas autorizadas e limites de autonomia."
        badge={source === "demo" ? <DemoBadge /> : null}
        actions={
          <PlannedAction variant="default" reason="A criação de agentes será habilitada com o banco conectado.">
            <Plus /> Novo agente
          </PlannedAction>
        }
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {data.map((agent) => (
          <Card key={agent.id} className="flex flex-col">
            <CardHeader className="flex-row items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary-light">
                  <Bot className="size-5" aria-hidden />
                </span>
                <div>
                  <h2 className="text-sm font-semibold">{agent.name}</h2>
                  <p className="font-mono text-[11px] text-muted-foreground">{agent.model}</p>
                </div>
              </div>
              {agent.active ? <StatusBadge status="active" label="Ativo" /> : <StatusBadge status="inactive" />}
            </CardHeader>
            <CardContent className="flex-1 space-y-4">
              <p className="text-sm text-muted-foreground">{agent.description}</p>
              <div className="space-y-1.5">
                <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                  <ShieldCheck className="size-3.5" aria-hidden /> Autonomia
                </p>
                <p className="text-sm font-medium">{AUTONOMY_LABELS[agent.autonomy].label}</p>
                <p className="text-xs text-muted-foreground">{AUTONOMY_LABELS[agent.autonomy].description}</p>
              </div>
              <div className="space-y-1.5">
                <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                  <Wrench className="size-3.5" aria-hidden /> Ferramentas autorizadas
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {agent.tools.map((t) => (
                    <Badge key={t} variant="secondary">
                      {t}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
            <CardFooter className="justify-between">
              <span className="text-xs text-muted-foreground">Em uso por {agent.organizationsUsing} empresas</span>
              <PlannedAction size="sm" variant="ghost" reason="Edição de instruções e limites será habilitada com o banco conectado.">
                Configurar
              </PlannedAction>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
