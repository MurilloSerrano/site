import { Calendar, Code2, Mail, MessageCircle, Sheet, ShieldAlert, Users, Webhook, Workflow, type LucideIcon } from "lucide-react";

import { PlannedAction } from "@/components/dashboard/planned-feature";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { Card } from "@/components/ui/card";
import type { IntegrationDefinition } from "@/types/domain";

const ICONS: Record<string, LucideIcon> = {
  n8n: Workflow,
  webhooks: Webhook,
  custom_api: Code2,
  whatsapp: MessageCircle,
  gmail: Mail,
  google_calendar: Calendar,
  google_sheets: Sheet,
  crm: Users,
  scheduling: Calendar,
};

export function IntegrationCard({ integration }: { integration: IntegrationDefinition }) {
  const Icon = ICONS[integration.key] ?? Code2;
  const planned = integration.status === "planned";
  return (
    <Card className="flex flex-col p-5">
      <div className="flex items-start justify-between gap-3">
        <span className="flex size-10 items-center justify-center rounded-lg bg-muted text-foreground">
          <Icon className="size-5" aria-hidden />
        </span>
        <StatusBadge status={integration.status} />
      </div>
      <h3 className="mt-4 text-sm font-semibold">{integration.name}</h3>
      <p className="text-[11px] text-muted-foreground">{integration.category}</p>
      <p className="mt-2 flex-1 text-sm text-muted-foreground">{integration.description}</p>
      {integration.sensitiveData ? (
        <p className="mt-3 flex items-center gap-1.5 text-[11px] text-warning">
          <ShieldAlert className="size-3.5" aria-hidden /> Envolve dados pessoais (LGPD)
        </p>
      ) : null}
      <div className="mt-4 border-t border-border pt-3">
        <PlannedAction
          size="sm"
          variant="secondary"
          reason={
            planned
              ? "Integração planejada para uma próxima etapa."
              : "A configuração de credenciais será habilitada com o banco conectado (armazenamento no Supabase Vault)."
          }
        >
          {planned ? "Em breve" : "Configurar"}
        </PlannedAction>
      </div>
    </Card>
  );
}
