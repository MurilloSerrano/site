import type { Metadata } from "next";
import { KeyRound } from "lucide-react";

import { IntegrationCard } from "@/components/integrations/integration-card";
import { PageHeader } from "@/components/dashboard/page-header";
import { Badge } from "@/components/ui/badge";
import { listIntegrations } from "@/services/queries";

export const metadata: Metadata = { title: "Integrações" };

export default async function IntegrationsPage() {
  const { data } = await listIntegrations();
  const connected = data.filter((i) => i.status === "connected").length;
  return (
    <div className="space-y-6">
      <PageHeader
        title="Integrações"
        description="Conecte os sistemas que sua empresa já usa. O status exibido é real: nenhuma conexão é simulada."
        badge={<Badge variant="secondary">{connected} conectadas</Badge>}
      />
      <div className="flex items-start gap-3 rounded-xl border border-border bg-card px-4 py-3 text-sm">
        <KeyRound className="mt-0.5 size-4 shrink-0 text-primary-light" aria-hidden />
        <p className="text-muted-foreground">
          Credenciais são criptografadas e guardadas no servidor (Supabase Vault). Elas nunca são exibidas novamente nem
          enviadas ao navegador, e o acesso pode ser revogado a qualquer momento.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {data.map((i) => (
          <IntegrationCard key={i.key} integration={i} />
        ))}
      </div>
    </div>
  );
}
