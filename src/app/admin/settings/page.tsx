import type { Metadata } from "next";
import { KeyRound, Lock, ShieldCheck, UserCog } from "lucide-react";

import { PageHeader } from "@/components/dashboard/page-header";
import { SectionCard } from "@/components/dashboard/section-card";
import { Badge } from "@/components/ui/badge";
import { isDemoMode } from "@/lib/env";
import { providerStatus } from "@/lib/env.server";

export const metadata: Metadata = { title: "Configurações" };
export const dynamic = "force-dynamic";

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-sm">{children}</span>
    </div>
  );
}

export default function AdminSettingsPage() {
  const providers = providerStatus();
  const demo = isDemoMode();
  return (
    <div className="space-y-6">
      <PageHeader title="Configurações da plataforma" description="Segurança, acesso administrativo e estado do ambiente." />
      <div className="grid gap-4 xl:grid-cols-2">
        <SectionCard title="Ambiente" description="Leitura em tempo real, sem expor valores">
          <div className="divide-y divide-border">
            <Row label="Modo demonstração">{demo ? <Badge variant="warning">Ativo</Badge> : <Badge variant="success">Desativado</Badge>}</Row>
            <Row label="Supabase">{providers.supabase ? <Badge variant="success">Configurado</Badge> : <Badge variant="secondary">Não configurado</Badge>}</Row>
            <Row label="Claude API">{providers.anthropic ? <Badge variant="success">Configurado</Badge> : <Badge variant="secondary">Não configurado</Badge>}</Row>
            <Row label="n8n">{providers.n8n ? <Badge variant="success">Configurado</Badge> : <Badge variant="secondary">Não configurado</Badge>}</Row>
          </div>
        </SectionCard>
        <SectionCard title="Controles de segurança" description="Implementados na base do produto">
          <ul className="space-y-3 text-sm">
            {[
              { icon: ShieldCheck, text: "Isolamento multi-tenant com Row Level Security em todas as tabelas de empresas." },
              { icon: UserCog, text: "Painel administrativo verificado no servidor e no banco (platform_role)." },
              { icon: KeyRound, text: "Credenciais de integrações guardadas no Supabase Vault; o navegador nunca as recebe." },
              { icon: Lock, text: "Logs de auditoria somente inserção; sem edição ou exclusão pela aplicação." },
            ].map(({ icon: Icon, text }) => (
              <li key={text} className="flex gap-3">
                <Icon className="mt-0.5 size-4 shrink-0 text-primary-light" aria-hidden />
                <span className="text-muted-foreground">{text}</span>
              </li>
            ))}
          </ul>
        </SectionCard>
      </div>
      <SectionCard title="Administradores da plataforma" description="Como conceder acesso">
        <p className="text-sm text-muted-foreground">
          O acesso ao painel administrativo é concedido apenas no banco, por quem tem a chave de serviço: defina{" "}
          <code className="font-mono text-foreground">profiles.platform_role = &apos;platform_admin&apos;</code> para o usuário. A
          aplicação não permite que um usuário eleve as próprias permissões.
        </p>
      </SectionCard>
    </div>
  );
}
