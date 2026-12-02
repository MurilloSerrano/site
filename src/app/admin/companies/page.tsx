import type { Metadata } from "next";
import { Building2, Plus } from "lucide-react";

import { DemoBadge } from "@/components/dashboard/demo-badge";
import { EmptyState } from "@/components/dashboard/empty-state";
import { PageHeader } from "@/components/dashboard/page-header";
import { PlannedAction } from "@/components/dashboard/planned-feature";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { TableCard } from "@/components/dashboard/table-card";
import { matchesQuery, TableToolbar } from "@/components/dashboard/table-toolbar";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PLAN_LABELS } from "@/config/plans";
import { formatCompact, formatDate, formatNumber } from "@/lib/utils";
import { listOrganizations } from "@/services/queries";

export const metadata: Metadata = { title: "Empresas" };

export default async function CompaniesPage({ searchParams }: { searchParams: Promise<{ q?: string; status?: string }> }) {
  const { q, status } = await searchParams;
  const { source, data } = await listOrganizations();
  const rows = data.filter((o) => matchesQuery(q, o.name, o.segment) && (!status || o.status === status));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Empresas"
        description="Cadastre, acompanhe e gerencie as organizações clientes, seus planos, limites e status."
        badge={source === "demo" ? <DemoBadge /> : null}
        actions={
          <PlannedAction variant="default" reason="O cadastro de empresas será habilitado com o Supabase conectado.">
            <Plus /> Nova empresa
          </PlannedAction>
        }
      />
      <TableCard
        toolbar={
          <TableToolbar
            q={q}
            status={status}
            placeholder="Buscar por nome ou segmento"
            statusOptions={[
              { value: "active", label: "Ativas" },
              { value: "trial", label: "Em teste" },
              { value: "suspended", label: "Suspensas" },
            ]}
          />
        }
        footer={`${rows.length} de ${data.length} empresas`}
      >
        {rows.length === 0 ? (
          <div className="p-6">
            <EmptyState icon={Building2} title="Nenhuma empresa encontrada" description="Ajuste a busca ou o filtro de status." />
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Empresa</TableHead>
                <TableHead>Plano</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Usuários</TableHead>
                <TableHead className="text-right">Automações</TableHead>
                <TableHead className="text-right">Tokens (mês)</TableHead>
                <TableHead>Cliente desde</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((org) => (
                <TableRow key={org.id}>
                  <TableCell>
                    <p className="font-medium">{org.name}</p>
                    <p className="text-xs text-muted-foreground">{org.segment}</p>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">{PLAN_LABELS[org.plan]}</Badge>
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={org.status} />
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{formatNumber(org.membersCount)}</TableCell>
                  <TableCell className="text-right tabular-nums">{formatNumber(org.activeAutomations)}</TableCell>
                  <TableCell className="text-right tabular-nums">{formatCompact(org.tokensThisMonth)}</TableCell>
                  <TableCell className="text-muted-foreground">{formatDate(org.createdAt)}</TableCell>
                  <TableCell className="text-right">
                    <PlannedAction size="sm" variant="ghost" reason="Edição, suspensão e limites serão habilitados com o banco conectado.">
                      Gerenciar
                    </PlannedAction>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </TableCard>
    </div>
  );
}
