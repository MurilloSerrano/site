import type { Metadata } from "next";
import { Workflow } from "lucide-react";

import { DemoBadge } from "@/components/dashboard/demo-badge";
import { EmptyState } from "@/components/dashboard/empty-state";
import { PageHeader } from "@/components/dashboard/page-header";
import { SectionCard } from "@/components/dashboard/section-card";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { TableCard } from "@/components/dashboard/table-card";
import { matchesQuery, TableToolbar } from "@/components/dashboard/table-toolbar";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDateTime, formatNumber, formatPercent } from "@/lib/utils";
import { listPlatformAutomations, listPlatformExecutions } from "@/services/queries";

export const metadata: Metadata = { title: "Automações" };

export default async function AdminAutomationsPage({ searchParams }: { searchParams: Promise<{ q?: string; status?: string }> }) {
  const { q, status } = await searchParams;
  const [{ source, data }, executions] = await Promise.all([listPlatformAutomations(), listPlatformExecutions()]);
  const rows = data.filter((a) => matchesQuery(q, a.name, a.organization) && (!status || a.status === status));
  const failures = executions.data.filter((e) => e.status === "failed");

  return (
    <div className="space-y-6">
      <PageHeader
        title="Automações"
        description="Monitore automações e execuções de todas as empresas, com foco em erros e falhas de integração."
        badge={source === "demo" ? <DemoBadge /> : null}
      />

      <TableCard
        toolbar={
          <TableToolbar
            q={q}
            status={status}
            placeholder="Buscar automação ou empresa"
            statusOptions={[
              { value: "active", label: "Ativas" },
              { value: "paused", label: "Pausadas" },
              { value: "error", label: "Com erro" },
              { value: "draft", label: "Rascunhos" },
            ]}
          />
        }
        footer={`${rows.length} de ${data.length} automações`}
      >
        {rows.length === 0 ? (
          <div className="p-6">
            <EmptyState icon={Workflow} title="Nenhuma automação encontrada" description="Ajuste a busca ou o filtro." />
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Automação</TableHead>
                <TableHead>Empresa</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Execuções</TableHead>
                <TableHead className="text-right">Sucesso</TableHead>
                <TableHead>Última execução</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((a) => (
                <TableRow key={a.id}>
                  <TableCell className="font-medium">{a.name}</TableCell>
                  <TableCell className="text-muted-foreground">{a.organization}</TableCell>
                  <TableCell>
                    <StatusBadge status={a.status} />
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{formatNumber(a.runs)}</TableCell>
                  <TableCell className="text-right tabular-nums">{a.successRate === null ? "—" : formatPercent(a.successRate)}</TableCell>
                  <TableCell className="text-muted-foreground">{a.lastRunAt ? formatDateTime(a.lastRunAt) : "Nunca executada"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </TableCard>

      <SectionCard title="Falhas recentes" description="Execuções que terminaram com erro">
        {failures.length === 0 ? (
          <EmptyState icon={Workflow} title="Nenhuma falha recente" description="Todas as execuções recentes terminaram com sucesso." />
        ) : (
          <ul className="divide-y divide-border">
            {failures.map((e) => (
              <li key={e.id} className="flex flex-col gap-1 py-3 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-medium">{e.automation}</p>
                  <StatusBadge status="failed" />
                  <span className="text-xs text-muted-foreground">{e.organization}</span>
                </div>
                <p className="text-xs text-destructive">{e.error}</p>
                <p className="text-[11px] text-muted-foreground">{formatDateTime(e.startedAt)}</p>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>
    </div>
  );
}
