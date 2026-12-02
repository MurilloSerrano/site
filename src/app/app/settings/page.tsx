import type { Metadata } from "next";
import { Download, ShieldCheck, Trash2 } from "lucide-react";

import { AUTONOMY_LABELS } from "@/components/dashboard/autonomy";
import { PageHeader } from "@/components/dashboard/page-header";
import { PlannedAction } from "@/components/dashboard/planned-feature";
import { SectionCard } from "@/components/dashboard/section-card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { requireSession } from "@/lib/auth/session";
import { ROLE_LABELS, ROLE_PERMISSIONS } from "@/lib/permissions/roles";
import { cn } from "@/lib/utils";
import type { AutonomyLevel, OrganizationRole } from "@/types/domain";

export const metadata: Metadata = { title: "Configurações" };

const ROLES: OrganizationRole[] = ["owner", "admin", "member", "viewer"];
const CURRENT_AUTONOMY: AutonomyLevel = "assisted";

export default async function SettingsPage() {
  const session = await requireSession();
  const org = session.organization;

  return (
    <div className="space-y-6">
      <PageHeader title="Configurações" description="Dados da empresa, autonomia do agente, funções da equipe e privacidade." />

      <div className="grid gap-4 xl:grid-cols-2">
        <SectionCard title="Empresa" description="Informações básicas da organização">
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="org-name">Nome</Label>
              <Input id="org-name" defaultValue={org?.name ?? ""} disabled />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="org-role">Sua função</Label>
              <Input id="org-role" defaultValue={org ? ROLE_LABELS[org.role] : "—"} disabled />
            </div>
            <PlannedAction reason="Edição habilitada com o banco conectado.">Salvar alterações</PlannedAction>
          </div>
        </SectionCard>

        <SectionCard title="Autonomia do agente" description="Define até onde o AutoPilot AI pode agir sozinho">
          <ul className="space-y-2">
            {(Object.keys(AUTONOMY_LABELS) as AutonomyLevel[]).map((level) => {
              const active = level === CURRENT_AUTONOMY;
              return (
                <li
                  key={level}
                  className={cn("rounded-lg border px-4 py-3", active ? "border-primary/40 bg-primary/[0.07]" : "border-border")}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium">{AUTONOMY_LABELS[level].label}</p>
                    {active ? <Badge>Atual</Badge> : null}
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">{AUTONOMY_LABELS[level].description}</p>
                </li>
              );
            })}
          </ul>
          <p className="mt-3 text-xs text-muted-foreground">
            Pagamentos nunca são executados pelo agente, em nenhum nível. Autorizações podem ser revogadas a qualquer momento.
          </p>
        </SectionCard>
      </div>

      <SectionCard title="Funções e permissões" description="O que cada função pode fazer na sua empresa">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-[11px] tracking-wider text-muted-foreground uppercase">
                <th className="py-2 pr-4 font-medium">Permissão</th>
                {ROLES.map((r) => (
                  <th key={r} className="px-3 py-2 text-center font-medium">
                    {ROLE_LABELS[r]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Array.from(ROLE_PERMISSIONS.owner).map((perm) => (
                <tr key={perm} className="border-b border-border last:border-0">
                  <td className="py-2 pr-4 font-mono text-xs">{perm}</td>
                  {ROLES.map((r) => (
                    <td key={r} className="px-3 py-2 text-center">
                      {ROLE_PERMISSIONS[r].has(perm) ? (
                        <ShieldCheck className="mx-auto size-4 text-success" aria-label="Permitido" />
                      ) : (
                        <span className="text-muted-foreground" aria-label="Não permitido">
                          —
                        </span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      <SectionCard title="Privacidade e LGPD" description="Direitos do titular e controle dos dados da empresa">
        <div className="flex flex-wrap gap-2">
          <PlannedAction reason="Exportação de dados (portabilidade) será habilitada com o banco conectado.">
            <Download /> Exportar dados da empresa
          </PlannedAction>
          <PlannedAction reason="Exclusão exige confirmação específica e será habilitada com o banco conectado.">
            <Trash2 /> Solicitar exclusão da conta
          </PlannedAction>
        </div>
      </SectionCard>
    </div>
  );
}
