import type { Metadata } from "next";
import { History } from "lucide-react";

import { DemoBadge } from "@/components/dashboard/demo-badge";
import { EmptyState } from "@/components/dashboard/empty-state";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { TableCard } from "@/components/dashboard/table-card";
import { matchesQuery, TableToolbar } from "@/components/dashboard/table-toolbar";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDateTime } from "@/lib/utils";
import { listExecutions } from "@/services/queries";

export const metadata: Metadata = { title: "Histórico" };

function duration(ms: number | null) {
  if (ms === null) return "—";
  return ms < 1000 ? `${ms} ms` : `${(ms / 1000).toFixed(1).replace(".", ",")} s`;
}

export default async function HistoryPage({ searchParams }: { searchParams: Promise<{ q?: string; status?: string }> }) {
  const { q, status } = await searchParams;
  const { source, data } = await listExecutions();
  const rows = data.filter((e) => matchesQuery(q, e.automation, e.error) && (!status || e.status === status));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Histórico"
        description="Todas as execuções de automações, com duração, resultado e mensagens de erro."
        badge={source === "demo" ? <DemoBadge /> : null}
      />
      <TableCard
        toolbar={
          <TableToolbar
            q={q}
            status={status}
            placeholder="Buscar por automação ou erro"
            statusOptions={[
              { value: "success", label: "Sucesso" },
              { value: "failed", label: "Falhou" },
              { value: "awaiting_approval", label: "Aguardando aprovação" },
              { value: "running", label: "Em execução" },
            ]}
          />
        }
        footer={`${rows.length} de ${data.length} execuções`}
      >
        {rows.length === 0 ? (
          <div className="p-6">
            <EmptyState icon={History} title="Nenhuma execução encontrada" description="Ajuste a busca ou o filtro." />
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Início</TableHead>
                <TableHead>Automação</TableHead>
                <TableHead>Resultado</TableHead>
                <TableHead>Duração</TableHead>
                <TableHead>Detalhes</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((e) => (
                <TableRow key={e.id}>
                  <TableCell className="text-muted-foreground tabular-nums">{formatDateTime(e.startedAt)}</TableCell>
                  <TableCell className="font-medium">{e.automation}</TableCell>
                  <TableCell>
                    <StatusBadge status={e.status} />
                  </TableCell>
                  <TableCell className="tabular-nums">{duration(e.durationMs)}</TableCell>
                  <TableCell className="max-w-sm whitespace-normal text-xs">
                    {e.error ? <span className="text-destructive">{e.error}</span> : <span className="text-muted-foreground">—</span>}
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
