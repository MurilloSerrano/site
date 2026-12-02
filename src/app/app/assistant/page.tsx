import type { Metadata } from "next";

import { AssistantView } from "@/components/assistant/assistant-view";
import { PageHeader } from "@/components/dashboard/page-header";
import { Badge } from "@/components/ui/badge";
import { providerStatus } from "@/lib/env.server";
import { listConversations } from "@/services/queries";

export const metadata: Metadata = { title: "Assistente IA" };
export const dynamic = "force-dynamic";

export default async function AssistantPage() {
  const { data } = await listConversations();
  const providers = providerStatus();
  // O chat real exige IA configurada e usuário autenticado (para registrar conversa, consumo e auditoria).
  const aiAvailable = providers.anthropic && providers.supabase;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Assistente IA"
        description="Converse com o AutoPilot AI para diagnosticar problemas, planejar automações e consultar resultados."
        badge={aiAvailable ? <Badge variant="success">Claude conectado</Badge> : <Badge variant="secondary">Claude não configurado</Badge>}
      />
      <AssistantView conversations={data} aiAvailable={aiAvailable} />
    </div>
  );
}
