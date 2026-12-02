import type { Metadata } from "next";
import { ScrollText } from "lucide-react";

import { DemoBadge } from "@/components/dashboard/demo-badge";
import { EmptyState } from "@/components/dashboard/empty-state";
import { PageHeader } from "@/components/dashboard/page-header";
import { TableCard } from "@/components/dashboard/table-card";
import { matchesQuery, TableToolbar } from "@/components/dashboard/table-toolbar";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDateTime } from "@/lib/utils";
import { listAuditLogs } from "@/services/queries";

export const metadata: Metadata = { title: "Logs" };

const LEVEL = {
  info: { label: "Info", variant: "default" },
  warning: { label: "Atenção", variant: "warning" },
  error: { label: "Erro", variant: "destructive" },
} as const;

export default async function LogsPage({ searchParams }: { searchParams: Promise<{ q?: string; status?: string }> }) {
  const { q, status } = await searchParams;
  const { source, data } = await listAuditLogs();
  const rows = data.filter((l) => matchesQuery(q, l.action, l.actor, l.organization, l.target) && (!status || l.level === status));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Logs de auditoria"
        description="Histórico imutável de ações relevantes: execuções, aprovações, integrações e alterações administrativas."
        badge={source === "demo" ? <DemoBadge /> : null}
      />
      <TableCard
        toolbar={
          <TableToolbar
            q={q}
            status={status}
            statusLabel="Nível"
            placeholder="Buscar por ação, ator, empresa ou alvo"
            statusOptions={[
              { value: "info", label: "Informação" },
              { value: "warning", label: "Atenção" },
              { value: "error", label: "Erro" },
            ]}
          />
        }
        footer="Os registros de auditoria não podem ser alterados nem excluídos pela aplicação."
      >
        {rows.length === 0 ? (
          <div className="p-6">
            <EmptyState icon={ScrollText} title="Nenhum registro encontrado" description="Ajuste a busca ou o filtro de nível." />
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Quando</TableHead>
                <TableHead>Nível</TableHead>
                <TableHead>Ação</TableHead>
                <TableHead>Alvo</TableHead>
                <TableHead>Empresa</TableHead>
                <TableHead>Ator</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((l) => (
                <TableRow key={l.id}>
                  <TableCell className="text-muted-foreground tabular-nums">{formatDateTime(l.at)}</TableCell>
                  <TableCell>
                    <Badge variant={LEVEL[l.level].variant}>{LEVEL[l.level].label}</Badge>
                  </TableCell>
                  <TableCell className="font-mono text-xs">{l.action}</TableCell>
                  <TableCell>{l.target}</TableCell>
                  <TableCell className="text-muted-foreground">{l.organization}</TableCell>
                  <TableCell className="text-muted-foreground">{l.actor}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </TableCard>
    </div>
  );
}
