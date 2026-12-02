import type { Metadata } from "next";
import { AlertTriangle, ArrowRight, Lightbulb, ListChecks, Target, Wrench } from "lucide-react";

import { DiagnosticForm } from "@/components/automations/diagnostic-form";
import { DemoBadge } from "@/components/dashboard/demo-badge";
import { PageHeader } from "@/components/dashboard/page-header";
import { SectionCard } from "@/components/dashboard/section-card";
import { Badge } from "@/components/ui/badge";
import { providerStatus } from "@/lib/env.server";

export const metadata: Metadata = { title: "Diagnóstico" };
export const dynamic = "force-dynamic";

const EXAMPLE = {
  problem: "Confirmação de consultas feita por telefone, um paciente por vez.",
  opportunity: "Automatizar lembretes e confirmações 24h antes da consulta.",
  solution: "Fluxo n8n diário que lê a agenda, envia mensagem com opções e atualiza o evento conforme a resposta.",
  tools: ["Google Calendar", "WhatsApp Business", "n8n"],
  complexity: "baixa",
  benefits: ["Menos faltas", "Recepção livre para atendimento presencial", "Histórico de confirmações"],
  risks: ["Tratamento de dados de pacientes (LGPD)", "Dependência da API do WhatsApp"],
  nextSteps: ["Conectar Google Calendar", "Aprovar modelo de mensagem", "Testar com 10 pacientes"],
};

export default function DiagnosticsPage() {
  const aiAvailable = providerStatus().anthropic;
  return (
    <div className="space-y-6">
      <PageHeader
        title="Diagnóstico empresarial"
        description="Conte como sua empresa funciona. O AutoPilot AI identifica problemas, oportunidades de automação e próximos passos."
      />
      <div className="grid gap-4 xl:grid-cols-5">
        <SectionCard className="xl:col-span-3" title="Sobre a sua empresa" description="Quanto mais contexto, melhor o diagnóstico">
          <DiagnosticForm aiAvailable={aiAvailable} />
        </SectionCard>

        <SectionCard
          className="xl:col-span-2"
          title="Exemplo de resultado"
          description="Formato da análise entregue pelo agente"
          action={<DemoBadge label="Exemplo" />}
        >
          <div className="space-y-4 text-sm">
            {[
              { icon: AlertTriangle, label: "Problema identificado", text: EXAMPLE.problem },
              { icon: Lightbulb, label: "Oportunidade de automação", text: EXAMPLE.opportunity },
              { icon: Target, label: "Solução recomendada", text: EXAMPLE.solution },
            ].map(({ icon: Icon, label, text }) => (
              <div key={label} className="flex gap-3">
                <Icon className="mt-0.5 size-4 shrink-0 text-primary-light" aria-hidden />
                <div>
                  <p className="text-xs font-medium text-muted-foreground">{label}</p>
                  <p className="mt-0.5">{text}</p>
                </div>
              </div>
            ))}
            <div className="flex gap-3">
              <Wrench className="mt-0.5 size-4 shrink-0 text-primary-light" aria-hidden />
              <div>
                <p className="text-xs font-medium text-muted-foreground">Ferramentas · complexidade</p>
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {EXAMPLE.tools.map((t) => (
                    <Badge key={t} variant="secondary">
                      {t}
                    </Badge>
                  ))}
                  <Badge variant="success">Complexidade {EXAMPLE.complexity}</Badge>
                </div>
              </div>
            </div>
            <div className="grid gap-4 border-t border-border pt-4 sm:grid-cols-2">
              <div>
                <p className="text-xs font-medium text-muted-foreground">Benefícios esperados</p>
                <ul className="mt-1 space-y-1">
                  {EXAMPLE.benefits.map((b) => (
                    <li key={b} className="text-muted-foreground">
                      • {b}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground">Riscos</p>
                <ul className="mt-1 space-y-1">
                  {EXAMPLE.risks.map((r) => (
                    <li key={r} className="text-muted-foreground">
                      • {r}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="border-t border-border pt-4">
              <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                <ListChecks className="size-3.5" aria-hidden /> Próximos passos
              </p>
              <ol className="mt-2 space-y-1.5">
                {EXAMPLE.nextSteps.map((s) => (
                  <li key={s} className="flex items-center gap-2">
                    <ArrowRight className="size-3.5 text-muted-foreground" aria-hidden /> {s}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
